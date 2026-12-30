import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import mysql from 'mysql2/promise';

dotenv.config();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.API_PORT || 5000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'aquatrace',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'Z',
});

const ALLOWED_CATEGORIES = new Set([
  'Supply Interruption',
  'Pipe Leak',
  'Low Pressure',
  'Water Shortage',
  'Odour / Colour Concern',
]);
const ALLOWED_SEVERITIES = new Set(['Low', 'Medium', 'High']);
const ALLOWED_COMPLAINT_STATUSES = new Set([
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
]);
const ALLOWED_URGENCIES = new Set(['Critical', 'High', 'Standard']);
const ALLOWED_BOWSER_STATUSES = new Set(['Available', 'Assigned', 'Maintenance']);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function signToken(payload) {
  const data = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Date.now() + 12 * 60 * 60 * 1000,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(authHeader) {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(data)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getAuthUser(req) {
  return verifyToken(req.headers.authorization);
}

function requireOfficer(req, res, next) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ ok: false, error: 'Authentication required.' });
  }
  if (user.role !== 'officer') {
    return res.status(403).json({ ok: false, error: 'Officer access required.' });
  }
  req.authUser = user;
  return next();
}

function toIso(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

function toMysqlDateTime(date = new Date()) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function cleanStr(val, maxLen = 255) {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 12;
}

function extractTrailingNumber(code) {
  const m = String(code || '').match(/(\d+)$/);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return Number.isNaN(n) || n <= 0 ? null : n;
}

async function generateNextId(conn, tableName, columnName, prefix) {
  const allowedTables = new Set(['users', 'bowsers', 'complaints', 'emergencies']);
  const allowedCols = new Set(['id', 'bowser_code', 'tracking_code', 'delivery_code']);
  if (!allowedTables.has(tableName) || !allowedCols.has(columnName)) {
    throw new Error('Invalid identifier lookup.');
  }
  const [rows] = await conn.query(`SELECT \`${columnName}\` AS code FROM \`${tableName}\``);
  let maxNum = 0;
  for (const row of rows) {
    const num = extractTrailingNumber(row.code);
    if (num !== null && num > maxNum) maxNum = num;
  }
  return `${prefix}-${maxNum + 1}`;
}

function mapVillage(r) {
  return {
    id: r.id,
    name: r.name,
    division: r.division,
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
  };
}

function mapUser(r) {
  return {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    villageName: r.village_name,
    role: r.role,
  };
}

function mapBowser(r) {
  return {
    id: r.id,
    bowserCode: r.bowser_code,
    capacityLiters: Number(r.capacity_liters),
    driverName: r.driver_name,
    driverPhone: r.driver_phone,
    status: r.status,
  };
}

function mapComplaint(r) {
  return {
    id: r.id,
    trackingCode: r.tracking_code,
    userId: r.user_id ?? null,
    reporterName: r.reporter_name,
    reporterPhone: r.reporter_phone,
    villageId: r.village_id,
    villageName: r.village_name,
    locationDetails: r.location_details,
    category: r.category,
    severity: r.severity,
    description: r.description,
    status: r.status,
    officerRemarks: r.officer_remarks ?? '',
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at),
  };
}

function mapEmergency(r) {
  return {
    id: r.id,
    trackingCode: r.tracking_code,
    userId: r.user_id ?? null,
    requesterName: r.requester_name,
    requesterPhone: r.requester_phone,
    villageId: r.village_id,
    villageName: r.village_name,
    deliveryAddress: r.delivery_address,
    peopleAffected: Number(r.people_affected),
    litersNeeded: Number(r.liters_needed),
    urgency: r.urgency,
    reason: r.reason,
    status: r.status,
    bowserId: r.bowser_id ?? null,
    bowserCode: r.bowser_code ?? null,
    bowserCapacity: r.bowser_capacity !== null ? Number(r.bowser_capacity) : null,
    driverName: r.driver_name ?? null,
    driverPhone: r.driver_phone ?? null,
    officerNote: r.officer_note ?? '',
    createdAt: toIso(r.created_at),
    allocatedAt: toIso(r.allocated_at),
    dispatchedAt: toIso(r.dispatched_at),
    deliveredAt: toIso(r.delivered_at),
    deliveryCode: r.delivery_code ?? null,
  };
}

