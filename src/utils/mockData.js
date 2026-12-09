export const VALID_EVENT_TYPES = [
  'College Fest',
  'Workshop',
  'Birthday',
  'Conference',
  'Wedding',
  'Other',
];

export function getTodayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatInr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(num));
}

export function formatMinutesToTime(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

export function formatTimeRange(startMinutes, endMinutes) {
  return `${formatMinutesToTime(startMinutes)} – ${formatMinutesToTime(endMinutes)}`;
}

export function validateEventInput(rawInput) {
  const errors = {};
  const input = rawInput || {};

  const eventType = typeof input.eventType === 'string' ? input.eventType.trim() : '';
  const eventDate = typeof input.eventDate === 'string' ? input.eventDate.trim() : '';
  const budgetNum = Number(input.budgetInr);
  const guestsNum = Number(input.guestCount);
  const today = getTodayLocalISO();

  if (!eventType || !VALID_EVENT_TYPES.includes(eventType)) {
    errors.eventType = 'Please select a valid event type.';
  }

  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    errors.eventDate = 'Please choose a valid event date (YYYY-MM-DD).';
  } else if (eventDate < today) {
    errors.eventDate = 'Event date cannot be in the past.';
  }

  if (
    input.budgetInr === '' ||
    input.budgetInr === null ||
    input.budgetInr === undefined ||
    !Number.isFinite(budgetNum) ||
    budgetNum <= 0
  ) {
    errors.budgetInr = 'Please enter a positive budget in INR.';
  } else if (budgetNum < 1000) {
    errors.budgetInr = 'Minimum planning budget is ₹1,000.';
  }

  if (
    input.guestCount === '' ||
    input.guestCount === null ||
    input.guestCount === undefined ||
    !Number.isInteger(guestsNum) ||
    guestsNum < 1
  ) {
    errors.guestCount = 'Number of guests must be a whole number of at least 1.';
  } else if (guestsNum > 100000) {
    errors.guestCount = 'Guest count cannot exceed 1,00,000.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, normalized: null };
  }

  return {
    valid: true,
    errors: {},
    normalized: {
      eventType,
      eventDate,
      budgetInr: Math.round(budgetNum),
      guestCount: guestsNum,
    },
  };
}

