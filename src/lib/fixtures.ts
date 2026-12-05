const serviceDay = (hour: number, minute = 0) =>
  new Date(Date.UTC(2026, 11, 5, hour - 5, minute - 30));

export const customers = [
  {
    customerCode: "CUS-2401",
    name: "Morgan Reed",
    phone: "(480) 555-0101",
    email: "morgan.reed@example.test",
    segment: "Residential",
    properties: [{ label: "Primary home", street: "1280 Cedar Way", city: "Mesa", state: "AZ", postalCode: "85201", kind: "Residential", isPrimary: true }],
    balance: 0,
    lifetimeValue: 8420,
    notes: "Prefers morning appointments. Fictional demo record.",
  },
  {
    customerCode: "CUS-2402",
    name: "Northstar Coffee Co.",
    phone: "(480) 555-0102",
    email: "facilities@northstar.example.test",
    segment: "Commercial",
    properties: [{ label: "Riverview cafe", street: "42 Market Square", city: "Tempe", state: "AZ", postalCode: "85281", kind: "Commercial", isPrimary: true }],
    balance: 1240,
    lifetimeValue: 26600,
    notes: "Equipment room access coordinated with manager. Fictional demo record.",
  },
  {
    customerCode: "CUS-2403",
    name: "Jordan Ellis",
    phone: "(480) 555-0103",
    email: "jordan.ellis@example.test",
    segment: "Residential",
    properties: [{ label: "Home", street: "906 Juniper Ridge", city: "Chandler", state: "AZ", postalCode: "85224", kind: "Residential", isPrimary: true }],
    balance: 385,
    lifetimeValue: 6120,
    notes: "Unit is in the west-side utility closet. Fictional demo record.",
  },
  {
    customerCode: "CUS-2404",
    name: "Willow Park Offices",
    phone: "(480) 555-0104",
    email: "ops@willowpark.example.test",
    segment: "Commercial",
    properties: [{ label: "Building A", street: "77 Willow Park Drive", city: "Gilbert", state: "AZ", postalCode: "85233", kind: "Commercial", isPrimary: true }],
    balance: 0,
    lifetimeValue: 34850,
    notes: "Quarterly service agreement on file. Fictional demo record.",
  },
  {
    customerCode: "CUS-2405",
    name: "Casey Park",
    phone: "(480) 555-0105",
    email: "casey.park@example.test",
    segment: "Residential",
    properties: [{ label: "Primary home", street: "2150 Saguaro Lane", city: "Phoenix", state: "AZ", postalCode: "85018", kind: "Residential", isPrimary: true }],
    balance: 0,
    lifetimeValue: 4975,
    notes: "Indoor pet; please call from the driveway. Fictional demo record.",
  },
  {
    customerCode: "CUS-2406",
    name: "Copperline Market",
    phone: "(480) 555-0106",
    email: "service@copperline.example.test",
    segment: "Commercial",
    properties: [{ label: "Store 01", street: "3100 Copper Avenue", city: "Scottsdale", state: "AZ", postalCode: "85251", kind: "Commercial", isPrimary: true }],
    balance: 0,
    lifetimeValue: 19300,
    notes: "After-hours work requires store lead approval. Fictional demo record.",
  },
  {
    customerCode: "CUS-2407",
    name: "Taylor Brooks",
    phone: "(480) 555-0107",
    email: "taylor.brooks@example.test",
    segment: "Residential",
    properties: [{ label: "Residence", street: "501 Palo Verde Court", city: "Mesa", state: "AZ", postalCode: "85203", kind: "Residential", isPrimary: true }],
    balance: 0,
    lifetimeValue: 7280,
    notes: "New system installed last season. Fictional demo record.",
  },
  {
    customerCode: "CUS-2408",
    name: "Brightpath Learning",
    phone: "(480) 555-0108",
    email: "office@brightpath.example.test",
    segment: "Commercial",
    properties: [{ label: "Learning center", street: "18 Cactus Bloom Road", city: "Tempe", state: "AZ", postalCode: "85282", kind: "Commercial", isPrimary: true }],
    balance: 760,
    lifetimeValue: 14800,
    notes: "Contactless arrival requested during class hours. Fictional demo record.",
  },
];