function mapLog(r) {
  return {
    id: r.id,
    recordCode: r.record_code,
    statusLabel: r.status_label,
    note: r.note,
    updatedBy: r.updated_by,
    createdAt: toIso(r.created_at),
  };
}

async function fetchFullState(includeAllUsers) {
  const [villageRows] = await pool.execute('SELECT * FROM villages ORDER BY id ASC');
  const [bowserRows] = await pool.execute('SELECT * FROM bowsers ORDER BY created_at ASC, id ASC');
  const [complaintRows] = await pool.execute('SELECT * FROM complaints ORDER BY created_at DESC');
  const [emergencyRows] = await pool.execute('SELECT * FROM emergencies ORDER BY created_at DESC');
  const [logRows] = await pool.execute('SELECT * FROM status_logs ORDER BY created_at DESC');

  let users = [];
  if (includeAllUsers) {
    const [userRows] = await pool.execute(
      'SELECT id, full_name, email, phone, village_name, role FROM users ORDER BY id ASC'
    );
    users = userRows.map(mapUser);
  }

  return {
    villages: villageRows.map(mapVillage),
    users,
    bowsers: bowserRows.map(mapBowser),
    complaints: complaintRows.map(mapComplaint),
    emergencies: emergencyRows.map(mapEmergency),
    logs: logRows.map(mapLog),
  };
}

function handleServerError(res, err, fallbackMessage = 'Database request failed.') {
  console.error('[AquaTrace MySQL API]', err?.code || err?.message || err);
  return res.status(500).json({ ok: false, error: fallbackMessage });
}

// Health check so frontend knows when local MySQL backend is active
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ ok: true, database: 'mysql' });
  } catch (err) {
    console.error('[AquaTrace MySQL API] Health check failed:', err?.code || err?.message);
    return res.status(503).json({ ok: false, error: 'MySQL database is not reachable.' });
  }
});

// Load portal state from MySQL
app.get('/api/bootstrap', async (req, res) => {
  try {
    const authUser = getAuthUser(req);
    const state = await fetchFullState(authUser?.role === 'officer');
    return res.json({ ok: true, state });
  } catch (err) {
    return handleServerError(res, err, 'Unable to load records from MySQL.');
  }
});

// Sign in
app.post('/api/auth/login', async (req, res) => {
  try {
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required.' });
    }
    const [rows] = await pool.execute(
      'SELECT id, full_name, email, password_hash, phone, village_name, role FROM users WHERE LOWER(email) = ? LIMIT 1',
      [email]
    );
    const userRow = rows[0];
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
    }
    const safeUser = mapUser(userRow);
    const token = signToken({
      id: safeUser.id,
      email: safeUser.email,
      fullName: safeUser.fullName,
      role: safeUser.role,
    });
    const state = await fetchFullState(safeUser.role === 'officer');
    return res.json({ ok: true, user: safeUser, token, state });
  } catch (err) {
    return handleServerError(res, err, 'Sign in failed.');
  }
});

// Register resident account
app.post('/api/auth/register', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const fullName = cleanStr(req.body?.fullName, 120);
    const email = cleanStr(req.body?.email, 160).toLowerCase();
    const phone = cleanStr(req.body?.phone, 30);
    const villageName = cleanStr(req.body?.villageName, 100) || 'Puttalam Town';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter your full name.' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters.' });
    }

    const [existing] = await conn.execute(
      'SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1',
      [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ ok: false, error: 'An account with this email already exists.' });
    }

    const newId = await generateNextId(conn, 'users', 'id', 'USR');
    const passwordHash = hashPassword(password);
    await conn.execute(
      'INSERT INTO users (id, full_name, email, password_hash, phone, village_name, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newId, fullName, email, passwordHash, phone, villageName, 'resident']
    );

    const safeUser = {
      id: newId,
      fullName,
      email,
      phone,
      villageName,
      role: 'resident',
    };
    const token = signToken({
      id: safeUser.id,
      email: safeUser.email,
      fullName: safeUser.fullName,
      role: safeUser.role,
    });
    const state = await fetchFullState(false);
    return res.status(201).json({ ok: true, user: safeUser, token, state });
  } catch (err) {
    return handleServerError(res, err, 'Could not create account.');
  } finally {
    conn.release();
  }
});

