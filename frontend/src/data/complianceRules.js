/**
 * StartupSarthi Legal & Compliance Engine Knowledge Base
 * Phase 1: Central Government of India + Karnataka State Registrations
 * Categorized into: Mandatory, Conditional, and Optional / Value-Add
 */

export const BUSINESS_STRUCTURES = [
  { id: "pvt_ltd", name: "Private Limited Company (Pvt Ltd)", bestFor: "Fundraising, venture capital, high growth, and scalable startups." },
  { id: "llp", name: "Limited Liability Partnership (LLP)", bestFor: "Professional services, multi-founder consultancies, low annual compliance costs." },
  { id: "opc", name: "One Person Company (OPC)", bestFor: "Solo founders desiring limited liability and corporate standing." },
  { id: "sole_prop", name: "Sole Proprietorship", bestFor: "Micro-vendors, local retail, freelancers testing low-capital MVPs." },
  { id: "partnership", name: "Traditional Partnership Firm", bestFor: "Family businesses or informal local partnerships." },
];

export const TURNOVER_TIERS = [
  { id: "under_20l", label: "Under ₹20 Lakhs", numeric: 2000000, gstExemptServices: true, gstExemptGoods: true },
  { id: "20l_40l", label: "₹20 Lakhs – ₹40 Lakhs", numeric: 4000000, gstServicesRequired: true, gstGoodsExempt: true },
  { id: "40l_1_5cr", label: "₹40 Lakhs – ₹1.5 Crore", numeric: 15000000, gstCompulsory: true, compositionEligible: true },
  { id: "above_1_5cr", label: "Above ₹1.5 Crore", numeric: 20000000, gstCompulsory: true, regularGstRequired: true },
];

export const EMPLOYEE_TIERS = [
  { id: "solo", label: "0 (Solo Founder / Working Partners)", count: 0, pfRequired: false, esiRequired: false },
  { id: "1_9", label: "1 – 9 Employees", count: 9, pfRequired: false, esiRequired: false },
  { id: "10_19", label: "10 – 19 Employees", count: 19, pfRequired: false, esiRequired: true },
  { id: "20_plus", label: "20+ Employees", count: 20, pfRequired: true, esiRequired: true },
];

export const KARNATAKA_DISTRICTS = [
  "Bengaluru Urban",
  "Bengaluru Rural",
  "Tumakuru (Tumkur)",
  "Mysuru (Mysore)",
  "Hubballi-Dharwad",
  "Mangaluru (Dakshina Kannada)",
  "Belagavi (Belgaum)",
  "Kalaburagi (Gulbarga)",
  "Shivamogga (Shimoga)",
  "Ballari (Bellary)",
  "Davanagere",
  "Udupi",
  "Hassan",
  "Mandya",
  "Chikkamagaluru",
  "Kolar",
  "Other Karnataka District",
];

export const COMPLIANCE_ACTIVITIES = [
  { id: "software_saas", name: "💻 Software & SaaS", description: "Cloud applications, mobile apps, AI tools, IT services" },
  { id: "iot_hardware", name: "🤖 IoT & Hardware", description: "Physical electronic devices, sensors, wireless gadgets, robotics" },
  { id: "food_fmcg", name: "🍲 Food, Cloud Kitchen & FMCG", description: "Packaged foods, restaurants, tiffins, beverages, bakeries" },
  { id: "ecommerce_retail", name: "🛍️ E-Commerce & D2C Retail", description: "Online shopping, marketplace selling (Amazon/Flipkart), D2C brands" },
  { id: "fintech_payments", name: "💳 Fintech & Lending Tech", description: "Payment solutions, neo-banking, financial SaaS, advisory tech" },
  { id: "agritech", name: "🌾 Agritech & Rural Business", description: "Farm machinery, organic produce, farm inputs, crop storage" },
  { id: "healthtech", name: "🏥 Healthtech & Medical Devices", description: "Telehealth, diagnostic equipment, healthcare monitoring" },
  { id: "edtech", name: "🎓 Edtech & Coaching", description: "Learning platforms, academies, training institutes" },
  { id: "manufacturing", name: "🏭 General Manufacturing", description: "Plastic alternatives, textile, fabrication, assembly units" },
  { id: "services", name: "🛠️ Local Services & Maintenance", description: "Consulting, doorstep repairs, logistics, home care" },
];