export const technicians = [
  { technicianCode: "TECH-101", name: "Avery Quinn", initials: "AQ", role: "Senior HVAC technician", team: "East Valley", status: "On job", color: "#5b8def", skills: ["Heat pumps", "Diagnostics"], phone: "(602) 555-0111", utilization: 82 },
  { technicianCode: "TECH-102", name: "Riley Chen", initials: "RC", role: "HVAC technician", team: "East Valley", status: "Available", color: "#8b72cf", skills: ["Cooling", "Maintenance"], phone: "(602) 555-0112", utilization: 68 },
  { technicianCode: "TECH-103", name: "Sam Rivera", initials: "SR", role: "Plumbing technician", team: "Central", status: "On job", color: "#36a58a", skills: ["Plumbing", "Water heaters"], phone: "(602) 555-0113", utilization: 76 },
  { technicianCode: "TECH-104", name: "Jamie Patel", initials: "JP", role: "HVAC technician", team: "Central", status: "Available", color: "#e89a45", skills: ["Airflow", "Controls"], phone: "(602) 555-0114", utilization: 61 },
  { technicianCode: "TECH-105", name: "Drew Morgan", initials: "DM", role: "Electrical technician", team: "North Scottsdale", status: "Off duty", color: "#dc7380", skills: ["Electrical", "Safety"], phone: "(602) 555-0115", utilization: 54 },
  { technicianCode: "TECH-106", name: "Alex Monroe", initials: "AM", role: "Service technician", team: "East Valley", status: "Available", color: "#4b9fc2", skills: ["Diagnostics", "Install"], phone: "(602) 555-0116", utilization: 73 },
];