// Submit complaint (guest or signed-in resident)
app.post('/api/complaints', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const authUser = getAuthUser(req);
    const reporterName = cleanStr(req.body?.reporterName, 120);
    const reporterPhone = cleanStr(req.body?.reporterPhone, 30);
    const villageId = cleanStr(req.body?.villageId, 16);
    const locationDetails = cleanStr(req.body?.locationDetails, 255);
    const category = cleanStr(req.body?.category, 60);
    const severity = cleanStr(req.body?.severity, 20);
    const description = cleanStr(req.body?.description, 2000);

    if (reporterName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter your full name.' });
    }
    if (!isValidPhone(reporterPhone)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid contact phone number.' });
    }
    if (locationDetails.length < 3) {
      return res.status(400).json({ ok: false, error: 'Please enter a street or nearby landmark.' });
    }
    if (description.length < 8) {
      return res.status(400).json({ ok: false, error: 'Please briefly describe the water issue.' });
    }
    if (!ALLOWED_CATEGORIES.has(category) || !ALLOWED_SEVERITIES.has(severity)) {
      return res.status(400).json({ ok: false, error: 'Invalid complaint category or severity.' });
    }

    const [villageRows] = await conn.execute('SELECT id, name FROM villages WHERE id = ? LIMIT 1', [villageId]);
    if (!villageRows[0]) {
      return res.status(400).json({ ok: false, error: 'Selected village was not found.' });
    }

    await conn.beginTransaction();
    const trackingCode = await generateNextId(conn, 'complaints', 'tracking_code', 'CMP');
    const nowDt = toMysqlDateTime();
    const userId = authUser?.id ?? null;

    await conn.execute(
      `INSERT INTO complaints (
        id, tracking_code, user_id, reporter_name, reporter_phone,
        village_id, village_name, location_details, category, severity,
        description, status, officer_remarks, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Submitted', '', ?, ?)`,
      [
        trackingCode,
        trackingCode,
        userId,
        reporterName,
        reporterPhone,
        villageRows[0].id,
        villageRows[0].name,
        locationDetails,
        category,
        severity,
        description,
        nowDt,
        nowDt,
      ]
    );

    const logId = `l-${Date.now()}`;
    await conn.execute(
      `INSERT INTO status_logs (id, record_code, status_label, note, updated_by, created_at)
       VALUES (?, ?, 'Submitted', ?, ?, ?)`,
      [
        logId,
        trackingCode,
        `Complaint logged by ${reporterName}.`,
        authUser?.fullName ?? 'Resident Portal',
        nowDt,
      ]
    );
    await conn.commit();

    const [createdRows] = await conn.execute('SELECT * FROM complaints WHERE id = ? LIMIT 1', [trackingCode]);
    const state = await fetchFullState(authUser?.role === 'officer');
    return res.status(201).json({ ok: true, record: mapComplaint(createdRows[0]), state });
  } catch (err) {
    try { await conn.rollback(); } catch { /* ignore */ }
    return handleServerError(res, err, 'Could not submit complaint.');
  } finally {
    conn.release();
  }
});

