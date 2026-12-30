export type Language = 'en' | 'si' | 'ta';

export interface Translations {
  nav: {
    home: string;
    report: string;
    emergency: string;
    track: string;
    about: string;
    signIn: string;
    officerPanel: string;
    signOut: string;
    menuOpen: string;
    menuClose: string;
  };
  footer: {
    tagline: string;
    coverage: string;
    navigation: string;
    mainServices: string;
    contactInfo: string;
    reportWaterIssue: string;
    requestEmergencyWater: string;
    liveLookup: string;
    addressLine1: string;
    addressLine2: string;
    hours: string;
    copyright: string;
    open247: string;
  };
  home: {
    eyebrow: string;
    titleFaster: string;
    titleWaterIssue: string;
    titleReporting: string;
    titleFair: string;
    titleEmergency: string;
    titleAllocation: string;
    heroDescBefore: string;
    heroDescStrong1: string;
    heroDescAnd: string;
    heroDescStrong2: string;
    heroDescAfter: string;
    ctaReport: string;
    ctaEmergency: string;
    metaDivisions: string;
    metaTracking: string;
    metaDispatch: string;
    quickTrackPlaceholder: string;
    quickTrackBtn: string;
    statOpenComplaints: string;
    statPendingEmergencies: string;
    statAvailableBowsers: string;
    statDelivered: string;
    featuresEyebrow: string;
    featuresTitle: string;
    featuresDesc: string;
    f3Title: string;
    f3Desc: string;
    f3Btn: string;
    f1Title: string;
    f1Desc: string;
    f1Btn: string;
    f2Title: string;
    f2Desc: string;
    f2Btn: string;
    f4Title: string;
    f4Desc: string;
    f4Btn: string;
    howEyebrow: string;
    howTitle: string;
    howDesc: string;
    steps: {
      title: string;
      desc: string;
    }[];
    emgBandEyebrow: string;
    emgBandTitle: string;
    emgBandDesc: string;
    emgBowsersReady: string;
    emgWaiting: string;
    emgCompleted: string;
    emgTrackBtn: string;
    impactEyebrow: string;
    impactTitle: string;
    impactDesc: string;
    impactBullet1: string;
    impactBullet2: string;
    impactBullet3: string;
    impactBtn: string;
    mapEyebrow: string;
    mapTitle: string;
    legendRed: string;
    legendAmber: string;
    legendGreen: string;
  };
  report: {
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    phoneLabel: string;
    villageLabel: string;
    categoryLabel: string;
    locationLabel: string;
    severityLabel: string;
    descLabel: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successDesc: string;
    copy: string;
    copied: string;
    trackComplaint: string;
    submitAnother: string;
  };
  emergency: {
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    formSubtitle: string;
    urgencyLabel: string;
    nameLabel: string;
    phoneLabel: string;
    villageLabel: string;
    litersLabel: string;
    addressLabel: string;
    peopleLabel: string;
    reasonLabel: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successDesc: string;
    trackingId: string;
    queuePosition: string;
    trackStatus: string;
    submitAnother: string;
    fleetEyebrow: string;
    fleetTitle: string;
    fleetDesc: string;
  };
  track: {
    eyebrow: string;
    title: string;
    subtitle: string;
    placeholder: string;
    trackBtn: string;
    notFoundTitle: string;
  };
  about: {
    eyebrow: string;
    title: string;
    subtitle: string;
    purposeEyebrow: string;
    purposeTitle: string;
    purposeP1: string;
    purposeP2: string;
    statDivisions: string;
    statBowsers: string;
    statCompleted: string;
    commitmentsEyebrow: string;
    commitmentsTitle: string;
    c1Title: string;
    c1Desc: string;
    c2Title: string;
    c2Desc: string;
    c3Title: string;
    c3Desc: string;
    residentsTitle: string;
    residentsItems: [string, string, string];
    officersTitle: string;
    officersItems: [string, string, string];
    coverageEyebrow: string;
    coverageTitle: string;
    contactEyebrow: string;
    contactTitle: string;
    hours: string;
  };
  login: {
    leftTitle: string;
    leftDesc: string;
    leftBullets: [string, string, string];
    signInTitle: string;
    registerTitle: string;
    signInSubtitle: string;
    registerSubtitle: string;
    tabSignIn: string;
    tabRegister: string;
  };
}