export const EVENT_DOMAIN_PROFILES = {
  'College Fest': {
    summaryTone: 'high-energy campus festival with multi-zone crowd flow',
    fixedBaseInr: 45000,
    recommendedMinPerGuestInr: 260,
    hardFloorPerGuestInr: 90,
    defaultStartMinutes: 8 * 60, // 8:00 AM
    budgetCategories: [
      {
        id: 'venue-infra',
        category: 'Stage, Barricading & Campus Infrastructure',
        weight: 0.24,
        flexible: true,
        rationale: 'Main stage trussing, stalls, power generators, and crowd barriers.',
      },
      {
        id: 'production-av',
        category: 'Sound, Lighting & AV Production',
        weight: 0.22,
        flexible: true,
        rationale: 'Line-array audio, stage lighting rig, LED backdrop, and mic setup.',
      },
      {
        id: 'catering-hospitality',
        category: 'Artist Hospitality & Volunteer Refreshments',
        weight: 0.18,
        flexible: false,
        rationale: 'Meals, hydration stations, and green-room hospitality.',
      },
      {
        id: 'program-talent',
        category: 'Artist / Headliner & Competition Prizes',
        weight: 0.16,
        flexible: true,
        rationale: 'Guest performer fee, judges, trophies, and winner cash prizes.',
      },
      {
        id: 'ops-permits',
        category: 'Security, Permits, Medical & Signage',
        weight: 0.12,
        flexible: false,
        rationale: 'Campus security, municipal/sound NOC, first-aid booth, and wayfinding.',
      },
      {
        id: 'contingency',
        category: 'Contingency Reserve',
        weight: 0.08,
        flexible: false,
        rationale: 'Emergency buffer for weather covers, backup power, or overtime.',
      },
    ],
    scheduleTemplates: [
      { title: 'Stage Rigging, Power & Soundcheck', offsetMin: 0, durationMin: 120, category: 'Sound, Lighting & AV Production', owner: 'Production Lead' },
      { title: 'Participant Check-In & Wristband Desk', offsetMin: 120, durationMin: 90, category: 'Security, Permits, Medical & Signage', owner: 'Registration Team' },
      { title: 'Opening Ceremony & Flagship Competitions', offsetMin: 210, durationMin: 180, category: 'Artist / Headliner & Competition Prizes', owner: 'Stage Coordinator' },
      { title: 'Food Court Peak Service & Break', offsetMin: 390, durationMin: 60, category: 'Artist Hospitality & Volunteer Refreshments', owner: 'Hospitality Lead' },
      { title: 'Pro-Show / Cultural Headliner & Awards', offsetMin: 450, durationMin: 150, category: 'Artist / Headliner & Competition Prizes', owner: 'Festival Director' },
      { title: 'Crowd Dispersal & Equipment Strike', offsetMin: 600, durationMin: 60, category: 'Security, Permits, Medical & Signage', owner: 'Operations Lead' },
    ],
    mandatoryTasks: [
      { task: 'Secure campus administration, fire safety, and decibel curfew NOC', category: 'Security, Permits, Medical & Signage', priority: 'critical', dueWindow: '14 days before event' },
      { task: 'Finalize main stage AV rider and backup diesel generator capacity', category: 'Sound, Lighting & AV Production', priority: 'critical', dueWindow: '10 days before event' },
      { task: 'Assign volunteer marshals for entry gates and emergency exits', category: 'Security, Permits, Medical & Signage', priority: 'high', dueWindow: '5 days before event' },
      { task: 'Confirm hydration points and volunteer meal boxes', category: 'Artist Hospitality & Volunteer Refreshments', priority: 'high', dueWindow: '3 days before event' },
      { task: 'Lock stage competition run-of-show and backup indoor rain plan', category: 'Contingency Reserve', priority: 'medium', dueWindow: '2 days before event' },
    ],
    domainRisks: [
      'Sound curfew overrun or municipal noise compliance penalties.',
      'Entry gate bottleneck if badge/wristband scanning is understaffed.',
      'Power trip during peak pro-show lighting load without backup generator.',
    ],
  },

  Workshop: {
    summaryTone: 'focused, interactive learning session with seamless AV and kits',
    fixedBaseInr: 18000,
    recommendedMinPerGuestInr: 450,
    hardFloorPerGuestInr: 150,
    defaultStartMinutes: 9 * 60, // 9:00 AM
    budgetCategories: [
      {
        id: 'venue-infra',
        category: 'Training Venue & Seating Setup',
        weight: 0.28,
        flexible: true,
        rationale: 'Workshop hall rental, clustered tables, power strips, and high-speed Wi-Fi.',
      },
      {
        id: 'catering-hospitality',
        category: 'Tea/Coffee Breaks & Working Lunch',
        weight: 0.25,
        flexible: false,
        rationale: 'Morning tea, lunch boxes/buffet, and continuous hydration.',
      },
      {
        id: 'program-talent',
        category: 'Instructor Honorarium & Participant Kits',
        weight: 0.22,
        flexible: true,
        rationale: 'Mentor fees, printed workbooks, badges, and certificates.',
      },
      {
        id: 'production-av',
        category: 'Projector, Microphones & Recording AV',
        weight: 0.11,
        flexible: true,
        rationale: 'HD display/projector, lapel mics, clicker, and session capture.',
      },
      {
        id: 'ops-permits',
        category: 'Registration Desk & On-Site Support',
        weight: 0.06,
        flexible: false,
        rationale: 'Check-in tablets, directional standees, and support coordinator.',
      },
      {
        id: 'contingency',
        category: 'Contingency Reserve',
        weight: 0.08,
        flexible: false,
        rationale: 'Buffer for last-minute kit reprints, extra meals, or Wi-Fi hotspot backup.',
      },
    ],
    scheduleTemplates: [
      { title: 'Room Setup, Wi-Fi Stress Test & Kit Placement', offsetMin: 0, durationMin: 60, category: 'Projector, Microphones & Recording AV', owner: 'Tech Coordinator' },
      { title: 'Participant Check-In & Morning Tea', offsetMin: 60, durationMin: 30, category: 'Registration Desk & On-Site Support', owner: 'Host Desk' },
      { title: 'Module 1: Core Concepts & Guided Setup', offsetMin: 90, durationMin: 120, category: 'Instructor Honorarium & Participant Kits', owner: 'Lead Facilitator' },
      { title: 'Working Lunch & Peer Networking', offsetMin: 210, durationMin: 60, category: 'Tea/Coffee Breaks & Working Lunch', owner: 'Catering Lead' },
      { title: 'Module 2: Hands-On Lab & Q&A Clinic', offsetMin: 270, durationMin: 120, category: 'Instructor Honorarium & Participant Kits', owner: 'Lead Facilitator' },
      { title: 'Showcase, Certificates & Wrap-Up', offsetMin: 390, durationMin: 45, category: 'Registration Desk & On-Site Support', owner: 'Event Coordinator' },
    ],
    mandatoryTasks: [
      { task: 'Verify Wi-Fi bandwidth and power extension strips at every participant table', category: 'Training Venue & Seating Setup', priority: 'critical', dueWindow: '7 days before event' },
      { task: 'Print participant workbooks, name badges, and completion certificates', category: 'Instructor Honorarium & Participant Kits', priority: 'high', dueWindow: '4 days before event' },
      { task: 'Confirm dietary preferences (veg/vegan/allergies) with caterer', category: 'Tea/Coffee Breaks & Working Lunch', priority: 'high', dueWindow: '3 days before event' },
      { task: 'Run full slide deck, HDMI/USB-C adapter, and mic check with facilitator', category: 'Projector, Microphones & Recording AV', priority: 'critical', dueWindow: '1 day before event' },
      { task: 'Prepare backup 5G router and spare HDMI cables', category: 'Contingency Reserve', priority: 'medium', dueWindow: '1 day before event' },
    ],
    domainRisks: [
      'Wi-Fi congestion when all attendees download lab assets simultaneously.',
      'Missing display adapters or inadequate power outlets for laptops.',
    ],
  },

  Birthday: {
    summaryTone: 'warm, celebratory gathering with high guest delight and smooth pacing',
    fixedBaseInr: 15000,
    recommendedMinPerGuestInr: 550,
    hardFloorPerGuestInr: 200,
    defaultStartMinutes: 17 * 60, // 5:00 PM
    budgetCategories: [
      {
        id: 'catering-hospitality',
        category: 'Food, Mocktails & Custom Cake',
        weight: 0.36,
        flexible: false,
        rationale: 'Welcome starters, main buffet, beverage counter, and centerpiece cake.',
      },
      {
        id: 'venue-infra',
        category: 'Party Venue / Lawn Booking',
        weight: 0.24,
        flexible: true,
        rationale: 'Private hall or rooftop rental with banquet seating and valet/parking.',
      },
      {
        id: 'production-av',
        category: 'Theme Decor, Balloon Arch & Lighting',
        weight: 0.16,
        flexible: true,
        rationale: 'Photo backdrop, table centerpieces, warm fairy lights, and floral accents.',
      },
      {
        id: 'program-talent',
        category: 'DJ / Emcee, Games & Return Favors',
        weight: 0.12,
        flexible: true,
        rationale: 'Music playlist/DJ, interactive party games, photography, and guest favors.',
      },
      {
        id: 'ops-permits',
        category: 'Host Coordination & Cleanup Crew',
        weight: 0.04,
        flexible: false,
        rationale: 'Event runner, gift table security, and post-party teardown.',
      },
      {
        id: 'contingency',
        category: 'Contingency Reserve',
        weight: 0.08,
        flexible: false,
        rationale: 'Buffer for extra walk-in guests, ice, or extended venue hours.',
      },
    ],
    scheduleTemplates: [
      { title: 'Decor Installation, Cake Delivery & Sound Check', offsetMin: 0, durationMin: 90, category: 'Theme Decor, Balloon Arch & Lighting', owner: 'Decor Lead' },
      { title: 'Guest Arrival, Welcome Drinks & Photo Booth', offsetMin: 90, durationMin: 60, category: 'Food, Mocktails & Custom Cake', owner: 'Host Family' },
      { title: 'Interactive Games, Toasts & Entertainment', offsetMin: 150, durationMin: 60, category: 'DJ / Emcee, Games & Return Favors', owner: 'Emcee / DJ' },
      { title: 'Cake Cutting & Milestone Celebration', offsetMin: 210, durationMin: 30, category: 'Food, Mocktails & Custom Cake', owner: 'Host Family' },
      { title: 'Dinner Buffet & Dance Floor', offsetMin: 240, durationMin: 90, category: 'Food, Mocktails & Custom Cake', owner: 'Catering Lead' },
      { title: 'Return Favors & Venue Wrap-Up', offsetMin: 330, durationMin: 30, category: 'Host Coordination & Cleanup Crew', owner: 'Venue Coordinator' },
    ],
    mandatoryTasks: [
      { task: 'Confirm final guest headcount + 10% plate buffer with caterer', category: 'Food, Mocktails & Custom Cake', priority: 'critical', dueWindow: '5 days before event' },
      { task: 'Lock custom cake flavor, inscription, and refrigerated delivery slot', category: 'Food, Mocktails & Custom Cake', priority: 'high', dueWindow: '4 days before event' },
      { task: 'Approve backdrop design and confirm venue noise cutoff time', category: 'Theme Decor, Balloon Arch & Lighting', priority: 'high', dueWindow: '3 days before event' },
      { task: 'Pack return favors, cake knife/candles, and gift storage boxes', category: 'Host Coordination & Cleanup Crew', priority: 'medium', dueWindow: '1 day before event' },
      { task: 'Confirm backup indoor space or tenting if outdoor lawn is used', category: 'Contingency Reserve', priority: 'medium', dueWindow: '2 days before event' },
    ],
    domainRisks: [
      'Food shortage if unconfirmed plus-ones arrive without buffer plates.',
      'Cake melting or late arrival without refrigerated transport.',
    ],
  },

  Conference: {
    summaryTone: 'executive-grade summit with tight keynote timing and sponsor polish',
    fixedBaseInr: 75000,
    recommendedMinPerGuestInr: 900,
    hardFloorPerGuestInr: 320,
    defaultStartMinutes: 8 * 60 + 30, // 8:30 AM
    budgetCategories: [
      {
        id: 'venue-infra',
        category: 'Convention Hall & Breakout Rooms',
        weight: 0.27,
        flexible: true,
        rationale: 'Main auditorium, foyer expo booths, and VIP green room.',
      },
      {
        id: 'catering-hospitality',
        category: 'Delegate Breakfast, Lunch & Networking Hi-Tea',
        weight: 0.25,
        flexible: false,
        rationale: 'Full-day culinary service for delegates, speakers, and crew.',
      },
      {
        id: 'production-av',
        category: 'Stage LED Wall, Live Streaming & Audio',
        weight: 0.20,
        flexible: true,
        rationale: 'Multi-camera capture, confidence monitors, wireless mics, and stage lighting.',
      },
      {
        id: 'program-talent',
        category: 'Speaker Travel, Kits & Delegate Badges',
        weight: 0.13,
        flexible: true,
        rationale: 'Speaker hospitality, lanyards, welcome kits, and stage branding.',
      },
      {
        id: 'ops-permits',
        category: 'Check-In Desk, Security & Floor Marshals',
        weight: 0.07,
        flexible: false,
        rationale: 'QR badge printing, ushers, AV stagehands, and medical standby.',
      },
      {
        id: 'contingency',
        category: 'Contingency Reserve',
        weight: 0.08,
        flexible: false,
        rationale: 'Emergency AV spares, speaker delay buffer, and overflow seating.',
      },
    ],
    scheduleTemplates: [
      { title: 'AV Calibration, Speaker Deck Ingestion & Registration Setup', offsetMin: 0, durationMin: 60, category: 'Stage LED Wall, Live Streaming & Audio', owner: 'AV Director' },
      { title: 'Delegate QR Check-In & Morning Networking Coffee', offsetMin: 60, durationMin: 60, category: 'Check-In Desk, Security & Floor Marshals', owner: 'Registration Lead' },
      { title: 'Opening Keynote & Industry Panel I', offsetMin: 120, durationMin: 120, category: 'Speaker Travel, Kits & Delegate Badges', owner: 'Program Chair' },
      { title: 'Executive Lunch & Expo Booth Visits', offsetMin: 240, durationMin: 75, category: 'Delegate Breakfast, Lunch & Networking Hi-Tea', owner: 'Hospitality Lead' },
      { title: 'Afternoon Breakout Tracks & Fireside Chat', offsetMin: 315, durationMin: 135, category: 'Speaker Travel, Kits & Delegate Badges', owner: 'Track Leads' },
      { title: 'Closing Remarks, Hi-Tea & Teardown', offsetMin: 450, durationMin: 60, category: 'Check-In Desk, Security & Floor Marshals', owner: 'Operations Director' },
    ],
    mandatoryTasks: [
      { task: 'Collect and test all keynote slide decks in 16:9 widescreen format', category: 'Stage LED Wall, Live Streaming & Audio', priority: 'critical', dueWindow: '3 days before event' },
      { task: 'Set up multi-lane QR check-in counters to avoid morning queue pileup', category: 'Check-In Desk, Security & Floor Marshals', priority: 'critical', dueWindow: '5 days before event' },
      { task: 'Confirm speaker airport transfers, hotel check-in, and mic preferences', category: 'Speaker Travel, Kits & Delegate Badges', priority: 'high', dueWindow: '7 days before event' },
      { task: 'Finalize dietary-tagged lunch stations and VIP green-room catering', category: 'Delegate Breakfast, Lunch & Networking Hi-Tea', priority: 'high', dueWindow: '4 days before event' },
      { task: 'Arrange redundant internet line for live stream & demo stages', category: 'Contingency Reserve', priority: 'high', dueWindow: '7 days before event' },
    ],
    domainRisks: [
      'Keynote schedule cascading delays if panel moderators lack strict timekeepers.',
      'Morning registration queue exceeding 20 minutes without split QR lanes.',
    ],
  },

  Wedding: {
    summaryTone: 'high-touch celebratory production balancing rituals, hospitality, and decor',
    fixedBaseInr: 120000,
    recommendedMinPerGuestInr: 1800,
    hardFloorPerGuestInr: 650,
    defaultStartMinutes: 10 * 60, // 10:00 AM
    budgetCategories: [
      {
        id: 'catering-hospitality',
        category: 'Banquet Catering, Live Counters & Sweets',
        weight: 0.34,
        flexible: false,
        rationale: 'Multi-cuisine spread, chaat/live counters, beverages, and service staff.',
      },
      {
        id: 'venue-infra',
        category: 'Venue Rental, Mandap & Guest Rooms',
        weight: 0.25,
        flexible: true,
        rationale: 'Lawn/banquet booking, bridal suite, valet, and power backup.',
      },
      {
        id: 'production-av',
        category: 'Floral Decor, Lighting & Photography/Video',
        weight: 0.20,
        flexible: true,
        rationale: 'Mandap florals, ambient lighting, candid photography, and cinema team.',
      },
      {
        id: 'program-talent',
        category: 'Entertainment, Dhol/Band & Makeup/Styling',
        weight: 0.08,
        flexible: true,
        rationale: 'Procession band/DJ, sound system, and ceremonial artists.',
      },
      {
        id: 'ops-permits',
        category: 'Wedding Hospitality Desk, Logistics & Favors',
        weight: 0.05,
        flexible: false,
        rationale: 'Guest welcome hampers, transport shuttles, and floor coordinators.',
      },
      {
        id: 'contingency',
        category: 'Contingency Reserve',
        weight: 0.08,
        flexible: false,
        rationale: 'Buffer for extra guest plates, rain waterproof pandal, or overtime.',
      },
    ],
    scheduleTemplates: [
      { title: 'Floral Mandap Setup, Lighting & Kitchen Prep', offsetMin: 0, durationMin: 120, category: 'Floral Decor, Lighting & Photography/Video', owner: 'Decor & Venue Lead' },
      { title: 'Guest Welcome, Tilak & Refreshment Counter', offsetMin: 120, durationMin: 90, category: 'Wedding Hospitality Desk, Logistics & Favors', owner: 'Hospitality Team' },
      { title: 'Procession / Baraat & Couple Entry', offsetMin: 210, durationMin: 90, category: 'Entertainment, Dhol/Band & Makeup/Styling', owner: 'Wedding Planner' },
      { title: 'Main Ceremony / Rituals & Portrait Session', offsetMin: 300, durationMin: 120, category: 'Floral Decor, Lighting & Photography/Video', owner: 'Ritual Coordinator' },
      { title: 'Grand Wedding Feast & Family Reception', offsetMin: 420, durationMin: 150, category: 'Banquet Catering, Live Counters & Sweets', owner: 'Catering Director' },
      { title: 'Send-Off, Gift Reconciliation & Vendor Settlement', offsetMin: 570, durationMin: 60, category: 'Wedding Hospitality Desk, Logistics & Favors', owner: 'Lead Planner' },
    ],
    mandatoryTasks: [
      { task: 'Lock guaranteed minimum & overflow plate pricing with caterer', category: 'Banquet Catering, Live Counters & Sweets', priority: 'critical', dueWindow: '15 days before event' },
      { task: 'Confirm generator backup and waterproof German hanger/tent option', category: 'Venue Rental, Mandap & Guest Rooms', priority: 'critical', dueWindow: '10 days before event' },
      { task: 'Finalize family photo shot-list and ceremony cue sheet with photo team', category: 'Floral Decor, Lighting & Photography/Video', priority: 'high', dueWindow: '5 days before event' },
      { task: 'Assign dedicated family coordinator for ceremonial items and gift custody', category: 'Wedding Hospitality Desk, Logistics & Favors', priority: 'high', dueWindow: '3 days before event' },
      { task: 'Verify loud-music cutoff rules for outdoor procession/DJ', category: 'Entertainment, Dhol/Band & Makeup/Styling', priority: 'medium', dueWindow: '7 days before event' },
    ],
    domainRisks: [
      'Ceremony delays pushing dinner service past optimal food quality window.',
      'Unaccounted vendor overtime or extra-plate charges inflating final bill.',
    ],
  },

  Other: {
    summaryTone: 'structured, adaptable event plan tailored to guest count and budget',
    fixedBaseInr: 20000,
    recommendedMinPerGuestInr: 400,
    hardFloorPerGuestInr: 120,
    defaultStartMinutes: 10 * 60, // 10:00 AM
    budgetCategories: [
      {
        id: 'venue-infra',
        category: 'Venue & Seating Infrastructure',
        weight: 0.27,
        flexible: true,
        rationale: 'Event space booking, seating layout, utilities, and accessibility.',
      },
      {
        id: 'catering-hospitality',
        category: 'Catering & Guest Refreshments',
        weight: 0.28,
        flexible: false,
        rationale: 'Food, beverages, service ware, and hydration.',
      },
      {
        id: 'production-av',
        category: 'AV, Decor & Ambience',
        weight: 0.18,
        flexible: true,
        rationale: 'Sound system, lighting, signage, and thematic styling.',
      },
      {
        id: 'program-talent',
        category: 'Program Activities & Guest Materials',
        weight: 0.12,
        flexible: true,
        rationale: 'Host/facilitator support, materials, and engagement supplies.',
      },
      {
        id: 'ops-permits',
        category: 'Operations, Safety & Coordination',
        weight: 0.07,
        flexible: false,
        rationale: 'Check-in desk, security/safety checks, and cleanup crew.',
      },
      {
        id: 'contingency',
        category: 'Contingency Reserve',
        weight: 0.08,
        flexible: false,
        rationale: 'Reserved buffer for unexpected vendor or attendance changes.',
      },
    ],
    scheduleTemplates: [
      { title: 'Venue Prep, AV Test & Signage Setup', offsetMin: 0, durationMin: 75, category: 'AV, Decor & Ambience', owner: 'Ops Lead' },
      { title: 'Guest Arrival & Welcome Check-In', offsetMin: 75, durationMin: 45, category: 'Operations, Safety & Coordination', owner: 'Welcome Team' },
      { title: 'Core Program Session I', offsetMin: 120, durationMin: 120, category: 'Program Activities & Guest Materials', owner: 'Program Lead' },
      { title: 'Refreshments & Networking Break', offsetMin: 240, durationMin: 60, category: 'Catering & Guest Refreshments', owner: 'Catering Lead' },
      { title: 'Core Program Session II & Closing', offsetMin: 300, durationMin: 105, category: 'Program Activities & Guest Materials', owner: 'Program Lead' },
      { title: 'Guest Departure & Venue Handover', offsetMin: 405, durationMin: 45, category: 'Operations, Safety & Coordination', owner: 'Ops Lead' },
    ],
    mandatoryTasks: [
      { task: 'Confirm venue capacity, emergency exits, and utility backup', category: 'Venue & Seating Infrastructure', priority: 'critical', dueWindow: '7 days before event' },
      { task: 'Finalize catering headcount and serving timeline', category: 'Catering & Guest Refreshments', priority: 'high', dueWindow: '4 days before event' },
      { task: 'Test audio/mic setup and confirm check-in flow', category: 'AV, Decor & Ambience', priority: 'high', dueWindow: '1 day before event' },
      { task: 'Lock contingency buffer and on-site emergency contacts', category: 'Contingency Reserve', priority: 'medium', dueWindow: '2 days before event' },
    ],
    domainRisks: [
      'Attendance variance exceeding reserved seating or catering quantities.',
      'Delayed setup if vendor access timings are not pre-approved.',
    ],
  },
};