// Submit emergency request (guest or signed-in resident)
app.post('/api/emergencies', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const authUser = getAuthUser(req);
    const requesterName = cleanStr(req.body?.requesterName, 120);
    const requesterPhone = cleanStr(req.body?.requesterPhone, 30);
    const villageId = cleanStr(req.body?.villageId, 16);
    const deliveryAddress = cleanStr(req.body?.deliveryAddress, 255);
    const urgency = cleanStr(req.body?.urgency, 20);
    const reason = cleanStr(req.body?.reason, 2000);
    const peopleAffected = Number.parseInt(String(req.body?.peopleAffected ?? ''), 10);
    const litersNeeded = Number.parseInt(String(req.body?.litersNeeded ?? ''), 10);

    if (requesterName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter the requester name.' });
    }
    if (!isValidPhone(requesterPhone)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
    }
    if (deliveryAddress.length < 3) {
      return res.status(400).json({ ok: false, error: 'Please enter a delivery location or landmark.' });
    }
    if (!Number.isFinite(peopleAffected) || peopleAffected < 1 || peopleAffected > 5000) {
      return res.status(400).json({ ok: false, error: 'People affected must be between 1 and 5000.' });
    }
    if (!Number.isFinite(litersNeeded) || litersNeeded < 500 || litersNeeded > 20000) {
      return res.status(400).json({ ok: false, error: 'Invalid water volume selected.' });
    }
    if (!ALLOWED_URGENCIES.has(urgency)) {
      return res.status(400).json({ ok: false, error: 'Invalid urgency level.' });
    }
    if (reason.length < 8) {
      return res.status(400).json({ ok: false, error: 'Please explain the reason for the emergency request.' });
    }

    const [villageRows] = await conn.execute('SELECT id, name FROM villages WHERE id = ? LIMIT 1', [villageId]);
    if (!villageRows[0]) {
      return res.status(400).json({ ok: false, error: 'Selected village was not found.' });
    }

    await conn.beginTransaction();
    const trackingCode = await generateNextId(conn, 'emergencies', 'tracking_code', 'EMP');
    const nowDt = toMysqlDateTime();
    const userId = authUser?.id ?? null;

    await conn.execute(
      `INSERT INTO emergencies (
        id, tracking_code, user_id, requester_name, requester_phone,
        village_id, village_name, delivery_address, people_affected, liters_needed,
        urgency, reason, status, officer_note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '', ?)`,
      [
        trackingCode,
        trackingCode,
        userId,
        requesterName,
        requesterPhone,
        villageRows[0].id,
        villageRows[0].name,
        deliveryAddress,
        peopleAffected,
        litersNeeded,
        urgency,
        reason,
        nowDt,
      ]
    );

    const logId = `l-${Date.now()}`;
    await conn.execute(
      `INSERT INTO status_logs (id, record_code, status_label, note, updated_by, created_at)
       VALUES (?, ?, 'Pending', ?, ?, ?)`,
      [
        logId,
        trackingCode,
        `Emergency request queued (${urgency} · ${peopleAffected} people · ${litersNeeded.toLocaleString()} L).`,
        authUser?.fullName ?? 'Resident Portal',
        nowDt,
      ]
    );
    await conn.commit();

    const [createdRows] = await conn.execute('SELECT * FROM emergencies WHERE id = ? LIMIT 1', [trackingCode]);
    const state = await fetchFullState(authUser?.role === 'officer');
    return res.status(201).json({ ok: true, record: mapEmergency(createdRows[0]), state });
  } catch (err) {
    try { await conn.rollback(); } catch { /* ignore */ }
    return handleServerError(res, err, 'Could not submit emergency request.');
  } finally {
    conn.release();
  }
});