export const STATUTORY_COMPLIANCES = [
  // --- Central Registrations ---
  {
    id: "mca_inc",
    name: "MCA Company / LLP Incorporation (SPICe+)",
    jurisdiction: "Central",
    category: "mandatory",
    triggers: {
      structures: ["pvt_ltd", "llp", "opc"],
    },
    whatIsIt: "Official legal birth certificate of your business issued by the Ministry of Corporate Affairs, Government of India.",
    whyRequired: "Enables limited liability protection, corporate legal standing, ability to raise venture capital, and issuance of equity shares.",
    whoNeedsIt: "Anyone establishing a Private Limited Company, One Person Company, or Limited Liability Partnership.",
    eligibility: "Minimum 1 director (OPC) or 2 directors (Pvt Ltd). At least one director must be a resident of India.",
    documents: [
      "PAN Card & Aadhaar of all Directors / Partners",
      "Voter ID / Driving Licence / Passport for identity proof",
      "Latest Bank Statement / Electricity Bill (not older than 2 months)",
      "Registered Office Proof (Electricity Bill + NOC from Owner)",
      "Digital Signature Certificate (DSC Class 3)",
    ],
    govFee: "₹0 MCA filing fee for authorized capital up to ₹15 Lakhs (State stamp duty applies: ~₹1,000 to ₹3,000)",
    proFee: "₹3,500 – ₹7,000 (if assisted by CA / CS / Legal platform)",
    officialUrl: "https://www.mca.gov.in",
    portalName: "MCA V3 SPICe+ Portal",
    processingTime: "4 – 7 working days",
    renewalFrequency: "Permanent (Subject to annual ROC filings AOC-4 & MGT-7)",
    lastVerified: "2026-11-20",
  },
  {
    id: "pan_tan",
    name: "PAN & TAN Allocation",
    jurisdiction: "Central",
    category: "mandatory",
    triggers: {
      structures: ["pvt_ltd", "llp", "opc", "sole_prop", "partnership"],
    },
    whatIsIt: "Permanent Account Number (PAN) for corporate income tax and Tax Deduction and Collection Account Number (TAN) for deducting TDS.",
    whyRequired: "Mandatory for opening a bank current account, filing tax returns, and deducting TDS on contractor/salary payments.",
    whoNeedsIt: "Every business entity in India.",
    eligibility: "All commercial entities and proprietorships.",
    documents: [
      "Certificate of Incorporation (for companies)",
      "Partnership Deed (for partnerships)",
      "Aadhaar & PAN of Proprietor (for proprietorships)",
    ],
    govFee: "₹66 – ₹110 statutory fee (Automatically integrated in SPICe+ for Pvt Ltd)",
    proFee: "₹0 – ₹500",
    officialUrl: "https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html",
    portalName: "Protean / NSDL Income Tax Portal",
    processingTime: "1 – 3 working days",
    renewalFrequency: "Permanent (No renewal needed)",
    lastVerified: "2026-11-20",
  },
  {
    id: "udyam_msme",
    name: "Udyam MSME Registration",
    jurisdiction: "Central",
    category: "optional",
    triggers: {
      structures: ["pvt_ltd", "llp", "opc", "sole_prop", "partnership"],
    },
    whatIsIt: "Official 12-digit Government of India identification number issued by the Ministry of Micro, Small, and Medium Enterprises.",
    whyRequired: "Provides priority sector bank loans (lower interest rates ~1%–2% lower), 50% discount on Trademark & Patent fees, eligibility for Mudra/PMEGP loans, and statutory protection against delayed payments (mandatory 45-day payment rule under MSMED Act).",
    whoNeedsIt: "Highly recommended for every startup, micro-unit, and SME.",
    eligibility: "Any micro, small, or medium enterprise (Investment < ₹1 Cr & Turnover < ₹5 Cr for Micro).",
    documents: [
      "Aadhaar Number of Entrepreneur / Director",
      "PAN Card of Business / Proprietor",
      "Bank Account Details (Account Number & IFSC)",
      "Business Activity NIC Code",
    ],
    govFee: "₹0 (Completely 100% FREE on official portal — Beware of private scam sites asking for ₹1,500)",
    proFee: "₹0 (Do not pay agents, it takes 5 minutes to self-file)",
    officialUrl: "https://udyamregistration.gov.in",
    portalName: "National Udyam Portal (Ministry of MSME)",
    processingTime: "Instant (Download certificate in 24 – 48 hours)",
    renewalFrequency: "Lifetime validity (Annual turnover auto-syncs with GST/ITR)",
    lastVerified: "2026-11-20",
  },
  {
    id: "dpiit_recognition",
    name: "DPIIT Startup India Recognition",
    jurisdiction: "Central",
    category: "optional",
    triggers: {
      structures: ["pvt_ltd", "llp"],
    },
    whatIsIt: "Official recognition by the Department for Promotion of Industry and Internal Trade (DPIIT) identifying your entity as an innovative startup.",
    whyRequired: "Unlocks Section 80-IAC 3-year 100% Income Tax exemption, Section 56(2)(viib) Angel Tax exemption, eligibility for Startup India Seed Fund Scheme (SISFS up to ₹20L grant / ₹50L debt), 80% rebate on Patent filings, and exemption from prior turnover/experience criteria in government tenders.",
    whoNeedsIt: "Private Limited Companies and LLPs incorporated within the last 10 years working on innovation or scalable technology.",
    eligibility: "Incorporated < 10 years, turnover not exceeding ₹100 Cr in any year, working towards innovation, development or commercialization of new products/services.",
    documents: [
      "Certificate of Incorporation / Registration",
      "Brief Pitch Deck or Writeup on business innovation & scalability",
      "Proof of Concept / Website / Mobile App link / Video Demo",
      "Letter of Authorization on Company Letterhead",
    ],
    govFee: "₹0 (Completely 100% FREE on Startup India portal)",
    proFee: "₹0 – ₹3,000 (Self-application recommended)",
    officialUrl: "https://www.startupindia.gov.in",
    portalName: "Startup India Portal (Invest India)",
    processingTime: "2 – 4 working days",
    renewalFrequency: "Valid up to 10 years from incorporation or until ₹100 Cr turnover",
    lastVerified: "2026-11-20",
  },
  {
    id: "gst_reg",
    name: "Goods & Services Tax (GST) Registration",
    jurisdiction: "Central",
    category: "conditional",
    triggers: {
      conditionDescription: "Mandatory if Annual Turnover exceeds ₹40 Lakhs (Goods) or ₹20 Lakhs (Services), OR if engaged in Interstate Supply of goods, OR if selling through E-Commerce platforms.",
      checkLogic: (profile) => {
        if (profile.turnoverTier === "40l_1_5cr" || profile.turnoverTier === "above_1_5cr") return "mandatory";
        if (profile.activities.includes("ecommerce_retail")) return "mandatory";
        if (profile.turnoverTier === "20l_40l" && !profile.activities.includes("manufacturing")) return "mandatory";
        return "conditional";
      },
    },
    whatIsIt: "Unique 15-digit Goods and Services Tax Identification Number (GSTIN) issued by CBIC.",
    whyRequired: "Legal authorization to collect GST on invoices, claim Input Tax Credit (ITC), sell goods interstate across India, and list on Amazon, Flipkart, or own e-commerce checkout.",
    whoNeedsIt: "Businesses exceeding statutory turnover thresholds, online marketplace sellers, and interstate traders.",
    eligibility: "Any business entity in India.",
    documents: [
      "PAN Card & Certificate of Incorporation",
      "Aadhaar Card & Photo of Authorized Signatory",
      "Electricity Bill / Rent Agreement / NOC of Business Premises",
      "Cancelled Cheque / Bank Statement Header",
    ],
    govFee: "₹0 (Free government application)",
    proFee: "₹1,000 – ₹2,500 (if assisted by CA / Tax professional)",
    officialUrl: "https://www.gst.gov.in",
    portalName: "GST Common Portal (GSTN)",
    processingTime: "3 – 7 working days (Aadhaar authentication enabled)",
    renewalFrequency: "Permanent (Requires monthly/quarterly returns: GSTR-1 & GSTR-3B)",
    lastVerified: "2026-11-20",
  },
  {
    id: "dpdp_compliance",
    name: "DPDP Act (Digital Personal Data Protection) Readiness",
    jurisdiction: "Central",
    category: "conditional",
    triggers: {
      conditionDescription: "Applies to any business that collects, stores, or processes digital personal data (names, phone numbers, emails, locations) of Indian users.",
      checkLogic: (profile) => {
        if (profile.activities.includes("software_saas") || profile.activities.includes("ecommerce_retail") || profile.activities.includes("fintech_payments") || profile.operationalMode !== "offline") {
          return "mandatory";
        }
        return "conditional";
      },
    },
    whatIsIt: "Compliance with India's Digital Personal Data Protection Act, 2023 governing how startups collect, consent-manage, and safeguard customer personal data.",
    whyRequired: "Prevents severe statutory penalties (up to ₹250 Crores for data breaches under the Act) and establishes customer data trust.",
    whoNeedsIt: "All web apps, mobile apps, SaaS tools, and e-commerce stores processing personal data.",
    eligibility: "Any entity operating as a Data Fiduciary in India.",
    documents: [
      "Plain-Language Privacy Policy (in English + 22 Scheduled Indian Languages where applicable)",
      "Itemized Consent Notice mechanism prior to data collection",
      "Data Retention and Erasure Policy",
      "Grievance Redressal Officer contact details published on website",
    ],
    govFee: "₹0 (Self-implementation of policies & engineering controls)",
    proFee: "₹5,000 – ₹15,000 (if audited by a privacy advocate)",
    officialUrl: "https://www.meity.gov.in",
    portalName: "Ministry of Electronics & Information Technology (MeitY)",
    processingTime: "Implement before public beta / commercial launch",
    renewalFrequency: "Continuous ongoing compliance",
    lastVerified: "2026-11-20",
  },
  {
    id: "fssai_licence",
    name: "FSSAI Food Safety Registration / Licence",
    jurisdiction: "Central",
    category: "conditional",
    triggers: {
      conditionDescription: "Mandatory for anyone manufacturing, packaging, storing, selling, or delivering food items or beverages.",
      checkLogic: (profile) => {
        return profile.activities.includes("food_fmcg") ? "mandatory" : "optional";
      },
    },
    whatIsIt: "14-digit food safety registration or license number issued by the Food Safety and Standards Authority of India (FSSAI).",
    whyRequired: "Strict statutory requirement before selling any edible item, listing on Swiggy / Zomato, or selling packaged snacks.",
    whoNeedsIt: "Cloud kitchens, home bakers, millet producers, tiffin services, packaged snack makers.",
    eligibility: "Turnover < ₹12 Lakhs: Basic Registration. Turnover ₹12L – ₹20 Cr: State Licence.",
    documents: [
      "Photo of Food Business Operator (FBO)",
      "Govt ID Proof (Aadhaar / Voter ID)",
      "Proof of Premises (Electricity Bill / Rent Agreement)",
      "List of Food Categories & Products manufactured",
      "Food Safety Management System (FSMS) plan",
    ],
    govFee: "Basic Registration: ₹100/year · State Licence: ₹2,000/year",
    proFee: "₹1,000 – ₹2,500",
    officialUrl: "https://foscos.fssai.gov.in",
    portalName: "FSSAI FoSCoS Portal",
    processingTime: "7 – 15 working days",
    renewalFrequency: "Annual (1 to 5 years tenure selectable at application)",
    lastVerified: "2026-11-20",
  },
  {
    id: "wpc_eta",
    name: "WPC ETA (Equipment Type Approval)",
    jurisdiction: "Central",
    category: "conditional",
    triggers: {
      conditionDescription: "Mandatory if manufacturing or importing hardware with wireless radio frequency features (Bluetooth, Wi-Fi, Zigbee, RFID, 4G/5G).",
      checkLogic: (profile) => {
        return profile.activities.includes("iot_hardware") ? "mandatory" : "optional";
      },
    },
    whatIsIt: "Equipment Type Approval issued by the Wireless Planning & Coordination wing of the Department of Telecommunications (DoT).",
    whyRequired: "Ensures wireless equipment operates within de-licensed frequency bands in India without causing radio spectrum interference.",
    whoNeedsIt: "IoT wearable makers, smart home hardware startups, drone telemetry developers.",
    eligibility: "Makers of products operating in 2.4 GHz, 5 GHz or other unlicensed bands.",
    documents: [
      "RF Test Report from an accredited NABL/ILAC laboratory",
      "Product technical datasheet & frequency band specifications",
      "Company Incorporation & Authorization Letter",
    ],
    govFee: "₹10,000 statutory application fee per product model",
    proFee: "₹5,000 – ₹10,000 (excluding lab testing charges)",
    officialUrl: "https://saralsanchar.gov.in",
    portalName: "SARAL SANCHAR (DoT)",
    processingTime: "15 – 30 working days",
    renewalFrequency: "Valid for product lifetime (unless hardware RF modified)",
    lastVerified: "2026-11-20",
  },
  {
    id: "epf_esic",
    name: "EPFO & ESIC Labour Registration",
    jurisdiction: "Central",
    category: "conditional",
    triggers: {
      conditionDescription: "EPF is mandatory for units with 20+ employees. ESIC is mandatory for units with 10+ employees in non-seasonal establishments.",
      checkLogic: (profile) => {
        if (profile.employeeTier === "20_plus") return "mandatory";
        if (profile.employeeTier === "10_19") return "mandatory";
        return "conditional";
      },
    },
    whatIsIt: "Employees' Provident Fund (EPFO) and Employees' State Insurance Corporation (ESIC) social security registrations.",
    whyRequired: "Statutory employee welfare requirement protecting workers with retirement savings, health cover, and maternity benefits.",
    whoNeedsIt: "Enterprises crossing statutory headcounts (automatically registered on MCA SPICe+ at incorporation, activated upon hiring).",
    eligibility: "Applicable upon reaching threshold employee counts.",
    documents: [
      "Company Registration & PAN",
      "Employee wage registers and Aadhaar details",
      "Bank Account details & Digital Signature",
    ],
    govFee: "₹0 (Free government enrollment)",
    proFee: "₹1,500 – ₹3,000",
    officialUrl: "https://www.epfindia.gov.in",
    portalName: "Shram Suvidha Unified Portal",
    processingTime: "3 – 5 working days",
    renewalFrequency: "Permanent (Requires monthly challan filings)",
    lastVerified: "2026-11-20",
  },
  {
    id: "trademark_ip",
    name: "Trademark Registration (Brand IP)",
    jurisdiction: "Central",
    category: "optional",
    triggers: {
      structures: ["pvt_ltd", "llp", "opc", "sole_prop", "partnership"],
    },
    whatIsIt: "Statutory protection of your startup brand name, logo, or tagline under the Trade Marks Act, 1999.",
    whyRequired: "Prevents competitors and copycats from stealing your brand identity or confusing your customers. Enables the ® symbol.",
    whoNeedsIt: "Founders with a distinct brand name or consumer product.",
    eligibility: "Any individual or business entity claiming prior usage or proposed to be used.",
    documents: [
      "Logo artwork / wordmark",
      "Udyam MSME Certificate / DPIIT Recognition (Slashes govt fee by 50% from ₹9,000 to ₹4,500!)",
      "User Affidavit (if already using the name before application date)",
      "Form TM-48 (Authorization of Attorney / Agent)",
    ],
    govFee: "₹4,500 per class (for Startups / MSMEs / Individuals) · ₹9,000 (for non-MSME companies)",
    proFee: "₹2,500 – ₹5,000 per class",
    officialUrl: "https://ipindiaonline.gov.in",
    portalName: "Intellectual Property India (Controller General of Patents & TM)",
    processingTime: "Initial ™ mark: 24 hours · Final ® registration: 6 – 12 months",
    renewalFrequency: "Valid for 10 years (Renewable every 10 years)",
    lastVerified: "2026-11-20",
  },

  // --- Karnataka State Specific Registrations ---
  {
    id: "kar_shops_est",
    name: "Karnataka Shops & Commercial Establishments Act (e-Karmika)",
    jurisdiction: "Karnataka",
    category: "mandatory",
    triggers: {
      conditionDescription: "Mandatory for every commercial shop, startup office, IT firm, agency, or workplace operating within Karnataka within 30 days of opening premises.",
      checkLogic: (profile) => {
        if (profile.operationalMode === "online" && profile.employeeTier === "solo") return "conditional";
        return "mandatory";
      },
    },
    whatIsIt: "Statutory certificate issued by the Department of Labour, Government of Karnataka under the Karnataka Shops and Commercial Establishments Act, 1961.",
    whyRequired: "Legal proof of commercial establishment in Karnataka. Compulsory for opening bank current accounts in Karnataka and complying with state labour inspection rules.",
    whoNeedsIt: "Every startup office, tech firm, co-working desk, cloud kitchen, or shop located in Karnataka.",
    eligibility: "Any business establishment operating in Karnataka.",
    documents: [
      "Certificate of Incorporation / Partnership Deed",
      "Rental Agreement & NOC from Landlord in Karnataka",
      "Electricity Bill of the office premises",
      "List of Directors / Partners / Employees with residential addresses",
      "Photograph of the office exterior showing the signboard",
    ],
    govFee: "0 employees: ₹300 · 1–9 employees: ₹600 · 10–19 employees: ₹1,500 · 20+ employees: ₹3,000 – ₹5,000",
    proFee: "₹1,000 – ₹2,000",
    officialUrl: "https://ekarmika.karnataka.gov.in",
    portalName: "e-Karmika Portal (Labour Department, Karnataka)",
    processingTime: "5 – 10 working days",
    renewalFrequency: "Valid for 5 years (Auto-renewal online)",
    lastVerified: "2026-11-20",
  },
  {
    id: "kar_pt",
    name: "Karnataka Professional Tax (PT / e-Prerana)",
    jurisdiction: "Karnataka",
    category: "mandatory",
    triggers: {
      structures: ["pvt_ltd", "llp", "opc", "sole_prop", "partnership"],
    },
    whatIsIt: "State tax registration under Karnataka Tax on Professions, Trades, Callings and Employments Act, 1976.",
    whyRequired: "Enrolment Certificate (EC) is mandatory for the company itself (₹2,500/year). Registration Certificate (RC) is mandatory if employing staff earning ₹25,000+ per month (deducting ₹200/month PT).",
    whoNeedsIt: "Every business entity and registered professional practicing in Karnataka.",
    eligibility: "All commercial entities registered or operating in Karnataka.",
    documents: [
      "Company PAN & Certificate of Incorporation",
      "Bank Account Details (Karnataka branch)",
      "Proof of Registered Office in Karnataka",
      "Director / Partner Details & PAN",
    ],
    govFee: "EC: ₹2,500 per year (Fixed annual corporate tax to Karnataka Govt)",
    proFee: "₹500 – ₹1,500",
    officialUrl: "https://vat.kar.nic.in/eprerana",
    portalName: "e-Prerana (Karnataka Commercial Taxes Department)",
    processingTime: "2 – 4 working days",
    renewalFrequency: "Annual payment by April 30th each year",
    lastVerified: "2026-11-20",
  },
  {
    id: "kar_trade_licence",
    name: "BBMP / Urban Local Body (ULB) Trade Licence",
    jurisdiction: "Karnataka",
    category: "conditional",
    triggers: {
      conditionDescription: "Mandatory if you run a physical business establishment, manufacturing unit, retail outlet, or commercial kitchen within Bruhat Bengaluru Mahanagara Palike (BBMP) or local municipal limits.",
      checkLogic: (profile) => {
        if (profile.activities.includes("food_fmcg") || profile.activities.includes("manufacturing") || profile.operationalMode === "offline") {
          return "mandatory";
        }
        return "conditional";
      },
    },
    whatIsIt: "Municipal permit issued by BBMP or local City Municipal Corporations in Karnataka certifying that the trade conducted is safe and compliant with civic zoning.",
    whyRequired: "Mandatory for commercial shops, physical storage, and cloud kitchens to prevent sealing of premises by municipal health inspectors.",
    whoNeedsIt: "Physical retail outlets, food preparation kitchens, workshops, and commercial storage in Karnataka cities.",
    eligibility: "Commercial premises in notified commercial or mixed residential zones.",
    documents: [
      "Khata Certificate / Property Tax Receipt of premises",
      "Lease Agreement / Rental Deed & Landlord NOC",
      "Sanctioned Building Plan / Layout Blueprint",
      "Neighbourhood NOC (for food/manufacturing setups)",
    ],
    govFee: "₹1,500 – ₹12,000 based on square footage, power load, and trade classification",
    proFee: "₹2,000 – ₹4,000",
    officialUrl: "https://bbmptax.karnataka.gov.in",
    portalName: "BBMP Citizen Portal / Karnataka Municipal Reform Cell",
    processingTime: "10 – 20 working days",
    renewalFrequency: "Annual (Renewal window: February 1st – March 31st each year)",
    lastVerified: "2026-11-20",
  },
  {
    id: "kspcb_consent",
    name: "KSPCB Consent (CTE / CTO) Pollution Clearance",
    jurisdiction: "Karnataka",
    category: "conditional",
    triggers: {
      conditionDescription: "Mandatory for manufacturing, food processing, electronics assembly, or industrial units causing air/water emissions. Pure IT/Software startups fall under the 'White' category and only require a simple zero-fee online intimation.",
      checkLogic: (profile) => {
        if (profile.activities.includes("manufacturing") || profile.activities.includes("food_fmcg")) return "mandatory";
        if (profile.activities.includes("iot_hardware")) return "conditional";
        return "optional"; // White category for pure software
      },
    },
    whatIsIt: "Consent to Establish (CTE) before setting up machinery, and Consent to Operate (CTO) before starting production, issued by Karnataka State Pollution Control Board.",
    whyRequired: "Legal environmental compliance under Water Act 1974 and Air Act 1981.",
    whoNeedsIt: "Food factories, electronic assembly, packaging units, and industrial facilities in Karnataka.",
    eligibility: "Categorized by pollution index: White (Score ≤ 20, exempt), Green (21–40), Orange (41–59), Red (60+).",
    documents: [
      "Detailed Project Report with manufacturing flow chart",
      "Effluent / Sewage treatment arrangement plan",
      "Site plan showing distance from water bodies and residential zones",
      "Building lease deed & KIADB / Industrial area allotment letter",
    ],
    govFee: "White Category: ₹0 (Online intimation) · Green/Orange: ₹3,000 – ₹25,000 (based on capital investment)",
    proFee: "₹3,000 – ₹8,000",
    officialUrl: "https://kspcb.karnataka.gov.in",
    portalName: "XGN (Extended Green Node) KSPCB Portal",
    processingTime: "15 – 30 working days",
    renewalFrequency: "Green: 10 years · Orange: 5 years · White: Lifetime",
    lastVerified: "2026-11-20",
  },
];

