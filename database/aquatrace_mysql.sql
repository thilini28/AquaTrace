-- AquaTrace Puttalam — MySQL Schema & Initial Sample Data
-- Import this file directly in phpMyAdmin (XAMPP) or MySQL Workbench.

CREATE DATABASE IF NOT EXISTS `aquatrace`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `aquatrace`;

-- Disable FK checks temporarily so re-importing is safe
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `status_logs`;
DROP TABLE IF EXISTS `emergencies`;
DROP TABLE IF EXISTS `complaints`;
DROP TABLE IF EXISTS `bowsers`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `villages`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Villages (8 Puttalam DS divisions)
CREATE TABLE `villages` (
  `id` VARCHAR(16) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `division` VARCHAR(100) NOT NULL,
  `latitude` DECIMAL(9,6) NOT NULL,
  `longitude` DECIMAL(9,6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Users (passwords stored as scrypt salt:hash)
CREATE TABLE `users` (
  `id` VARCHAR(32) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `village_name` VARCHAR(100) NOT NULL,
  `role` ENUM('resident', 'officer') NOT NULL DEFAULT 'resident',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Water Bowsers
CREATE TABLE `bowsers` (
  `id` VARCHAR(32) NOT NULL,
  `bowser_code` VARCHAR(32) NOT NULL,
  `capacity_liters` INT UNSIGNED NOT NULL,
  `driver_name` VARCHAR(120) NOT NULL,
  `driver_phone` VARCHAR(30) NOT NULL,
  `status` ENUM('Available', 'Assigned', 'Maintenance') NOT NULL DEFAULT 'Available',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bowsers_code` (`bowser_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Water Complaints (Report Issue)
CREATE TABLE `complaints` (
  `id` VARCHAR(32) NOT NULL,
  `tracking_code` VARCHAR(32) NOT NULL,
  `user_id` VARCHAR(32) NULL,
  `reporter_name` VARCHAR(120) NOT NULL,
  `reporter_phone` VARCHAR(30) NOT NULL,
  `village_id` VARCHAR(16) NOT NULL,
  `village_name` VARCHAR(100) NOT NULL,
  `location_details` VARCHAR(255) NOT NULL,
  `category` ENUM(
    'Supply Interruption',
    'Pipe Leak',
    'Low Pressure',
    'Water Shortage',
    'Odour / Colour Concern'
  ) NOT NULL,
  `severity` ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  `description` TEXT NOT NULL,
  `status` ENUM('Submitted', 'Under Review', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Submitted',
  `officer_remarks` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_complaints_tracking` (`tracking_code`),
  KEY `idx_complaints_user` (`user_id`),
  KEY `idx_complaints_village` (`village_id`),
  CONSTRAINT `fk_complaints_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_complaints_village` FOREIGN KEY (`village_id`) REFERENCES `villages` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Emergency Water Requests
CREATE TABLE `emergencies` (
  `id` VARCHAR(32) NOT NULL,
  `tracking_code` VARCHAR(32) NOT NULL,
  `user_id` VARCHAR(32) NULL,
  `requester_name` VARCHAR(120) NOT NULL,
  `requester_phone` VARCHAR(30) NOT NULL,
  `village_id` VARCHAR(16) NOT NULL,
  `village_name` VARCHAR(100) NOT NULL,
  `delivery_address` VARCHAR(255) NOT NULL,
  `people_affected` INT UNSIGNED NOT NULL,
  `liters_needed` INT UNSIGNED NOT NULL,
  `urgency` ENUM('Critical', 'High', 'Standard') NOT NULL DEFAULT 'High',
  `reason` TEXT NOT NULL,
  `status` ENUM('Pending', 'Allocated', 'Dispatched', 'Delivered') NOT NULL DEFAULT 'Pending',
  `bowser_id` VARCHAR(32) NULL,
  `bowser_code` VARCHAR(32) NULL,
  `bowser_capacity` INT UNSIGNED NULL,
  `driver_name` VARCHAR(120) NULL,
  `driver_phone` VARCHAR(30) NULL,
  `officer_note` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `allocated_at` DATETIME NULL,
  `dispatched_at` DATETIME NULL,
  `delivered_at` DATETIME NULL,
  `delivery_code` VARCHAR(32) NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_emergencies_tracking` (`tracking_code`),
  KEY `idx_emergencies_user` (`user_id`),
  KEY `idx_emergencies_village` (`village_id`),
  KEY `idx_emergencies_bowser` (`bowser_id`),
  CONSTRAINT `fk_emergencies_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_emergencies_village` FOREIGN KEY (`village_id`) REFERENCES `villages` (`id`),
  CONSTRAINT `fk_emergencies_bowser` FOREIGN KEY (`bowser_id`) REFERENCES `bowsers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Status History Logs
CREATE TABLE `status_logs` (
  `id` VARCHAR(64) NOT NULL,
  `record_code` VARCHAR(32) NOT NULL,
  `status_label` VARCHAR(64) NOT NULL,
  `note` TEXT NOT NULL,
  `updated_by` VARCHAR(120) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_logs_record` (`record_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Seed Data (Matches AquaTrace MVP: 3 Bowsers, 2 Complaints, 2 Emergencies)
-- ============================================================

INSERT INTO `villages` (`id`, `name`, `division`, `latitude`, `longitude`) VALUES
('v1', 'Puttalam Town', 'Puttalam DS', 8.033000, 79.833000),
('v2', 'Kalpitiya', 'Kalpitiya DS', 8.234000, 79.766000),
('v3', 'Wanathawilluwa', 'Wanathawilluwa DS', 8.151000, 79.865000),
('v4', 'Mundalama', 'Mundalama DS', 7.902000, 79.826000),
('v5', 'Anamaduwa', 'Anamaduwa DS', 7.878000, 80.015000),
('v6', 'Karuwalagaswewa', 'Karuwalagaswewa DS', 8.019000, 79.961000),
('v7', 'Chilaw', 'Chilaw DS', 7.575000, 79.795000),
('v8', 'Wennappuwa', 'Wennappuwa DS', 7.344000, 79.845000);

-- Demo credentials (stored hashed with scrypt):
--   Officer:  officer@aquatrace.lk  / officer123
--   Resident: resident@aquatrace.lk / resident123
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `phone`, `village_name`, `role`) VALUES
('USR-1', 'R. A. Chaminda Jayasinghe', 'officer@aquatrace.lk', '9f4dd5e131500290abe88f92ff9d10fa:d9c528129d5c9a0cad77b9130d534d81d3019dbd4a14016e88341e1767ab29e034b8e376e323d352db5974ae07deace05e3e465530519eae86a7eb9648291641', '071 450 2290', 'Puttalam Town', 'officer'),
('USR-2', 'K. A. Nimali Perera', 'resident@aquatrace.lk', 'c291983b2611eafc67dd5fa9179185d1:32593ab854a84429f5a2dfe9385e93f495a1f21fb442e0cf1b030951bf1b453547ced8f6272af8f9926ead4a1174041827bd4fb42dd041ef0427c6dece24e634', '077 123 4567', 'Kalpitiya', 'resident');

INSERT INTO `bowsers` (`id`, `bowser_code`, `capacity_liters`, `driver_name`, `driver_phone`, `status`) VALUES
('BOW-1', 'BOW-1', 8000, 'S. M. Nimal Perera', '077 412 8830', 'Assigned'),
('BOW-2', 'BOW-2', 6000, 'K. A. Roshan Silva', '071 809 3412', 'Available'),
('BOW-3', 'BOW-3', 4000, 'D. P. Chaminda', '075 630 1982', 'Maintenance');

INSERT INTO `complaints` (
  `id`, `tracking_code`, `user_id`, `reporter_name`, `reporter_phone`,
  `village_id`, `village_name`, `location_details`, `category`, `severity`,
  `description`, `status`, `officer_remarks`, `created_at`, `updated_at`
) VALUES
(
  'CMP-1', 'CMP-1', 'USR-2', 'K. A. Nimali Perera', '077 123 4567',
  'v2', 'Kalpitiya', 'Kandakuliya Junction, Lane 3', 'Pipe Leak', 'High',
  'Main feeder pipe leaking heavily since yesterday evening, reducing pressure across 14 nearby homes.',
  'In Progress', 'Field crew dispatched to isolate valve and replace cracked PVC coupling.',
  DATE_SUB(NOW(), INTERVAL 18 HOUR), DATE_SUB(NOW(), INTERVAL 5 HOUR)
),
(
  'CMP-2', 'CMP-2', NULL, 'A. R. Rifath', '076 551 0821',
  'v4', 'Mundalama', 'Post Office Road, Ward 02', 'Supply Interruption', 'Medium',
  'No tap water since 6:00 AM this morning; residents received no maintenance notice.',
  'Submitted', '',
  DATE_SUB(NOW(), INTERVAL 6 HOUR), DATE_SUB(NOW(), INTERVAL 6 HOUR)
);

INSERT INTO `emergencies` (
  `id`, `tracking_code`, `user_id`, `requester_name`, `requester_phone`,
  `village_id`, `village_name`, `delivery_address`, `people_affected`, `liters_needed`,
  `urgency`, `reason`, `status`, `bowser_id`, `bowser_code`, `bowser_capacity`,
  `driver_name`, `driver_phone`, `officer_note`,
  `created_at`, `allocated_at`, `dispatched_at`, `delivered_at`, `delivery_code`
) VALUES
(
  'EMP-1', 'EMP-1', NULL, 'Pradeep Kumara', '071 445 6120',
  'v2', 'Kalpitiya', 'Beach Road Community Tank', 140, 8000,
  'Critical', 'Main feeder line shut off for urgent repair; families exhausted stored drinking water.',
  'Dispatched', 'BOW-1', 'BOW-1', 8000,
  'S. M. Nimal Perera', '077 412 8830',
  'Assigned via priority rule (Critical #1). Bowser en route to Beach Road.',
  DATE_SUB(NOW(), INTERVAL 7 HOUR),
  DATE_SUB(NOW(), INTERVAL 4 HOUR),
  DATE_SUB(NOW(), INTERVAL 2 HOUR),
  NULL, NULL
),
(
  'EMP-2', 'EMP-2', NULL, 'G. N. Samarasinghe', '077 509 7412',
  'v3', 'Wanathawilluwa', 'Eluwankulama Primary School Tank', 180, 6000,
  'Critical', 'Zero drinking water for over 30 hours; affects primary school children and nearby elders.',
  'Pending', NULL, NULL, NULL,
  NULL, NULL, '',
  DATE_SUB(NOW(), INTERVAL 270 MINUTE),
  NULL, NULL, NULL, NULL
);

INSERT INTO `status_logs` (`id`, `record_code`, `status_label`, `note`, `updated_by`, `created_at`) VALUES
('l1', 'CMP-1', 'Submitted', 'Complaint logged by resident K. A. Nimali Perera.', 'Resident Portal', DATE_SUB(NOW(), INTERVAL 18 HOUR)),
('l2', 'CMP-1', 'Under Review', 'Location verified near Kandakuliya Junction, Lane 3.', 'R. A. Chaminda Jayasinghe', DATE_SUB(NOW(), INTERVAL 12 HOUR)),
('l3', 'CMP-1', 'In Progress', 'Field crew dispatched to isolate valve and replace cracked PVC coupling.', 'R. A. Chaminda Jayasinghe', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('l4', 'EMP-1', 'Pending', 'Emergency request submitted (Critical · 140 people · 8,000 L).', 'Resident Portal', DATE_SUB(NOW(), INTERVAL 7 HOUR)),
('l5', 'EMP-1', 'Allocated', 'Assigned BOW-1 (8,000 L) — Driver: S. M. Nimal Perera.', 'R. A. Chaminda Jayasinghe', DATE_SUB(NOW(), INTERVAL 4 HOUR)),
('l6', 'EMP-1', 'Dispatched', 'Bowser BOW-1 departed Puttalam depot en route to Beach Road Community Tank.', 'R. A. Chaminda Jayasinghe', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('l7', 'EMP-2', 'Pending', 'Emergency request queued (Critical · 180 people · 6,000 L).', 'Resident Portal', DATE_SUB(NOW(), INTERVAL 270 MINUTE));