// Officer: Update complaint status & remarks
app.patch('/api/complaints/:id', requireOfficer, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const complaintId = cleanStr(req.params.id, 32);
    const status = cleanStr(req.body?.status, 32);
    const remarks = cleanStr(req.body?.remarks, 2000);

    if (!ALLOWED_COMPLAINT_STATUSES.has(status)) {
      return res.status(400).json({ ok: false, error: 'Invalid complaint status.' });
    }

    await conn.beginTransaction();
    const [rows] = await conn.execute('SELECT * FROM complaints WHERE id = ? LIMIT 1', [complaintId]);
    if (!rows[0]) {
      await conn.rollback();
      return res.status(404).json({ ok: false, error: 'Complaint not found.' });
    }

    const nowDt = toMysqlDateTime();
    await conn.execute(
      'UPDATE complaints SET status = ?, officer_remarks = ?, updated_at = ? WHERE id = ?',
      [status, remarks, nowDt, complaintId]
    );
    await conn.execute(
      `INSERT INTO status_logs (id, record_code, status_label, note, updated_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        `l-${Date.now()}`,
        rows[0].tracking_code,
        status,
        remarks || `Complaint status updated to ${status}.`,
        req.authUser.fullName,
        nowDt,
      ]
    );
    await conn.commit();

    const state = await fetchFullState(true);
    return res.json({ ok: true, state });
  } catch (err) {
    try { await conn.rollback(); } catch { /* ignore */ }
    return handleServerError(res, err, 'Could not update complaint.');
  } finally {
    conn.release();
  }
});

// Officer: Assign bowser to emergency request
app.post('/api/emergencies/:id/allocate', requireOfficer, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const emergencyId = cleanStr(req.params.id, 32);
    const bowserId = cleanStr(req.body?.bowserId, 32);

    await conn.beginTransaction();
    const [empRows] = await conn.execute('SELECT * FROM emergencies WHERE id = ? LIMIT 1', [emergencyId]);
    const [bowRows] = await conn.execute('SELECT * FROM bowsers WHERE id = ? LIMIT 1', [bowserId]);

    if (!empRows[0] || !bowRows[0]) {
      await conn.rollback();
      return res.status(404).json({ ok: false, error: 'Emergency request or bowser not found.' });
    }
    if (bowRows[0].status !== 'Available') {
      await conn.rollback();
      return res.status(409).json({ ok: false, error: 'Selected bowser is not available.' });
    }

    const nowDt = toMysqlDateTime();
    const bowser = bowRows[0];
    const note = `Assigned ${bowser.bowser_code} (${Number(bowser.capacity_liters).toLocaleString()} L) — Driver: ${bowser.driver_name}.`;

    await conn.execute(
      `UPDATE emergencies
       SET status = 'Allocated',
           bowser_id = ?,
           bowser_code = ?,
           bowser_capacity = ?,
           driver_name = ?,
           driver_phone = ?,
           officer_note = ?,
           allocated_at = ?
       WHERE id = ?`,
      [
        bowser.id,
        bowser.bowser_code,
        bowser.capacity_liters,
        bowser.driver_name,
        bowser.driver_phone,
        note,
        nowDt,
        emergencyId,
      ]
    );
    await conn.execute("UPDATE bowsers SET status = 'Assigned' WHERE id = ?", [bowser.id]);
    await conn.execute(
      `INSERT INTO status_logs (id, record_code, status_label, note, updated_by, created_at)
       VALUES (?, ?, 'Allocated', ?, ?, ?)`,
      [`l-${Date.now()}`, empRows[0].tracking_code, note, req.authUser.fullName, nowDt]
    );
    await conn.commit();

    const state = await fetchFullState(true);
    return res.json({ ok: true, state });
  } catch (err) {
    try { await conn.rollback(); } catch { /* ignore */ }
    return handleServerError(res, err, 'Could not allocate bowser.');
  } finally {
    conn.release();
  }
});

// Officer: Advance emergency request (dispatch / deliver)
app.post('/api/emergencies/:id/step', requireOfficer, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const emergencyId = cleanStr(req.params.id, 32);
    const action = req.body?.action;
    if (action !== 'dispatch' && action !== 'deliver') {
      return res.status(400).json({ ok: false, error: 'Invalid emergency action.' });
    }

    await conn.beginTransaction();
    const [empRows] = await conn.execute('SELECT * FROM emergencies WHERE id = ? LIMIT 1', [emergencyId]);
    const target = empRows[0];
    if (!target) {
      await conn.rollback();
      return res.status(404).json({ ok: false, error: 'Emergency request not found.' });
    }

    const nowDt = toMysqlDateTime();
    if (action === 'dispatch') {
      const note = `${target.bowser_code || 'Bowser'} departed en route to ${target.delivery_address}.`;
      await conn.execute(
        "UPDATE emergencies SET status = 'Dispatched', dispatched_at = ?, officer_note = ? WHERE id = ?",
        [nowDt, note, emergencyId]
      );
      await conn.execute(
        `INSERT INTO status_logs (id, record_code, status_label, note, updated_by, created_at)
         VALUES (?, ?, 'Dispatched', ?, ?, ?)`,
        [
          `l-${Date.now()}`,
          target.tracking_code,
          `Bowser ${target.bowser_code || ''} dispatched to ${target.delivery_address}.`,
          req.authUser.fullName,
          nowDt,
        ]
      );
    } else {
      const deliveryCode =
        target.delivery_code || (await generateNextId(conn, 'emergencies', 'delivery_code', 'DEL'));
      const note = `Delivered ${Number(target.liters_needed).toLocaleString()} L (${deliveryCode}). ${target.bowser_code || 'Bowser'} returned to Available.`;
      await conn.execute(
        "UPDATE emergencies SET status = 'Delivered', delivered_at = ?, delivery_code = ?, officer_note = ? WHERE id = ?",
        [nowDt, deliveryCode, note, emergencyId]
      );
      if (target.bowser_id) {
        await conn.execute("UPDATE bowsers SET status = 'Available' WHERE id = ?", [target.bowser_id]);
      }
      await conn.execute(
        `INSERT INTO status_logs (id, record_code, status_label, note, updated_by, created_at)
         VALUES (?, ?, 'Delivered', ?, ?, ?)`,
        [
          `l-${Date.now()}`,
          target.tracking_code,
          `Delivery completed (${deliveryCode} · ${Number(target.liters_needed).toLocaleString()} L). ${target.bowser_code || 'Bowser'} returned to Available.`,
          req.authUser.fullName,
          nowDt,
        ]
      );
    }
    await conn.commit();

    const state = await fetchFullState(true);
    return res.json({ ok: true, state });
  } catch (err) {
    try { await conn.rollback(); } catch { /* ignore */ }
    return handleServerError(res, err, 'Could not update emergency request.');
  } finally {
    conn.release();
  }
});

// Officer: Add bowser
app.post('/api/bowsers', requireOfficer, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const requestedCode = cleanStr(req.body?.bowserCode, 32).toUpperCase();
    const capacityLiters = Number.parseInt(String(req.body?.capacityLiters ?? ''), 10);
    const driverName = cleanStr(req.body?.driverName, 120);
    const driverPhone = cleanStr(req.body?.driverPhone, 30);

    if (!Number.isFinite(capacityLiters) || capacityLiters < 1000 || capacityLiters > 30000) {
      return res.status(400).json({ ok: false, error: 'Capacity must be between 1,000 and 30,000 L.' });
    }
    if (driverName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter the driver name.' });
    }
    if (!isValidPhone(driverPhone)) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid driver phone number.' });
    }

    const nextCode = await generateNextId(conn, 'bowsers', 'bowser_code', 'BOW');
    let finalCode = nextCode;
    if (requestedCode) {
      const [exists] = await conn.execute(
        'SELECT id FROM bowsers WHERE UPPER(bowser_code) = ? LIMIT 1',
        [requestedCode]
      );
      if (exists.length === 0) {
        finalCode = requestedCode;
      }
    }

    await conn.execute(
      `INSERT INTO bowsers (id, bowser_code, capacity_liters, driver_name, driver_phone, status)
       VALUES (?, ?, ?, ?, ?, 'Available')`,
      [finalCode, finalCode, capacityLiters, driverName, driverPhone]
    );

    const state = await fetchFullState(true);
    return res.status(201).json({ ok: true, state });
  } catch (err) {
    return handleServerError(res, err, 'Could not add bowser.');
  } finally {
    conn.release();
  }
});

// Officer: Toggle bowser status between Available and Maintenance
app.patch('/api/bowsers/:id/status', requireOfficer, async (req, res) => {
  try {
    const bowserId = cleanStr(req.params.id, 32);
    const nextStatus = cleanStr(req.body?.status, 20);
    if (!ALLOWED_BOWSER_STATUSES.has(nextStatus) || nextStatus === 'Assigned') {
      return res.status(400).json({ ok: false, error: 'Invalid bowser status.' });
    }
    await pool.execute(
      "UPDATE bowsers SET status = ? WHERE id = ? AND status <> 'Assigned'",
      [nextStatus, bowserId]
    );
    const state = await fetchFullState(true);
    return res.json({ ok: true, state });
  } catch (err) {
    return handleServerError(res, err, 'Could not update bowser status.');
  }
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`AquaTrace MySQL API server listening on http://127.0.0.1:${PORT}`);
});