export const ANNUAL_COMPLIANCE_CALENDAR = [
  {
    month: "April",
    day: "30",
    name: "Karnataka Professional Tax (EC) Payment",
    authority: "Karnataka Commercial Taxes (e-Prerana)",
    form: "Form 1 Payment (₹2,500)",
    penalty: "1.25% interest per month + penalty up to 50% of tax amount",
    applicableTo: "All registered companies, LLPs, and firms in Karnataka",
  },
  {
    month: "June",
    day: "30",
    name: "MCA Form DPT-3 (Return of Deposits)",
    authority: "Ministry of Corporate Affairs",
    form: "Form DPT-3",
    penalty: "₹50,000 + ₹1,000/day for continuing default on company",
    applicableTo: "All Private Limited Companies (even with zero loans/deposits)",
  },
  {
    month: "September",
    day: "30",
    name: "Annual Director KYC (DIR-3 KYC)",
    authority: "Ministry of Corporate Affairs",
    form: "DIR-3 KYC Web / e-Form",
    penalty: "DIN deactivated + ₹5,000 late fee per director",
    applicableTo: "Every person holding an active Director Identification Number (DIN)",
  },
  {
    month: "October",
    day: "30",
    name: "MCA Financial Statements (AOC-4)",
    authority: "Ministry of Corporate Affairs",
    form: "Form AOC-4 / AOC-4 XBRL",
    penalty: "₹100 per day of delay without ceiling",
    applicableTo: "All Private Limited and One Person Companies within 30 days of AGM",
  },
  {
    month: "October",
    day: "31",
    name: "Corporate Income Tax Return (ITR-6)",
    authority: "Income Tax Department",
    form: "ITR-6 (or ITR-5 for LLPs)",
    penalty: "Interest u/s 234A + late fee u/s 234F (up to ₹5,000)",
    applicableTo: "All incorporated companies and LLPs (mandatory even with zero revenue or losses)",
  },
  {
    month: "November",
    day: "29",
    name: "MCA Annual Return (MGT-7 / MGT-7A)",
    authority: "Ministry of Corporate Affairs",
    form: "Form MGT-7 (or MGT-7A for Small Companies)",
    penalty: "₹100 per day of delay without ceiling",
    applicableTo: "All companies within 60 days of Annual General Meeting (AGM)",
  },
  {
    month: "Every Month",
    day: "11th & 20th",
    name: "GST Monthly Filings (GSTR-1 & GSTR-3B)",
    authority: "Goods & Services Tax Network (GSTN)",
    form: "GSTR-1 (Outward sales) by 11th · GSTR-3B (Tax payment) by 20th",
    penalty: "₹50 per day (₹20/day for Nil return) + 18% p.a. interest on delayed tax",
    applicableTo: "All entities holding active GSTIN (QRMP quarterly scheme optional for turnover < ₹5 Cr)",
  },
];