export const jobs = [
  { jobNumber: "ST-10482", customerCode: "CUS-2401", customerName: "Morgan Reed", propertyLabel: "Primary home", address: "1280 Cedar Way, Mesa", serviceType: "HVAC repair", summary: "Heat pump making a rattling noise", status: "dispatched", priority: "High", technicianCode: "TECH-101", technicianName: "Avery Quinn", technicianInitials: "AQ", technicianColor: "#5b8def", scheduledAt: serviceDay(8), durationMinutes: 90, window: "8:00 AM – 10:00 AM", amount: 285, source: "Service call", note: "Check outdoor fan assembly." },
  { jobNumber: "ST-10483", customerCode: "CUS-2402", customerName: "Northstar Coffee Co.", propertyLabel: "Riverview cafe", address: "42 Market Square, Tempe", serviceType: "Preventive maintenance", summary: "Quarterly rooftop unit inspection", status: "scheduled", priority: "Normal", technicianCode: "TECH-102", technicianName: "Riley Chen", technicianInitials: "RC", technicianColor: "#8b72cf", scheduledAt: serviceDay(8, 45), durationMinutes: 120, window: "8:30 AM – 11:00 AM", amount: 520, source: "Service agreement", note: "Roof access via rear stairwell." },
  { jobNumber: "ST-10484", customerCode: "CUS-2403", customerName: "Jordan Ellis", propertyLabel: "Home", address: "906 Juniper Ridge, Chandler", serviceType: "Water heater", summary: "Annual flush and safety check", status: "in-progress", priority: "Normal", technicianCode: "TECH-103", technicianName: "Sam Rivera", technicianInitials: "SR", technicianColor: "#36a58a", scheduledAt: serviceDay(9), durationMinutes: 75, window: "9:00 AM – 11:00 AM", amount: 198, source: "Maintenance plan", note: "Customer approved standard maintenance." },
  { jobNumber: "ST-10485", customerCode: "CUS-2404", customerName: "Willow Park Offices", propertyLabel: "Building A", address: "77 Willow Park Drive, Gilbert", serviceType: "HVAC repair", summary: "Suite 204 thermostat not responding", status: "scheduled", priority: "High", technicianCode: "TECH-104", technicianName: "Jamie Patel", technicianInitials: "JP", technicianColor: "#e89a45", scheduledAt: serviceDay(9, 30), durationMinutes: 90, window: "9:30 AM – 12:00 PM", amount: 340, source: "Service call", note: "Coordinate with front desk." },
  { jobNumber: "ST-10486", customerCode: "CUS-2405", customerName: "Casey Park", propertyLabel: "Primary home", address: "2150 Saguaro Lane, Phoenix", serviceType: "Cooling", summary: "Low airflow in upstairs bedrooms", status: "scheduled", priority: "Normal", technicianCode: "TECH-106", technicianName: "Alex Monroe", technicianInitials: "AM", technicianColor: "#4b9fc2", scheduledAt: serviceDay(10), durationMinutes: 90, window: "10:00 AM – 12:00 PM", amount: 245, source: "Service call", note: "Inspect filter and return duct." },
  { jobNumber: "ST-10487", customerCode: "CUS-2406", customerName: "Copperline Market", propertyLabel: "Store 01", address: "3100 Copper Avenue, Scottsdale", serviceType: "Refrigeration", summary: "Walk-in cooler temperature variance", status: "dispatched", priority: "Urgent", technicianCode: "TECH-101", technicianName: "Avery Quinn", technicianInitials: "AQ", technicianColor: "#5b8def", scheduledAt: serviceDay(11), durationMinutes: 120, window: "11:00 AM – 1:00 PM", amount: 675, source: "Service call", note: "Store lead has approved access." },
  { jobNumber: "ST-10488", customerCode: "CUS-2407", customerName: "Taylor Brooks", propertyLabel: "Residence", address: "501 Palo Verde Court, Mesa", serviceType: "Seasonal tune-up", summary: "Heating system seasonal tune-up", status: "completed", priority: "Low", technicianCode: "TECH-102", technicianName: "Riley Chen", technicianInitials: "RC", technicianColor: "#8b72cf", scheduledAt: serviceDay(7), durationMinutes: 60, window: "7:00 AM – 8:00 AM", amount: 149, source: "Service agreement", note: "System operating within normal range." },
  { jobNumber: "ST-10489", customerCode: "CUS-2408", customerName: "Brightpath Learning", propertyLabel: "Learning center", address: "18 Cactus Bloom Road, Tempe", serviceType: "Electrical", summary: "Inspect intermittent classroom circuit", status: "on-hold", priority: "High", technicianCode: "TECH-103", technicianName: "Sam Rivera", technicianInitials: "SR", technicianColor: "#36a58a", scheduledAt: serviceDay(13), durationMinutes: 90, window: "1:00 PM – 3:00 PM", amount: 310, source: "Service call", note: "Waiting for site contact to confirm room access." },
  { jobNumber: "ST-10490", customerCode: "CUS-2401", customerName: "Morgan Reed", propertyLabel: "Primary home", address: "1280 Cedar Way, Mesa", serviceType: "Maintenance", summary: "Annual cooling system inspection", status: "completed", priority: "Low", technicianCode: "TECH-104", technicianName: "Jamie Patel", technicianInitials: "JP", technicianColor: "#e89a45", scheduledAt: serviceDay(7, 30), durationMinutes: 60, window: "7:30 AM – 8:30 AM", amount: 169, source: "Service agreement", note: "Filter replaced with customer-provided part." },
  { jobNumber: "ST-10491", customerCode: "CUS-2402", customerName: "Northstar Coffee Co.", propertyLabel: "Riverview cafe", address: "42 Market Square, Tempe", serviceType: "Plumbing", summary: "Service sink drain running slowly", status: "scheduled", priority: "Normal", technicianCode: "TECH-103", technicianName: "Sam Rivera", technicianInitials: "SR", technicianColor: "#36a58a", scheduledAt: serviceDay(14), durationMinutes: 60, window: "2:00 PM – 3:30 PM", amount: 185, source: "Service call", note: "Back-of-house access." },
  { jobNumber: "ST-10492", customerCode: "CUS-2405", customerName: "Casey Park", propertyLabel: "Primary home", address: "2150 Saguaro Lane, Phoenix", serviceType: "HVAC installation", summary: "Review replacement system options", status: "scheduled", priority: "Normal", technicianCode: "TECH-106", technicianName: "Alex Monroe", technicianInitials: "AM", technicianColor: "#4b9fc2", scheduledAt: serviceDay(15), durationMinutes: 75, window: "3:00 PM – 4:30 PM", amount: 0, source: "Estimate follow-up", note: "Bring two efficiency options." },
  { jobNumber: "ST-10493", customerCode: "CUS-2404", customerName: "Willow Park Offices", propertyLabel: "Building A", address: "77 Willow Park Drive, Gilbert", serviceType: "Inspection", summary: "Inspect condensate line after service", status: "cancelled", priority: "Low", technicianCode: "TECH-104", technicianName: "Jamie Patel", technicianInitials: "JP", technicianColor: "#e89a45", scheduledAt: serviceDay(16), durationMinutes: 45, window: "4:00 PM – 5:00 PM", amount: 0, source: "Follow-up", note: "Rescheduled by customer." },
];