export const LANGUAGE_OPTIONS: { code: Language; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'si', short: 'සිං', label: 'සිංහල' },
  { code: 'ta', short: 'தமி', label: 'தமிழ்' },
];

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    nav: {
      home: 'Home',
      report: 'Report Issue',
      emergency: 'Emergency Water',
      track: 'Track Status',
      about: 'About',
      signIn: 'Sign In',
      officerPanel: 'Officer Panel',
      signOut: 'Sign Out',
      menuOpen: 'Open navigation menu',
      menuClose: 'Close navigation menu',
    },
    footer: {
      tagline:
        'Community Water Issue Reporting & Emergency Water Distribution platform serving households and officers across Puttalam District.',
      coverage: 'Coverage · 8 DS Divisions across Puttalam District',
      navigation: 'Navigation',
      mainServices: 'Main Services',
      contactInfo: 'Contact Info',
      reportWaterIssue: 'Report Water Issue',
      requestEmergencyWater: 'Request Emergency Water',
      liveLookup: 'Live Request Lookup',
      addressLine1: 'District Water Supply Office,',
      addressLine2: 'Kurunegala Road, Puttalam',
      hours: 'Mon–Sat · 8:00 AM – 5:00 PM',
      copyright: 'AquaTrace · Puttalam District Community Water Service',
      open247: 'Online emergency requests open 24/7',
    },
    home: {
      eyebrow: 'Puttalam District · Community Water Platform',
      titleFaster: 'Faster',
      titleWaterIssue: 'Water Issue',
      titleReporting: 'Reporting',
      titleFair: 'Fair',
      titleEmergency: 'Emergency',
      titleAllocation: 'Allocation',
      heroDescBefore:
        'A centralized public-service platform connecting residents and water officers — built for reliable ',
      heroDescStrong1: 'complaint tracking',
      heroDescAnd: ' and ',
      heroDescStrong2: 'priority-based emergency bowser dispatch',
      heroDescAfter: ' across Puttalam District.',
      ctaReport: 'Report a Water Issue',
      ctaEmergency: 'Request Emergency Water',
      metaDivisions: '8 DS Divisions',
      metaTracking: 'Live Request Tracking',
      metaDispatch: 'Priority Bowser Dispatch',
      quickTrackPlaceholder: 'Track ID (e.g. CMP-1, EMP-1)',
      quickTrackBtn: 'Track',
      statOpenComplaints: 'Open Complaints',
      statPendingEmergencies: 'Pending Emergencies',
      statAvailableBowsers: 'Available Bowsers',
      statDelivered: 'Deliveries Completed',
      featuresEyebrow: 'Core Platform Features',
      featuresTitle: 'Built for clear, dependable water response',
      featuresDesc:
        'Everything residents and water officers need to report supply issues, track repair progress, and coordinate fair emergency bowser deliveries.',
      f3Title: 'Transparent Request Allocation',
      f3Desc:
        'Officers evaluate priority consistently and assign the next available bowser through one clear queue.',
      f3Btn: 'Officer portal',
      f1Title: 'Community Issue Reporting',
      f1Desc:
        'Report pipe leaks, interruptions, low pressure, or shortages with exact location details and receive an instant Tracking ID.',
      f1Btn: 'Report issue',
      f2Title: 'Emergency Water Requests',
      f2Desc:
        'Request urgent drinking water bowsers with affected household count, water volume, and urgency level.',
      f2Btn: 'Request bowser',
      f4Title: 'Request Status Tracking',
      f4Desc:
        'Look up any complaint or emergency ID anytime to view officer remarks, bowser contact, and progress timeline.',
      f4Btn: 'Track status',
      howEyebrow: 'How It Works',
      howTitle: 'From report to resolution in four clear steps',
      howDesc:
        'Designed for simplicity so households across Puttalam District get clear updates at every stage.',
      steps: [
        {
          title: 'Report or Request',
          desc: 'Submit a water issue complaint or an urgent bowser request from any phone or computer.',
        },
        {
          title: 'Receive Tracking ID',
          desc: 'An instant unique CMP or EMP tracking code is generated so you can follow progress anytime.',
        },
        {
          title: 'Priority Allocation',
          desc: 'Officers review severity, urgency, and waiting time to assign the next available water bowser.',
        },
        {
          title: 'Live Status Updates',
          desc: 'Follow every step from submission through field dispatch and final delivery or resolution.',
        },
      ],
      emgBandEyebrow: 'Urgent Drinking Water Response',
      emgBandTitle: 'Need an emergency water bowser for your community?',
      emgBandDesc:
        'When households, schools, or elderly residents run completely out of safe drinking water, submit an emergency request directly into the priority queue. Water officers match urgent need with the next available bowser and publish driver contact details right on your tracker.',
      emgBowsersReady: 'Bowsers Ready',
      emgWaiting: 'Requests Waiting',
      emgCompleted: 'Completed Deliveries',
      emgTrackBtn: 'Track Active Delivery',
      impactEyebrow: 'Community Impact',
      impactTitle: 'Supporting households across Puttalam District',
      impactDesc:
        'Residents no longer need to visit multiple offices or rely on informal phone calls. From any phone at home, families can report supply issues, request emergency assistance, and check progress with clarity.',
      impactBullet1: 'Simple mobile-friendly forms with instant Tracking ID',
      impactBullet2: 'Clear progress timeline from submission to completion',
      impactBullet3: 'Visible officer remarks and assigned bowser details',
      impactBtn: 'Try Live Tracking',
      mapEyebrow: 'Puttalam District Coverage',
      mapTitle: 'Active issues & emergency requests by area',
      legendRed: 'Red: Emergency Active',
      legendAmber: 'Amber: Open Complaints',
      legendGreen: 'Green: Clear',
    },
    report: {
      eyebrow: 'Resident Service',
      title: 'Report a Community Water Issue',
      subtitle:
        'Submit supply interruptions, pipe leaks, shortages, or low-pressure issues directly to the Puttalam District water office.',
      formTitle: 'Complaint Details',
      formSubtitle: 'Required fields help generate an instant Tracking ID.',
      nameLabel: 'Your Full Name',
      phoneLabel: 'Contact Phone Number',
      villageLabel: 'Village / Area',
      categoryLabel: 'Issue Category',
      locationLabel: 'Street / Nearby Landmark',
      severityLabel: 'Severity Level',
      descLabel: 'Issue Description',
      submitBtn: 'Submit Complaint',
      submittingBtn: 'Submitting...',
      successTitle: 'Complaint Submitted Successfully',
      successDesc: 'Save this Tracking ID to check officer review updates anytime:',
      copy: 'Copy',
      copied: 'Copied',
      trackComplaint: 'Track This Complaint',
      submitAnother: 'Submit Another',
    },
    emergency: {
      eyebrow: 'Emergency Service',
      title: 'Request Emergency Water Bowser',
      subtitle:
        'Submit an urgent drinking water request. Requests are prioritized automatically by urgency, arrival time, and affected population.',
      formTitle: 'Emergency Delivery Details',
      formSubtitle: 'Required fields help officers allocate the right bowser capacity fairly.',
      urgencyLabel: 'Urgency Level',
      nameLabel: 'Requester Name',
      phoneLabel: 'Phone Number',
      villageLabel: 'Village / Area',
      litersLabel: 'Estimated Water Needed (Liters)',
      addressLabel: 'Delivery Location / Landmark',
      peopleLabel: 'People Affected',
      reasonLabel: 'Reason for Emergency Request',
      submitBtn: 'Submit Emergency Request',
      submittingBtn: 'Queuing Request...',
      successTitle: 'Emergency Request Queued',
      successDesc: 'Your request has been placed in the priority allocation queue:',
      trackingId: 'Tracking ID',
      queuePosition: 'Queue Position',
      trackStatus: 'Track Allocation Status',
      submitAnother: 'Submit Another',
      fleetEyebrow: 'Live Fleet Status',
      fleetTitle: 'Current Bowser Availability',
      fleetDesc:
        'Requests are reviewed in urgency order, earliest submission first, and matched with the next available bowser capacity.',
    },
    track: {
      eyebrow: 'Live Progress Tracker',
      title: 'Track Your Complaint or Emergency Request',
      subtitle:
        'Enter your Tracking ID below to see current status, officer remarks, and assigned bowser details.',
      placeholder: 'Enter Tracking ID (e.g. CMP-1, EMP-2, or DEL-1)',
      trackBtn: 'Track Now',
      notFoundTitle: 'Tracking ID Not Found',
    },
    about: {
      eyebrow: 'About AquaTrace',
      title: 'Built for clearer, fairer community water access',
      subtitle:
        'AquaTrace connects residents and water officers across Puttalam District on one transparent platform for reporting supply issues and coordinating emergency drinking water bowsers.',
      purposeEyebrow: 'Our Purpose',
      purposeTitle: 'Why AquaTrace exists',
      purposeP1:
        'When pipe leaks, dry-season shortages, or sudden supply interruptions hit coastal and rural communities in Puttalam District, households should not have to rely on informal phone calls or repeated visits to district offices to be heard.',
      purposeP2:
        'AquaTrace brings issue reporting, emergency bowser requests, officer review, and public status tracking together in one clear workflow — giving every family a tracking ID and every officer an organized, priority-based dispatch queue.',
      statDivisions: 'DS Divisions',
      statBowsers: 'Bowsers Ready',
      statCompleted: 'Completed Cases',
      commitmentsEyebrow: 'Our Core Commitments',
      commitmentsTitle: 'Designed around fairness, clarity, and speed',
      c1Title: 'Community-First Access',
      c1Desc:
        'Mobile-friendly forms let households across urban, coastal, and rural villages report supply problems or request emergency water in minutes.',
      c2Title: 'Fair & Transparent Priority',
      c2Desc:
        'Emergency requests are organized by urgency, people affected, and submission time so limited bowser resources reach the highest-need areas first.',
      c3Title: 'End-to-End Traceability',
      c3Desc:
        'Every complaint (CMP) and emergency request (EMP) keeps a clear timeline of officer remarks and bowser assignments.',
      residentsTitle: 'For Residents',
      residentsItems: [
        'Report leaks, low pressure, or outages online',
        'Request urgent bowser water for families or schools',
        'Track live updates using your Tracking ID',
      ],
      officersTitle: 'For Water Officers',
      officersItems: [
        'Review prioritized emergency queues in one desk',
        'Assign available bowsers and update statuses',
        'Publish clear remarks visible to affected residents',
      ],
      coverageEyebrow: 'District Coverage',
      coverageTitle: 'Puttalam District Areas Served',
      contactEyebrow: 'Get In Touch',
      contactTitle: 'Need water support in your area?',
      hours: 'Mon–Sat · 8:00 AM – 5:00 PM',
    },
    login: {
      leftTitle: 'Reliable water service coordination for Puttalam District',
      leftDesc:
        'Access your resident request history or sign in to the water officer panel to coordinate bowser dispatch.',
      leftBullets: [
        'Track complaints and emergency deliveries live',
        'Fair priority queue for drinking water bowsers',
        'Role-based resident and water officer portals',
      ],
      signInTitle: 'Sign in to AquaTrace',
      registerTitle: 'Create Resident Account',
      signInSubtitle: 'Enter your email and password to continue.',
      registerSubtitle: 'Register once to keep all your water requests in one place.',
      tabSignIn: 'Sign In',
      tabRegister: 'Create Account',
    },
  },

  si: {
    nav: {
      home: 'මුල් පිටුව',
      report: 'ගැටලු දන්වන්න',
      emergency: 'හදිසි ජලය',
      track: 'තත්ත්වය බලන්න',
      about: 'අප ගැන',
      signIn: 'ඇතුළු වන්න',
      officerPanel: 'නිලධාරී පුවරුව',
      signOut: 'ඉවත් වන්න',
      menuOpen: 'මෙනුව විවෘත කරන්න',
      menuClose: 'මෙනුව වසන්න',
    },
    footer: {
      tagline:
        'පුත්තලම දිස්ත්‍රික්කයේ ජනතාව සහ ජල නිලධාරීන් සඳහා වන ප්‍රජා ජල ගැටලු වාර්තාකරණ සහ හදිසි ජල බෙදාහැරීමේ වේදිකාව.',
      coverage: 'ආවරණය · පුත්තලම දිස්ත්‍රික්කයේ ප්‍රා.ලේ. කොට්ඨාස 8',
      navigation: 'මගපෙන්වීම',
      mainServices: 'ප්‍රධාන සේවා',
      contactInfo: 'සම්බන්ධ වන්න',
      reportWaterIssue: 'ජල ගැටලුවක් දන්වන්න',
      requestEmergencyWater: 'හදිසි ජලය ඉල්ලන්න',
      liveLookup: 'ඉල්ලීම් තත්ත්වය බලන්න',
      addressLine1: 'දිස්ත්‍රික් ජල සම්පාදන කාර්යාලය,',
      addressLine2: 'කුරුණෑගල පාර, පුත්තලම',
      hours: 'සඳුදා–සෙනසුරාදා · පෙ.ව. 8.00 – ප.ව. 5.00',
      copyright: 'AquaTrace · පුත්තලම දිස්ත්‍රික් ප්‍රජා ජල සේවාව',
      open247: 'හදිසි ඔන්ලයින් ඉල්ලීම් පැය 24 පුරා විවෘතයි',
    },
    home: {
      eyebrow: 'පුත්තලම දිස්ත්‍රික්කය · ප්‍රජා ජල වේදිකාව',
      titleFaster: 'වේගවත්',
      titleWaterIssue: 'ජල ගැටලු',
      titleReporting: 'වාර්තාකරණය',
      titleFair: 'සාධාරණ',
      titleEmergency: 'හදිසි ජල',
      titleAllocation: 'බෙදාහැරීම',
      heroDescBefore:
        'නිවැසියන් සහ ජල නිලධාරීන් සම්බන්ධ කරන පොදු සේවා වේදිකාවක් — පුත්තලම දිස්ත්‍රික්කය පුරා විශ්වාසදායක ',
      heroDescStrong1: 'පැමිණිලි ලුහුබැඳීම',
      heroDescAnd: ' සහ ',
      heroDescStrong2: 'ප්‍රමුඛතාව අනුව හදිසි ජල බවුසර් යැවීම',
      heroDescAfter: ' සඳහා නිර්මාණය කර ඇත.',
      ctaReport: 'ජල ගැටලුවක් දන්වන්න',
      ctaEmergency: 'හදිසි ජලය ඉල්ලන්න',
      metaDivisions: 'ප්‍රා.ලේ. කොට්ඨාස 8',
      metaTracking: 'සජීවී තත්ත්ව ලුහුබැඳීම',
      metaDispatch: 'ප්‍රමුඛතා බවුසර් සේවය',
      quickTrackPlaceholder: 'Track ID (උදා: CMP-1, EMP-1)',
      quickTrackBtn: 'බලන්න',
      statOpenComplaints: 'විවෘත පැමිණිලි',
      statPendingEmergencies: 'රැඳී ඇති හදිසි ඉල්ලීම්',
      statAvailableBowsers: 'ලබාගත හැකි බවුසර්',
      statDelivered: 'අවසන් කළ බෙදාහැරීම්',
      featuresEyebrow: 'ප්‍රධාන පහසුකම්',
      featuresTitle: 'පැහැදිලි, විශ්වාසදායක ජල ප්‍රතිචාර සඳහා',
      featuresDesc:
        'ජල සැපයුම් ගැටලු දන්වන්න, අලුත්වැඩියා ප්‍රගතිය බලන්න, සහ හදිසි බවුසර් සාධාරණව බෙදාහරින්න අවශ්‍ය සියල්ල එකම තැනකින්.',
      f3Title: 'විනිවිදභාවයෙන් යුත් බෙදාහැරීම',
      f3Desc:
        'නිලධාරීන් ප්‍රමුඛතාව එක හා සමානව සලකා බලා ඊළඟ ලබාගත හැකි බවුසරය පැහැදිලි පෝලිමක් හරහා පවරයි.',
      f3Btn: 'නිලධාරී ද්වාරය',
      f1Title: 'ප්‍රජා ගැටලු වාර්තාකරණය',
      f1Desc:
        'නළ කාන්දුවීම්, ජල කප්පාදු, අඩු පීඩනය හෝ හිඟයන් නිවැරදි ස්ථාන විස්තර සමඟ දන්වා ක්ෂණික Tracking ID එකක් ලබාගන්න.',
      f1Btn: 'ගැටලුව දන්වන්න',
      f2Title: 'හදිසි ජල ඉල්ලීම්',
      f2Desc:
        'බලපෑමට ලක් වූ පවුල් ගණන, අවශ්‍ය ජල ප්‍රමාණය සහ හදිසි මට්ටම සඳහන් කර හදිසි පානීය ජල බවුසර් ඉල්ලන්න.',
      f2Btn: 'බවුසර් ඉල්ලන්න',
      f4Title: 'ඉල්ලීම් තත්ත්වය ලුහුබැඳීම',
      f4Desc:
        'නිලධාරී සටහන්, බවුසර් රියදුරු විස්තර සහ ප්‍රගතිය ඕනෑම වේලාවක Tracking ID එකෙන් පරීක්ෂා කරන්න.',
      f4Btn: 'තත්ත්වය බලන්න',
      howEyebrow: 'ක්‍රියා කරන ආකාරය',
      howTitle: 'පැහැදිලි පියවර හතරකින් විසඳුමට',
      howDesc:
        'පුත්තලම දිස්ත්‍රික්කයේ සෑම නිවසකටම පහසුවෙන් තොරතුරු දැනගත හැකි ලෙස සරලව සකසා ඇත.',
      steps: [
        {
          title: 'දන්වන්න හෝ ඉල්ලන්න',
          desc: 'දුරකථනයකින් හෝ පරිගණකයකින් ජල ගැටලුවක් හෝ හදිසි බවුසර් ඉල්ලීමක් යොමු කරන්න.',
        },
        {
          title: 'Tracking ID ලබාගන්න',
          desc: 'ඕනෑම වේලාවක ප්‍රගතිය බැලීමට ඔබට අනන්‍ය CMP හෝ EMP අංකයක් ක්ෂණිකව ලැබේ.',
        },
        {
          title: 'ප්‍රමුඛතා බෙදාහැරීම',
          desc: 'හදිසි බව, ජනගහනය සහ පෝලිම් වේලාව අනුව නිලධාරීන් ලබාගත හැකි බවුසර් පවරයි.',
        },
        {
          title: 'සජීවී යාවත්කාලීන',
          desc: 'ඉල්ලීම යොමු කළ මොහොතේ සිට ජලය බෙදාහැරීම අවසන් වන තෙක් සෑම පියවරක්ම බලන්න.',
        },
      ],
      emgBandEyebrow: 'හදිසි පානීය ජල ප්‍රතිචාරය',
      emgBandTitle: 'ඔබේ ප්‍රදේශයට හදිසි ජල බවුසරයක් අවශ්‍යද?',
      emgBandDesc:
        'නිවෙස්, පාසල් හෝ වැඩිහිටියන්ට ආරක්ෂිත පානීය ජලය සම්පූර්ණයෙන්ම අහිමි වූ විට ප්‍රමුඛතා පෝලිමට හදිසි ඉල්ලීමක් යොමු කරන්න. නිලධාරීන් ලබාගත හැකි ඊළඟ බවුසරය යොදා රියදුරු විස්තර ඔබේ tracker එකේ පළ කරයි.',
      emgBowsersReady: 'සූදානම් බවුසර්',
      emgWaiting: 'රැඳී ඇති ඉල්ලීම්',
      emgCompleted: 'අවසන් බෙදාහැරීම්',
      emgTrackBtn: 'බෙදාහැරීම බලන්න',
      impactEyebrow: 'ප්‍රජා බලපෑම',
      impactTitle: 'පුත්තලම දිස්ත්‍රික්කයේ පවුල් වෙනුවෙන්',
      impactDesc:
        'තවදුරටත් කාර්යාල ගණනාවකට යාමට හෝ දුරකථන ඇමතුම් මත යැපීමට අවශ්‍ය නැත. නිවසේ සිටම ඕනෑම දුරකථනයකින් ගැටලු දන්වා ප්‍රගතිය පැහැදිලිව බලාගන්න.',
      impactBullet1: 'ක්ෂණික Tracking ID සමඟ සරල ජංගම දුරකථන පෝරම',
      impactBullet2: 'ඉල්ලීම යොමු කිරීමේ සිට අවසානය දක්වා පැහැදිලි කාලරාමුව',
      impactBullet3: 'නිලධාරී සටහන් සහ පවරන ලද බවුසර් විස්තර',
      impactBtn: 'සජීවීව පරීක්ෂා කරන්න',
      mapEyebrow: 'පුත්තලම දිස්ත්‍රික් ආවරණය',
      mapTitle: 'ප්‍රදේශ අනුව සක්‍රිය ගැටලු සහ හදිසි ඉල්ලීම්',
      legendRed: 'රතු: හදිසි ඉල්ලීම් සක්‍රියයි',
      legendAmber: 'කහ-තැඹිලි: විවෘත පැමිණිලි',
      legendGreen: 'කොළ: ගැටලු නැත',
    },
    report: {
      eyebrow: 'ප්‍රජා සේවාව',
      title: 'ප්‍රජා ජල ගැටලුවක් වාර්තා කරන්න',
      subtitle:
        'ජල කප්පාදු, නළ කාන්දුවීම්, හිඟයන් හෝ අඩු පීඩන ගැටලු කෙලින්ම පුත්තලම දිස්ත්‍රික් ජල කාර්යාලයට දන්වන්න.',
      formTitle: 'පැමිණිලි විස්තර',
      formSubtitle: 'ක්ෂණික Tracking ID එකක් ලබාගැනීමට අවශ්‍ය තොරතුරු සම්පූර්ණ කරන්න.',
      nameLabel: 'සම්පූර්ණ නම',
      phoneLabel: 'දුරකථන අංකය',
      villageLabel: 'ගම / ප්‍රදේශය',
      categoryLabel: 'ගැටලු වර්ගය',
      locationLabel: 'වීදිය / ආසන්න සලකුණ',
      severityLabel: 'බරපතලකම',
      descLabel: 'ගැටලුවේ විස්තරය',
      submitBtn: 'පැමිණිල්ල යොමු කරන්න',
      submittingBtn: 'යොමු කරමින්...',
      successTitle: 'පැමිණිල්ල සාර්ථකව යොමු කරන ලදී',
      successDesc: 'නිලධාරී සටහන් පරීක්ෂා කිරීමට මෙම Tracking ID එක සුරකින්න:',
      copy: 'පිටපත් කරන්න',
      copied: 'පිටපත් විය',
      trackComplaint: 'මෙම පැමිණිල්ල බලන්න',
      submitAnother: 'තවත් එකක් යොමු කරන්න',
    },
    emergency: {
      eyebrow: 'හදිසි සේවාව',
      title: 'හදිසි ජල බවුසරයක් ඉල්ලන්න',
      subtitle:
        'හදිසි පානීය ජල ඉල්ලීමක් යොමු කරන්න. හදිසි මට්ටම, වේලාව සහ බලපෑමට ලක්වන ජනතාව අනුව ප්‍රමුඛතාව ලැබේ.',
      formTitle: 'හදිසි බෙදාහැරීමේ විස්තර',
      formSubtitle: 'සුදුසු බවුසර් ධාරිතාව සාධාරණව වෙන් කිරීමට තොරතුරු සම්පූර්ණ කරන්න.',
      urgencyLabel: 'හදිසි මට්ටම',
      nameLabel: 'ඉල්ලුම්කරුගේ නම',
      phoneLabel: 'දුරකථන අංකය',
      villageLabel: 'ගම / ප්‍රදේශය',
      litersLabel: 'අවශ්‍ය ජල ප්‍රමාණය (ලීටර්)',
      addressLabel: 'බෙදාහැරීමේ ස්ථානය / සලකුණ',
      peopleLabel: 'බලපෑමට ලක්වන පිරිස',
      reasonLabel: 'හදිසි ඉල්ලීමට හේතුව',
      submitBtn: 'හදිසි ඉල්ලීම යොමු කරන්න',
      submittingBtn: 'පෝලිමට එක් කරමින්...',
      successTitle: 'හදිසි ඉල්ලීම පෝලිමට එක් කරන ලදී',
      successDesc: 'ඔබේ ඉල්ලීම ප්‍රමුඛතා බෙදාහැරීමේ පෝලිමට ඇතුළත් කර ඇත:',
      trackingId: 'Tracking ID',
      queuePosition: 'පෝලිම් ස්ථානය',
      trackStatus: 'බෙදාහැරීමේ තත්ත්වය බලන්න',
      submitAnother: 'තවත් එකක් යොමු කරන්න',
      fleetEyebrow: 'සජීවී බවුසර් තත්ත්වය',
      fleetTitle: 'වත්මන් බවුසර් ලබාගැනීමේ හැකියාව',
      fleetDesc:
        'හදිසි මට්ටම සහ පළමුව ලැබුණු වේලාව අනුව ඉල්ලීම් සමාලෝචනය කර ලබාගත හැකි ඊළඟ බවුසරය යොදනු ලැබේ.',
    },
    track: {
      eyebrow: 'සජීවී ප්‍රගති ලුහුබැඳීම',
      title: 'පැමිණිල්ලේ හෝ හදිසි ඉල්ලීමේ තත්ත්වය බලන්න',
      subtitle:
        'වත්මන් තත්ත්වය, නිලධාරී සටහන් සහ පවරන ලද බවුසර් විස්තර බැලීමට ඔබේ Tracking ID එක ඇතුළත් කරන්න.',
      placeholder: 'Tracking ID ඇතුළත් කරන්න (උදා: CMP-1, EMP-2, DEL-1)',
      trackBtn: 'දැන් බලන්න',
      notFoundTitle: 'Tracking ID හමු නොවීය',
    },
    about: {
      eyebrow: 'AquaTrace ගැන',
      title: 'පැහැදිලි, සාධාරණ ප්‍රජා ජල ප්‍රවේශයක් වෙනුවෙන්',
      subtitle:
        'පුත්තලම දිස්ත්‍රික්කයේ නිවැසියන් සහ ජල නිලධාරීන් විනිවිද පෙනෙන එකම වේදිකාවකින් සම්බන්ධ කරමින් ජල ගැටලු සහ හදිසි බවුසර් සම්බන්ධීකරණය කරයි.',
      purposeEyebrow: 'අපේ අරමුණ',
      purposeTitle: 'AquaTrace නිර්මාණය කළේ ඇයි',
      purposeP1:
        'නළ කාන්දුවීම්, නියඟ කාලීන ජල හිඟයන් හෝ හදිසි ජල කප්පාදු ඇති වූ විට නිවැසියන්ට කාර්යාල ගණනාවකට යාමට හෝ අවිධිමත් ඇමතුම් මත යැපීමට සිදු නොවිය යුතුය.',
      purposeP2:
        'AquaTrace මඟින් ගැටලු වාර්තාකරණය, හදිසි බවුසර් ඉල්ලීම්, නිලධාරී සමාලෝචනය සහ ප්‍රසිද්ධ තත්ත්ව ලුහුබැඳීම එකම සරල ක්‍රියාවලියකට ගෙන එයි.',
      statDivisions: 'ප්‍රා.ලේ. කොට්ඨාස',
      statBowsers: 'සූදානම් බවුසර්',
      statCompleted: 'අවසන් කළ කටයුතු',
      commitmentsEyebrow: 'අපේ ප්‍රධාන ප්‍රතිඥා',
      commitmentsTitle: 'සාධාරණත්වය, පැහැදිලිබව සහ වේගය මත',
      c1Title: 'ප්‍රජාවට මුල්තැන',
      c1Desc:
        'නාගරික, වෙරළබඩ සහ ග්‍රාමීය පවුල්වලට මිනිත්තු කිහිපයකින් ජංගම දුරකථනයෙන් ගැටලු දන්වන්න පහසු පෝරම.',
      c2Title: 'සාධාරණ ප්‍රමුඛතාව',
      c2Desc:
        'හදිසි මට්ටම, ජනතාව සහ වේලාව අනුව ඉල්ලීම් පෙළගස්වමින් වඩාත් අවශ්‍ය ප්‍රදේශවලට මුලින්ම ජලය යොමු කරයි.',
      c3Title: 'සම්පූර්ණ ලුහුබැඳීම',
      c3Desc:
        'සෑම CMP සහ EMP ඉල්ලීමක්ම නිලධාරී සටහන් සහ බවුසර් විස්තර සමඟ පැහැදිලි කාලරාමුවක සටහන් වේ.',
      residentsTitle: 'නිවැසියන් සඳහා',
      residentsItems: [
        'කාන්දුවීම්, අඩු පීඩනය සහ කප්පාදු ඔන්ලයින් දන්වන්න',
        'පවුල් හෝ පාසල් සඳහා හදිසි බවුසර් ජලය ඉල්ලන්න',
        'Tracking ID එකෙන් සජීවී යාවත්කාලීන බලන්න',
      ],
      officersTitle: 'ජල නිලධාරීන් සඳහා',
      officersItems: [
        'ප්‍රමුඛතා හදිසි පෝලිම එකම පුවරුවකින් බලන්න',
        'බවුසර් පවරා තත්ත්වයන් යාවත්කාලීන කරන්න',
        'ජනතාවට පෙනෙන පැහැදිලි සටහන් පළ කරන්න',
      ],
      coverageEyebrow: 'දිස්ත්‍රික් ආවරණය',
      coverageTitle: 'සේවා සපයන පුත්තලම ප්‍රදේශ',
      contactEyebrow: 'සම්බන්ධ වන්න',
      contactTitle: 'ඔබේ ප්‍රදේශයට ජල සහාය අවශ්‍යද?',
      hours: 'සඳුදා–සෙනසුරාදා · පෙ.ව. 8.00 – ප.ව. 5.00',
    },
    login: {
      leftTitle: 'පුත්තලම දිස්ත්‍රික්කය සඳහා විශ්වාසදායක ජල සේවා සම්බන්ධීකරණය',
      leftDesc:
        'ඔබේ ඉල්ලීම් ඉතිහාසය බලන්න හෝ බවුසර් බෙදාහැරීම සම්බන්ධීකරණයට නිලධාරී පුවරුවට ඇතුළු වන්න.',
      leftBullets: [
        'පැමිණිලි සහ හදිසි බෙදාහැරීම් සජීවීව බලන්න',
        'පානීය ජල බවුසර් සඳහා සාධාරණ ප්‍රමුඛතා පෝලිම',
        'නිවැසියන් සහ නිලධාරීන් සඳහා වෙනම ද්වාර',
      ],
      signInTitle: 'AquaTrace වෙත ඇතුළු වන්න',
      registerTitle: 'නිවැසි ගිණුමක් සාදන්න',
      signInSubtitle: 'ඉදිරියට යාමට ඔබේ ඊමේල් සහ මුරපදය ඇතුළත් කරන්න.',
      registerSubtitle: 'ඔබේ සියලු ජල ඉල්ලීම් එකම තැනක තබාගැනීමට ලියාපදිංචි වන්න.',
      tabSignIn: 'ඇතුළු වන්න',
      tabRegister: 'ගිණුමක් සාදන්න',
    },
  },

  ta: {
    nav: {
      home: 'முகப்பு',
      report: 'புகார் அளிக்க',
      emergency: 'அவசர நீர்',
      track: 'நிலை அறிய',
      about: 'எங்களைப் பற்றி',
      signIn: 'உள்நுழைக',
      officerPanel: 'அதிகாரி குழு',
      signOut: 'வெளியேறுக',
      menuOpen: 'மெனுவை திறக்கவும்',
      menuClose: 'மெனுவை மூடவும்',
    },
    footer: {
      tagline:
        'புத்தளம் மாவட்ட குடும்பங்கள் மற்றும் நீர் அதிகாரிகளுக்கான சமூக நீர் பிரச்சினை புகார் மற்றும் அவசர நீர் விநியோகத் தளம்.',
      coverage: 'சேவைப் பகுதி · புத்தளம் மாவட்டத்தின் 8 பிரதேச செயலாளர் பிரிவுகள்',
      navigation: 'வழிசெலுத்தல்',
      mainServices: 'முக்கிய சேவைகள்',
      contactInfo: 'தொடர்பு விவரம்',
      reportWaterIssue: 'நீர் பிரச்சினையை புகாரளிக்க',
      requestEmergencyWater: 'அவசர நீர் கோருக',
      liveLookup: 'நேரடி நிலை அறிய',
      addressLine1: 'மாவட்ட நீர் வழங்கல் அலுவலகம்,',
      addressLine2: 'குருநாகல் வீதி, புத்தளம்',
      hours: 'திங்கள்–சனி · காலை 8:00 – மாலை 5:00',
      copyright: 'AquaTrace · புத்தளம் மாவட்ட சமூக நீர் சேவை',
      open247: 'ஆன்லைன் அவசர கோரிக்கைகள் 24/7 திறந்திருக்கும்',
    },
    home: {
      eyebrow: 'புத்தளம் மாவட்டம் · சமூக நீர் தளம்',
      titleFaster: 'விரைவான',
      titleWaterIssue: 'நீர் பிரச்சினை',
      titleReporting: 'புகாரளிப்பு',
      titleFair: 'நியாயமான',
      titleEmergency: 'அவசர நீர்',
      titleAllocation: 'பகிர்வு',
      heroDescBefore:
        'குடியிருப்பாளர்களையும் நீர் அதிகாரிகளையும் இணைக்கும் பொதுச் சேவைத் தளம் — புத்தளம் மாவட்டம் முழுவதும் நம்பகமான ',
      heroDescStrong1: 'புகார் கண்காணிப்பு',
      heroDescAnd: ' மற்றும் ',
      heroDescStrong2: 'முன்னுரிமை அடிப்படையிலான அவசர பௌசர் விநியோகம்',
      heroDescAfter: ' ஆகியவற்றிற்காக உருவாக்கப்பட்டது.',
      ctaReport: 'நீர் பிரச்சினையை புகாரளிக்க',
      ctaEmergency: 'அவசர நீர் கோருக',
      metaDivisions: '8 பிரதேச பிரிவுகள்',
      metaTracking: 'நேரடி கோரிக்கை கண்காணிப்பு',
      metaDispatch: 'முன்னுரிமை பௌசர் சேவை',
      quickTrackPlaceholder: 'Track ID (உதா: CMP-1, EMP-1)',
      quickTrackBtn: 'காண்க',
      statOpenComplaints: 'திறந்த புகார்கள்',
      statPendingEmergencies: 'காத்திருக்கும் அவசர கோரிக்கைகள்',
      statAvailableBowsers: 'தயாரான பௌசர்கள்',
      statDelivered: 'முடிந்த விநியோகங்கள்',
      featuresEyebrow: 'முக்கிய வசதிகள்',
      featuresTitle: 'தெளிவான, நம்பகமான நீர் சேவைக்காக',
      featuresDesc:
        'நீர் விநியோகப் பிரச்சினைகளை தெரிவிக்க, பழுதுபார்ப்பு முன்னேற்றத்தை கண்காணிக்க, அவசர பௌசர்களை நியாயமாகப் பகிர அனைத்தும் ஒரே இடத்தில்.',
      f3Title: 'வெளிப்படையான கோரிக்கை பகிர்வு',
      f3Desc:
        'அதிகாரிகள் முன்னுரிமையை ஒரே மாதிரியாக மதிப்பிட்டு, அடுத்து கிடைக்கும் பௌசரை தெளிவான வரிசையின் மூலம் ஒதுக்குகிறார்கள்.',
      f3Btn: 'அதிகாரி தளம்',
      f1Title: 'சமூக பிரச்சினை புகாரளிப்பு',
      f1Desc:
        'குழாய் கசிவுகள், நீர் தடைகள், குறைந்த அழுத்தம் அல்லது பற்றாக்குறைகளை இட விவரங்களுடன் தெரிவித்து உடனடி Tracking ID பெறுங்கள்.',
      f1Btn: 'புகாரளிக்க',
      f2Title: 'அவசர நீர் கோரிக்கைகள்',
      f2Desc:
        'பாதிக்கப்பட்ட குடும்ப எண்ணிக்கை, தேவையான நீர் அளவு மற்றும் அவசர நிலையுடன் அவசர குடிநீர் பௌசர் கோருங்கள்.',
      f2Btn: 'பௌசர் கோருக',
      f4Title: 'கோரிக்கை நிலை கண்காணிப்பு',
      f4Desc:
        'அதிகாரி குறிப்புகள், பௌசர் தொடர்பு மற்றும் முன்னேற்றத்தை Tracking ID மூலம் எப்போது வேண்டுமானாலும் பாருங்கள்.',
      f4Btn: 'நிலை அறிய',
      howEyebrow: 'செயல்பாட்டு முறை',
      howTitle: 'நான்கு தெளிவான படிகளில் தீர்வு',
      howDesc:
        'புத்தளம் மாவட்டத்தின் அனைத்து குடும்பங்களுக்கும் எளிதாகப் புரியும்படி வடிவமைக்கப்பட்டுள்ளது.',
      steps: [
        {
          title: 'புகார் அல்லது கோரிக்கை',
          desc: 'மொபைல் அல்லது கணினியில் இருந்து நீர் பிரச்சினை புகாரை அல்லது அவசர பௌசர் கோரிக்கையைச் சமர்ப்பிக்கவும்.',
        },
        {
          title: 'Tracking ID பெறுங்கள்',
          desc: 'முன்னேற்றத்தை எப்போது வேண்டுமானாலும் கண்காணிக்க தனிப்பட்ட CMP அல்லது EMP குறியீடு உடனடியாக வழங்கப்படும்.',
        },
        {
          title: 'முன்னுரிமை ஒதுக்கீடு',
          desc: 'தீவிரம், அவசர நிலை மற்றும் காத்திருப்பு நேரம் அடிப்படையில் அதிகாரிகள் கிடைக்கும் பௌசரை ஒதுக்குவார்கள்.',
        },
        {
          title: 'நேரடி நிலை தகவல்கள்',
          desc: 'சமர்ப்பிப்பு முதல் விநியோகம் அல்லது தீர்வு முடிவடையும் வரை ஒவ்வொரு கட்டத்தையும் பின்தொடருங்கள்.',
        },
      ],
      emgBandEyebrow: 'அவசர குடிநீர் சேவை',
      emgBandTitle: 'உங்கள் பகுதிக்கு அவசர நீர் பௌசர் தேவையா?',
      emgBandDesc:
        'வீடுகள், பாடசாலைகள் அல்லது முதியவர்களுக்கு பாதுகாப்பான குடிநீர் முழுவதும் தீர்ந்தபோது முன்னுரிமை வரிசையில் அவசர கோரிக்கை சமர்ப்பிக்கவும். அதிகாரிகள் கிடைக்கும் பௌசரை ஒதுக்கி ஓட்டுநர் விவரங்களை வெளியிடுவார்கள்.',
      emgBowsersReady: 'தயாரான பௌசர்கள்',
      emgWaiting: 'காத்திருக்கும் கோரிக்கைகள்',
      emgCompleted: 'முடிந்த விநியோகங்கள்',
      emgTrackBtn: 'விநியோகத்தைக் கண்காணிக்க',
      impactEyebrow: 'சமூகப் பயன்',
      impactTitle: 'புத்தளம் மாவட்ட குடும்பங்களுக்குத் துணை',
      impactDesc:
        'பல அலுவலகங்களுக்குச் செல்லவோ முறைசாரா அழைப்புகளை நம்பவோ தேவையில்லை. வீட்டில் இருந்தே மொபைலில் புகாரளித்து முன்னேற்றத்தைத் தெளிவாக அறியலாம்.',
      impactBullet1: 'உடனடி Tracking ID உடன் எளிய மொபைல் படிவங்கள்',
      impactBullet2: 'சமர்ப்பிப்பு முதல் முடிவு வரை தெளிவான காலவரிசை',
      impactBullet3: 'அதிகாரி குறிப்புகள் மற்றும் பௌசர் விவரங்கள்',
      impactBtn: 'நேரடியாக கண்காணிக்க',
      mapEyebrow: 'புத்தளம் மாவட்ட ஆவரணம்',
      mapTitle: 'பகுதி வாரியாக செயலில் உள்ள பிரச்சினைகள் & அவசர கோரிக்கைகள்',
      legendRed: 'சிவப்பு: அவசர கோரிக்கை',
      legendAmber: 'ஆம்பர்: திறந்த புகார்கள்',
      legendGreen: 'பச்சை: பிரச்சினை இல்லை',
    },
    report: {
      eyebrow: 'குடியிருப்பாளர் சேவை',
      title: 'சமூக நீர் பிரச்சினையை புகாரளிக்கவும்',
      subtitle:
        'நீர் தடை, குழாய் கசிவு, பற்றாக்குறை அல்லது குறைந்த அழுத்தப் பிரச்சினைகளை நேரடியாக புத்தளம் மாவட்ட நீர் அலுவலகத்திற்குத் தெரிவிக்கவும்.',
      formTitle: 'புகார் விவரங்கள்',
      formSubtitle: 'உடனடி Tracking ID பெற தேவையான விவரங்களைப் பூர்த்தி செய்யவும்.',
      nameLabel: 'முழுப் பெயர்',
      phoneLabel: 'தொலைபேசி எண்',
      villageLabel: 'கிராமம் / பகுதி',
      categoryLabel: 'பிரச்சினை வகை',
      locationLabel: 'வீதி / அருகிலுள்ள அடையாளம்',
      severityLabel: 'தீவிர நிலை',
      descLabel: 'பிரச்சினை விளக்கம்',
      submitBtn: 'புகாரை சமர்ப்பிக்கவும்',
      submittingBtn: 'சமர்ப்பிக்கப்படுகிறது...',
      successTitle: 'புகார் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது',
      successDesc: 'அதிகாரி புதுப்பிப்புகளைப் பார்க்க இந்த Tracking ID-ஐ சேமிக்கவும்:',
      copy: 'நகலெடு',
      copied: 'நகலெடுக்கப்பட்டது',
      trackComplaint: 'இந்த புகாரை காண்க',
      submitAnother: 'மற்றொன்றை சமர்ப்பிக்க',
    },
    emergency: {
      eyebrow: 'அவசர சேவை',
      title: 'அவசர நீர் பௌசர் கோருக',
      subtitle:
        'அவசர குடிநீர் கோரிக்கையைச் சமர்ப்பிக்கவும். அவசர நிலை, நேரம் மற்றும் பாதிக்கப்பட்ட மக்கள் எண்ணிக்கை அடிப்படையில் முன்னுரிமை வழங்கப்படும்.',
      formTitle: 'அவசர விநியோக விவரங்கள்',
      formSubtitle: 'பொருத்தமான பௌசர் அளவை நியாயமாக ஒதுக்க விவரங்களை நிரப்பவும்.',
      urgencyLabel: 'அவசர நிலை',
      nameLabel: 'கோருநர் பெயர்',
      phoneLabel: 'தொலைபேசி எண்',
      villageLabel: 'கிராமம் / பகுதி',
      litersLabel: 'தேவையான நீர் அளவு (லிட்டர்)',
      addressLabel: 'விநியோக இடம் / அடையாளம்',
      peopleLabel: 'பாதிக்கப்பட்ட மக்கள்',
      reasonLabel: 'அவசர கோரிக்கைக்கான காரணம்',
      submitBtn: 'அவசர கோரிக்கையை சமர்ப்பிக்கவும்',
      submittingBtn: 'வரிசையில் சேர்க்கப்படுகிறது...',
      successTitle: 'அவசர கோரிக்கை வரிசையில் சேர்க்கப்பட்டது',
      successDesc: 'உங்கள் கோரிக்கை முன்னுரிமை ஒதுக்கீட்டு வரிசையில் சேர்க்கப்பட்டுள்ளது:',
      trackingId: 'Tracking ID',
      queuePosition: 'வரிசை இடம்',
      trackStatus: 'ஒதுக்கீட்டு நிலையைக் காண்க',
      submitAnother: 'மற்றொன்றை சமர்ப்பிக்க',
      fleetEyebrow: 'நேரடி பௌசர் நிலை',
      fleetTitle: 'தற்போதைய பௌசர் கிடைப்பு',
      fleetDesc:
        'அவசர நிலை மற்றும் முதலில் சமர்ப்பிக்கப்பட்ட நேரம் அடிப்படையில் கோரிக்கைகள் பரிசீலிக்கப்பட்டு அடுத்து கிடைக்கும் பௌசர் ஒதுக்கப்படும்.',
    },
    track: {
      eyebrow: 'நேரடி முன்னேற்றக் கண்காணிப்பு',
      title: 'உங்கள் புகார் அல்லது அவசர கோரிக்கையைக் கண்காணிக்கவும்',
      subtitle:
        'தற்போதைய நிலை, அதிகாரி குறிப்புகள் மற்றும் ஒதுக்கப்பட்ட பௌசர் விவரங்களைப் பார்க்க Tracking ID-ஐ உள்ளிடவும்.',
      placeholder: 'Tracking ID உள்ளிடவும் (உதா: CMP-1, EMP-2, DEL-1)',
      trackBtn: 'இப்போது காண்க',
      notFoundTitle: 'Tracking ID கண்டறியப்படவில்லை',
    },
    about: {
      eyebrow: 'AquaTrace பற்றி',
      title: 'தெளிவான, நியாயமான சமூக நீர் அணுகலுக்காக',
      subtitle:
        'புத்தளம் மாவட்டம் முழுவதும் குடியிருப்பாளர்களையும் நீர் அதிகாரிகளையும் ஒரே வெளிப்படையான தளத்தில் இணைத்து நீர் பிரச்சினைகள் மற்றும் அவசர பௌசர்களை ஒருங்கிணைக்கிறது.',
      purposeEyebrow: 'எமது நோக்கம்',
      purposeTitle: 'AquaTrace உருவாக்கப்பட்ட காரணம்',
      purposeP1:
        'குழாய் கசிவு, வறட்சிப் பற்றாக்குறை அல்லது திடீர் நீர் தடை ஏற்படும் போது குடும்பங்கள் பல அலுவலகங்களுக்குச் செல்லவோ முறைசாரா அழைப்புகளை நம்பவோ தேவையில்லை.',
      purposeP2:
        'AquaTrace புகாரளிப்பு, அவசர பௌசர் கோரிக்கைகள், அதிகாரி பரிசீலனை மற்றும் பொது நிலை கண்காணிப்பை ஒரே எளிய செயல்முறையாக இணைக்கிறது.',
      statDivisions: 'பிரதேச பிரிவுகள்',
      statBowsers: 'தயாரான பௌசர்கள்',
      statCompleted: 'முடிந்த பணிகள்',
      commitmentsEyebrow: 'எமது முக்கிய உறுதிப்பாடுகள்',
      commitmentsTitle: 'நியாயம், தெளிவு மற்றும் வேகம் அடிப்படையில்',
      c1Title: 'சமூகத்திற்கு முன்னுரிமை',
      c1Desc:
        'நகர, கடற்கரை மற்றும் கிராமிய குடும்பங்கள் சில நிமிடங்களில் மொபைலில் இருந்து புகாரளிக்க எளிய படிவங்கள்.',
      c2Title: 'நியாயமான முன்னுரிமை',
      c2Desc:
        'அவசர நிலை, பாதிக்கப்பட்ட மக்கள் மற்றும் நேரம் அடிப்படையில் மிகவும் தேவையான பகுதிகளுக்கு முதலில் நீர் சேரும்.',
      c3Title: 'முழு கண்காணிப்பு',
      c3Desc:
        'ஒவ்வொரு CMP மற்றும் EMP கோரிக்கையும் அதிகாரி குறிப்புகள் மற்றும் பௌசர் ஒதுக்கீட்டுடன் தெளிவாகப் பதிவு செய்யப்படும்.',
      residentsTitle: 'குடியிருப்பாளர்களுக்கு',
      residentsItems: [
        'கசிவுகள், குறைந்த அழுத்தம், தடைகளை ஆன்லைனில் தெரிவிக்கவும்',
        'குடும்பங்கள் அல்லது பாடசாலைகளுக்கு அவசர பௌசர் கோரவும்',
        'Tracking ID மூலம் நேரடி புதுப்பிப்புகளைப் பார்க்கவும்',
      ],
      officersTitle: 'நீர் அதிகாரிகளுக்கு',
      officersItems: [
        'முன்னுரிமை அவசர வரிசையை ஒரே குழுவில் பார்க்கவும்',
        'கிடைக்கும் பௌசர்களை ஒதுக்கி நிலைகளைப் புதுப்பிக்கவும்',
        'மக்களுக்குத் தெரியும் தெளிவான குறிப்புகளை வெளியிடவும்',
      ],
      coverageEyebrow: 'மாவட்ட ஆவரணம்',
      coverageTitle: 'சேவை வழங்கப்படும் புத்தளம் பகுதிகள்',
      contactEyebrow: 'தொடர்பு கொள்ள',
      contactTitle: 'உங்கள் பகுதியில் நீர் உதவி தேவையா?',
      hours: 'திங்கள்–சனி · காலை 8:00 – மாலை 5:00',
    },
    login: {
      leftTitle: 'புத்தளம் மாவட்டத்திற்கு நம்பகமான நீர் சேவை ஒருங்கிணைப்பு',
      leftDesc:
        'உங்கள் கோரிக்கை வரலாற்றைப் பார்க்கவும் அல்லது பௌசர் விநியோகத்தை ஒருங்கிணைக்க அதிகாரி குழுவில் உள்நுழையவும்.',
      leftBullets: [
        'புகார்கள் மற்றும் அவசர விநியோகங்களை நேரடியாக கண்காணிக்கவும்',
        'குடிநீர் பௌசர்களுக்கான நியாயமான முன்னுரிமை வரிசை',
        'குடியிருப்பாளர் மற்றும் அதிகாரி தனிப்பட்ட தளங்கள்',
      ],
      signInTitle: 'AquaTrace இல் உள்நுழைக',
      registerTitle: 'குடியிருப்பாளர் கணக்கை உருவாக்குக',
      signInSubtitle: 'தொடர உங்கள் மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.',
      registerSubtitle: 'அனைத்து நீர் கோரிக்கைகளையும் ஒரே இடத்தில் வைத்திருக்க பதிவு செய்க.',
      tabSignIn: 'உள்நுழைக',
      tabRegister: 'கணக்கு உருவாக்க',
    },
  },
};