export const estimates = [
  { estimateNumber: "EST-2081", customerCode: "CUS-2405", customerName: "Casey Park", title: "High-efficiency heat pump replacement", status: "Sent", amount: 12680, validUntil: new Date("2026-12-19T23:59:00Z"), jobNumber: "ST-10492", lineItems: [{ description: "Heat pump system", quantity: 1, unitPrice: 9850 }, { description: "Installation labor", quantity: 1, unitPrice: 1980 }, { description: "Permits and commissioning", quantity: 1, unitPrice: 850 }], note: "Two efficiency tiers were reviewed in person." },
  { estimateNumber: "EST-2082", customerCode: "CUS-2404", customerName: "Willow Park Offices", title: "Suite 204 thermostat and controls", status: "Approved", amount: 1240, validUntil: new Date("2026-12-15T23:59:00Z"), jobNumber: "ST-10485", lineItems: [{ description: "Commercial thermostat", quantity: 1, unitPrice: 490 }, { description: "Controls diagnostic and setup", quantity: 1, unitPrice: 750 }], note: "Approval recorded for local demo only." },
  { estimateNumber: "EST-2083", customerCode: "CUS-2402", customerName: "Northstar Coffee Co.", title: "Rooftop unit fan motor", status: "Draft", amount: 2185, validUntil: new Date("2026-12-22T23:59:00Z"), jobNumber: "ST-10483", lineItems: [{ description: "ECM fan motor", quantity: 1, unitPrice: 1425 }, { description: "Labor and verification", quantity: 1, unitPrice: 760 }], note: "Pending internal review." },
  { estimateNumber: "EST-2084", customerCode: "CUS-2403", customerName: "Jordan Ellis", title: "Tankless water heater upgrade", status: "Sent", amount: 6840, validUntil: new Date("2026-12-12T23:59:00Z"), jobNumber: "", lineItems: [{ description: "Tankless water heater", quantity: 1, unitPrice: 4980 }, { description: "Installation and venting", quantity: 1, unitPrice: 1860 }], note: "Illustrative estimate; no payment workflow." },
];

export const invoices = [
  { invoiceNumber: "INV-6194", jobNumber: "ST-10488", customerCode: "CUS-2407", customerName: "Taylor Brooks", amount: 149, status: "Paid", issuedAt: serviceDay(7), dueAt: serviceDay(7), paymentMethod: "Recorded offline", metadata: { source: "Demo job", taxRegion: "AZ", reference: "PAY-DEMO-001" } },
  { invoiceNumber: "INV-6193", jobNumber: "ST-10490", customerCode: "CUS-2401", customerName: "Morgan Reed", amount: 169, status: "Open", issuedAt: serviceDay(8), dueAt: new Date("2026-12-19T23:59:00Z"), paymentMethod: "Not recorded", metadata: { source: "Service agreement", taxRegion: "AZ", reference: "LOCAL-DEMO" } },
  { invoiceNumber: "INV-6192", jobNumber: "ST-10484", customerCode: "CUS-2403", customerName: "Jordan Ellis", amount: 385, status: "Overdue", issuedAt: new Date("2026-11-03T10:00:00Z"), dueAt: new Date("2026-11-17T23:59:00Z"), paymentMethod: "Not recorded", metadata: { source: "Prior demo visit", taxRegion: "AZ", reference: "LOCAL-DEMO" } },
  { invoiceNumber: "INV-6191", jobNumber: "ST-10482", customerCode: "CUS-2401", customerName: "Morgan Reed", amount: 285, status: "Open", issuedAt: serviceDay(9), dueAt: new Date("2026-12-20T23:59:00Z"), paymentMethod: "Not recorded", metadata: { source: "Service call", taxRegion: "AZ", reference: "LOCAL-DEMO" } },
];

export const agreements = [
  { agreementNumber: "AGR-3101", customerCode: "CUS-2401", customerName: "Morgan Reed", propertyLabel: "Primary home", plan: "Comfort Club", status: "Active", startDate: new Date("2026-03-01T12:00:00Z"), renewalDate: new Date("2027-03-01T12:00:00Z"), annualValue: 289, visitsPerYear: 2, visitsCompleted: 1, benefits: ["Priority scheduling", "Two seasonal tune-ups", "Repair discount"] },
  { agreementNumber: "AGR-3102", customerCode: "CUS-2402", customerName: "Northstar Coffee Co.", propertyLabel: "Riverview cafe", plan: "Commercial Care", status: "Active", startDate: new Date("2026-01-15T12:00:00Z"), renewalDate: new Date("2027-01-15T12:00:00Z"), annualValue: 1840, visitsPerYear: 4, visitsCompleted: 3, benefits: ["Quarterly inspections", "Priority dispatch", "After-hours rate"] },
  { agreementNumber: "AGR-3103", customerCode: "CUS-2404", customerName: "Willow Park Offices", propertyLabel: "Building A", plan: "Commercial Care", status: "Renewal due", startDate: new Date("2025-12-10T12:00:00Z"), renewalDate: new Date("2026-12-10T12:00:00Z"), annualValue: 2360, visitsPerYear: 4, visitsCompleted: 4, benefits: ["Quarterly inspections", "System performance report", "Priority scheduling"] },
  { agreementNumber: "AGR-3104", customerCode: "CUS-2407", customerName: "Taylor Brooks", propertyLabel: "Residence", plan: "Essential Maintenance", status: "Active", startDate: new Date("2026-06-01T12:00:00Z"), renewalDate: new Date("2027-06-01T12:00:00Z"), annualValue: 199, visitsPerYear: 1, visitsCompleted: 0, benefits: ["Annual tune-up", "Member pricing"] },
  { agreementNumber: "AGR-3105", customerCode: "CUS-2408", customerName: "Brightpath Learning", propertyLabel: "Learning center", plan: "Priority Care", status: "Expired", startDate: new Date("2025-10-01T12:00:00Z"), renewalDate: new Date("2026-10-01T12:00:00Z"), annualValue: 1280, visitsPerYear: 4, visitsCompleted: 3, benefits: ["Quarterly inspections", "Discounted diagnostics"] },
];

export const inventory = [
  { sku: "HVAC-FLT-1625", name: "Pleated air filter 16×25", category: "Filters", onHand: 24, allocated: 8, reorderPoint: 12, unitCost: 9.5, location: "Van stock / East", supplier: "Desert Supply Demo" },
  { sku: "HVAC-CAP-45", name: "Dual run capacitor 45/5 µF", category: "Electrical", onHand: 7, allocated: 2, reorderPoint: 8, unitCost: 31, location: "Warehouse A", supplier: "Desert Supply Demo" },
  { sku: "HVAC-STAT-01", name: "Wi-Fi thermostat, 2H/2C", category: "Controls", onHand: 12, allocated: 3, reorderPoint: 5, unitCost: 118, location: "Warehouse A", supplier: "Valley Parts Demo" },
  { sku: "PLB-VAL-34", name: "3/4 in. ball valve", category: "Plumbing", onHand: 5, allocated: 1, reorderPoint: 6, unitCost: 18.75, location: "Van stock / Central", supplier: "Valley Parts Demo" },
  { sku: "HVAC-MTR-ECM", name: "ECM condenser fan motor", category: "Motors", onHand: 3, allocated: 1, reorderPoint: 4, unitCost: 265, location: "Warehouse A", supplier: "Desert Supply Demo" },
  { sku: "HVAC-REF-R410", name: "Refrigerant cylinder (demo unit)", category: "Refrigerant", onHand: 9, allocated: 2, reorderPoint: 3, unitCost: 214, location: "Caged storage", supplier: "Valley Parts Demo" },
  { sku: "PLB-ANO-40", name: "Anode rod, 40 gallon", category: "Water heating", onHand: 11, allocated: 2, reorderPoint: 5, unitCost: 42, location: "Warehouse B", supplier: "Desert Supply Demo" },
  { sku: "ELE-BRK-20", name: "20A single-pole breaker", category: "Electrical", onHand: 18, allocated: 4, reorderPoint: 8, unitCost: 14.25, location: "Van stock / Central", supplier: "Valley Parts Demo" },
  { sku: "HVAC-CNT-24", name: "24V contactor, 2-pole", category: "Electrical", onHand: 6, allocated: 2, reorderPoint: 7, unitCost: 28, location: "Warehouse A", supplier: "Desert Supply Demo" },
  { sku: "SAF-GLV-M", name: "Work gloves, medium", category: "Safety", onHand: 32, allocated: 4, reorderPoint: 10, unitCost: 7.25, location: "Warehouse B", supplier: "Valley Parts Demo" },
];

export const activities = [
  { eventKey: "seed-activity-01", kind: "job", title: "Technician dispatched", detail: "Avery Quinn is heading to Morgan Reed · heat pump repair.", actor: "Dispatch", relatedNumber: "ST-10482", occurredAt: serviceDay(8, 2) },
  { eventKey: "seed-activity-02", kind: "invoice", title: "Invoice recorded", detail: "INV-6194 for $149.00 was marked paid in demo data.", actor: "System", relatedNumber: "INV-6194", occurredAt: serviceDay(7, 50) },
  { eventKey: "seed-activity-03", kind: "job", title: "Job completed", detail: "Riley Chen completed Taylor Brooks’ seasonal tune-up.", actor: "Riley Chen", relatedNumber: "ST-10488", occurredAt: serviceDay(7, 45) },
  { eventKey: "seed-activity-04", kind: "estimate", title: "Estimate sent", detail: "EST-2081 for heat pump replacement is awaiting review.", actor: "Office", relatedNumber: "EST-2081", occurredAt: serviceDay(9, 10) },
  { eventKey: "seed-activity-05", kind: "inventory", title: "Stock level alert", detail: "Dual run capacitors are below the reorder point.", actor: "Inventory", relatedNumber: "HVAC-CAP-45", occurredAt: serviceDay(8, 40) },
  { eventKey: "seed-activity-06", kind: "job", title: "Technician checked in", detail: "Sam Rivera started the water heater maintenance visit.", actor: "Sam Rivera", relatedNumber: "ST-10484", occurredAt: serviceDay(9, 5) },
  { eventKey: "seed-activity-07", kind: "agreement", title: "Renewal approaching", detail: "Willow Park Offices plan renews on December 10.", actor: "System", relatedNumber: "AGR-3103", occurredAt: serviceDay(8, 15) },
  { eventKey: "seed-activity-08", kind: "job", title: "Dispatch updated", detail: "Jamie Patel assigned to Willow Park Offices.", actor: "Dispatch", relatedNumber: "ST-10485", occurredAt: serviceDay(7, 35) },
  { eventKey: "seed-activity-09", kind: "estimate", title: "Estimate approved", detail: "Controls upgrade approved for Willow Park Offices.", actor: "Office", relatedNumber: "EST-2082", occurredAt: serviceDay(7, 10) },
  { eventKey: "seed-activity-10", kind: "customer", title: "New property added", detail: "A demo property record was added for Copperline Market.", actor: "Office", relatedNumber: "CUS-2406", occurredAt: serviceDay(6, 50) },
];
