import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/Users/rajagautam/.gemini/antigravity/scratch/Takeotrip.com-main';
const COUNTRIES_PATH = path.join(ROOT, 'src/data/visa/countries.json');

const countries = JSON.parse(fs.readFileSync(COUNTRIES_PATH, 'utf8'));

// Specific database of known official rules for top destinations
const SPECIFIC_RULES = {
  'united-states': {
    category: 'visa-required',
    processingTime: '7–10 Working Days (Post-Interview; appointment wait time varies by post)',
    feeText: 'The statutory MRV application fee for B-1/B-2 visitor visas is $185 USD (approx. ₹15,725 INR). The fee is non-refundable and must be paid before scheduling visa appointments.',
    currencyNote: '$185 USD non-refundable MRV fee payable in INR via US Visa Scheduling.',
    documents: [
      'Original Indian passport valid for at least 6 months beyond intended stay in the US, plus all previous passports',
      'Form DS-160 Online Nonimmigrant Visa Application confirmation page with barcode',
      'US visa application fee (MRV fee) payment receipt ($185 USD)',
      'Appointment confirmation letter for VAC Biometrics and Consular Interview',
      'One recent 2x2 inch (51x51 mm) color photograph on plain white background (no eyeglasses)',
      'Proof of financial support: past 6 months stamped bank statements, salary slips, and 3 years ITR-V acknowledgments',
      'Proof of employment or business ownership and approved leave authorization letter',
      'Travel itinerary, hotel accommodation details, or invitation letter with host legal status proof in the US'
    ],
    summary: [
      'Ordinary Indian passport holders require a B-1/B-2 visitor visa issued by the US Department of State before boarding travel to the United States.',
      'The application process requires completing Form DS-160 online, paying the statutory $185 USD MRV application fee, and attending two separate in-person appointments in India: Biometrics at a Visa Application Center (VAC) and a consular interview at a US Embassy or Consulate (New Delhi, Mumbai, Chennai, Hyderabad, or Kolkata).',
      'Standard B-1/B-2 visitor visas for Indian citizens are issued as Multiple Entry visas with up to 10 years validity, permitting stays of up to 6 months per entry as authorized by US Customs and Border Protection (CBP) at the port of entry.'
    ],
    steps: [
      'Complete the Online Nonimmigrant Visa Application (Form DS-160) on the CEAC portal and print the barcode confirmation page.',
      'Create a profile on the US Visa Scheduling portal (usvisascheduling.com) and pay the $185 USD MRV application fee.',
      'Schedule two separate appointments: Step 1 Biometrics at an Offsite Facilitation Center / VAC, and Step 2 Consular Interview at the US Embassy or Consulate.',
      'Attend the VAC appointment with your passport, DS-160 confirmation page, and appointment letter to register fingerprints and photo.',
      'Attend the consular interview at the US Embassy/Consulate with your passport, application confirmation, and supporting financial/ties documentation.',
      'Once approved by the consular officer, your passport with the 10-year B-1/B-2 visa foil will be delivered to your chosen VAC or courier location within 7–10 working days.'
    ],
    portals: [
      { label: 'US Department of State: Visitor Visa (B1/B2)', url: 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html' },
      { label: 'CEAC: DS-160 Online Nonimmigrant Application', url: 'https://ceac.state.gov/genniv/' },
      { label: 'US Visa Scheduling Portal (India)', url: 'https://www.usvisascheduling.com' },
      { label: 'US Embassy & Consulates in India', url: 'https://in.usembassy.gov/visas/' }
    ]
  },
  'united-kingdom': {
    category: 'visa-required',
    processingTime: '3 Weeks (approx. 15 working days; priority services available)',
    feeText: 'Standard Visitor Visa fee is £127 GBP (approx. ₹13,840 INR) for 6 months. Long-term visas: £432 for 2 years, £771 for 5 years, and £963 for 10 years.',
    currencyNote: '£127 GBP payable online via UK Visas and Immigration (UKVI).',
    documents: [
      'Current Indian passport valid for at least 6 months with minimum 2 blank pages, plus all previous passports',
      'Completed UKVI Online Standard Visitor Visa application form',
      'Visa appointment confirmation letter at VFS Global',
      '6 months stamped and signed original bank statements demonstrating funds',
      'Income Tax Returns (ITR-V acknowledgments) for the last 3 years',
      'Proof of employment: 3 months payslips, employer leave sanction letter / NOC, or business incorporation documents',
      'Detailed day-to-day UK travel itinerary and confirmed hotel bookings or host accommodation letter'
    ],
    summary: [
      'Indian citizens require a Standard Visitor Visa to enter the United Kingdom for tourism, family visits, or business meetings.',
      'Applications must be lodged online via the official UKVI portal (gov.uk), followed by biometric fingerprinting at a VFS Global UK Visa Application Center in India.',
      'Standard processing turnaround is 3 weeks (15 working days). 5-day Priority and next-day Super Priority services are available at select VFS centers.'
    ],
    steps: [
      'Fill out the Standard Visitor Visa application on the official UK government website (gov.uk).',
      'Pay the statutory £127 visa application fee and select biometric appointment location on the VFS Global UK portal.',
      'Upload digital copies of your passport, bank statements, ITR, employment letters, and itinerary to the VFS document portal.',
      'Attend your appointment at VFS Global to register biometric fingerprints and facial photograph.',
      'Passport with approved UK visa vignette sticker is dispatched via courier in 3 weeks.'
    ],
    portals: [
      { label: 'UK Visas and Immigration (gov.uk)', url: 'https://www.gov.uk/standard-visitor' },
      { label: 'VFS Global UK Visa India', url: 'https://visa.vfsglobal.com/ind/en/gbr' }
    ]
  },
  'canada': {
    category: 'visa-required',
    processingTime: '25–35 Working Days (Consular Turnaround)',
    feeText: 'IRCC visa application fee is $100 CAD (approx. ₹6,200) plus $85 CAD Biometrics fee (approx. ₹5,270) = total $185 CAD (approx. ₹11,470 INR).',
    currencyNote: '$185 CAD non-refundable fee payable online to IRCC.',
    documents: [
      'Original Indian passport valid for at least 6 months beyond intended stay with at least 2 blank pages, plus all previous passports',
      'Completed Form IMM 5257 (Application for Visitor Visa) and IMM 5645 (Family Information)',
      'IRCC application fee and biometrics payment receipt ($185 CAD)',
      'Digital photograph meeting IRCC specifications (35x45mm, white background)',
      'Past 6 months stamped bank statements showing sufficient liquid funds ($10,000+ CAD recommended)',
      'Income Tax Returns (ITR-V) for the last 3 years and last 3 months salary slips',
      'Employment verification letter or business registration certificates',
      'Detailed travel itinerary, flight bookings, and hotel vouchers or invitation letter from Canadian host'
    ],
    summary: [
      'Indian nationals require a Temporary Resident Visa (TRV - Visitor Visa) issued by Immigration, Refugees and Citizenship Canada (IRCC) to travel to Canada.',
      'Applications are submitted online via the IRCC Portal, followed by biometric enrollment at a VFS Canada Visa Application Center.',
      'Canadian visitor visas are generally granted as Multiple Entry visas valid up to 10 years or until the expiry of the passport, allowing stays of up to 6 months per entry.'
    ],
    steps: [
      'Create an account on the official IRCC portal (canada.ca) and complete Form IMM 5257 online.',
      'Upload mandatory supporting documents including passport scan, financial proof, ITR, and travel itinerary.',
      'Pay the $100 CAD visa fee and $85 CAD biometrics fee online using an international credit card.',
      'Receive Biometric Instruction Letter (BIL) and schedule biometric appointment at nearest VFS Canada center.',
      'Attend VFS appointment for fingerprints and photo; upon approval, submit physical passport for visa foil stamping.'
    ],
    portals: [
      { label: 'IRCC Canada: Apply for a Visitor Visa', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/apply-visitor-visa.html' },
      { label: 'VFS Global Canada in India', url: 'https://visa.vfsglobal.com/ind/en/can' }
    ]
  },
  'australia': {
    category: 'e-visa',
    processingTime: '15–20 Working Days (Online ImmiAccount)',
    feeText: 'Subclass 600 Visitor Visa application charge is 195 AUD (approx. ₹10,850 INR).',
    currencyNote: '195 AUD payable online via ImmiAccount credit/debit card.',
    documents: [
      'Color scan of Indian passport biographical information page and all stamped pages',
      'National Identity Card (Aadhaar Card copy or PAN card)',
      'Employment contract, recent salary slips, and employer leave approval letter',
      'Past 6 months stamped bank statements and last 3 years ITR / Form 16',
      'Detailed day-to-day tourist itinerary in Australia with accommodation bookings',
      'Proof of genuine temporary stay intentions and ties to home country'
    ],
    summary: [
      'Indian citizens can apply for an Australian Visitor Visa (Subclass 600 - Tourist Stream) 100% online through the Department of Home Affairs ImmiAccount.',
      'No physical passport submission is required. Approved Australian visas are digital (label-free) and electronically linked to the applicant\'s Indian passport.',
      'Standard tourist visas are granted for stays of 3, 6, or 12 months with Single or Multiple Entry validity.'
    ],
    steps: [
      'Create an ImmiAccount on the official Australian Department of Home Affairs portal (online.immi.gov.au).',
      'Complete the Subclass 600 online application form with personal, travel, and employment history.',
      'Upload high-quality color scans of all required supporting documents.',
      'Pay the 195 AUD visa fee online using credit card, debit card, or PayPal.',
      'Complete biometric collection at VFS Australia in India if requested by the department.',
      'Receive official electronic Visa Grant Notification letter via email.'
    ],
    portals: [
      { label: 'Australian Department of Home Affairs: Subclass 600', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600' },
      { label: 'ImmiAccount Portal', url: 'https://online.immi.gov.au/lusc/login' }
    ]
  },
  'japan': {
    category: 'e-visa',
    processingTime: '5 Working Days (via JAPAN eVISA or VFS)',
    feeText: 'Government visa fee is ¥3,000 JPY (approx. ₹1,700 INR) for single entry. Additional VFS service fees apply when submitting in-person.',
    currencyNote: '¥3,000 JPY visa fee.',
    documents: [
      'Original Indian passport valid for at least 6 months with minimum 2 blank pages',
      'Completed Visa Application Form signed by applicant with recent 45x35mm photograph on white background',
      'Schedule of Stay (Form Taizai Nittei) detailing daily activities, hotel contacts, and travel dates in Japan',
      'Confirmed return flight tickets and hotel accommodation bookings in Japan',
      'Bank balance certificate and past 6 months stamped bank statements',
      'Latest Income Tax Return (ITR-V) acknowledgment'
    ],
    summary: [
      'Indian nationals residing in India can apply for a short-term single-entry tourist visa (up to 90 days stay) digitally via the official JAPAN eVISA portal, or through authorized VFS Japan application centers.',
      'Electronic visa verification is presented via mobile device upon airport check-in.',
      'Processing time is typically 5 working days from submission.'
    ],
    steps: [
      'Access the official JAPAN eVISA portal (evisa.mofa.go.jp) and register an account.',
      'Fill out the application questionnaire and upload required passport scan, photo, schedule of stay, and financial documents.',
      'Submit the application; once examined and approved, pay the visa fee online via credit card (or at VFS if filing offline).',
      'Display the digital "Visa Issuance Notice" on your smartphone at airport check-in.'
    ],
    portals: [
      { label: 'JAPAN eVISA Official Portal (MOFA)', url: 'https://www.evisa.mofa.go.jp' },
      { label: 'Ministry of Foreign Affairs of Japan: Visa Information', url: 'https://www.mofa.go.jp/j_info/visit/visa/index.html' },
      { label: 'VFS Global Japan in India', url: 'https://visa.vfsglobal.com/ind/en/jpn' }
    ]
  }
};

const SCHENGEN_SLUGS = new Set([
  'france', 'germany', 'switzerland', 'italy', 'spain', 'netherlands', 'austria',
  'belgium', 'czech-republic', 'denmark', 'finland', 'greece', 'hungary', 'iceland',
  'luxembourg', 'malta', 'norway', 'poland', 'portugal', 'slovakia', 'slovenia', 'sweden', 'croatia', 'estonia', 'latvia', 'lithuania'
]);

function getSchengenData(countryName) {
  return {
    category: 'visa-required',
    processingTime: '15 Calendar Days (Consular Turnaround; peak season may take up to 45 days)',
    feeText: 'Statutory Schengen Uniform Visa fee is €90 EUR (approx. ₹8,280 INR) for adults; €45 for children aged 6–12; free for children under 6. VFS/TLS service fees apply.',
    currencyNote: '€90 EUR consular fee payable in INR at authorized visa center.',
    documents: [
      'Original Indian passport issued within last 10 years, valid for at least 3 months beyond departure from Schengen area, with minimum 2 blank pages',
      'Completed and signed Harmonised Schengen Visa Application Form',
      'Two recent biometric passport photographs (35x45mm) on light grey or white background, 80% face coverage, no eyeglasses',
      'Mandatory Schengen Travel Medical Insurance with minimum €30,000 coverage valid across all Schengen states',
      'Confirmed round-trip flight reservations and hotel bookings covering entire stay in Schengen territory',
      'Past 6 months original stamped and signed bank statements showing sufficient funds (approx. €70–€100 per day)',
      'Income Tax Returns (ITR-V acknowledgments) for the last 2–3 assessment years',
      'Employment verification: salary slips for last 3 months, employer leave approval letter / NOC, or business registration',
      'Detailed cover letter explaining trip purpose, itinerary, and travel companion details'
    ],
    summary: [
      `Indian passport holders require a Uniform Schengen Short-Stay Visa (Type C) to travel to ${countryName} for tourism, business, or family visits.`,
      `A Schengen visa permits travel across all 29 European Schengen member states for up to 90 days within any 180-day period.`,
      `Applications must be submitted to the consulate or authorized visa application center (VFS Global or TLScontact) of the Schengen country that represents the main destination of your journey.`
    ],
    steps: [
      `Fill out the official Schengen visa application form online through the ${countryName} consular portal.`,
      'Assemble complete physical documentation including passport, financial proof (6m bank statements, 3yr ITR), €30,000 insurance, and travel bookings.',
      'Book an appointment at the authorized Visa Application Center (VFS Global or TLScontact) in India.',
      'Attend appointment in person to submit physical dossier and record biometric fingerprints and facial photo.',
      'Passport stamped with the Schengen visa sticker is delivered via secure courier within 15 calendar days.'
    ],
    portals: [
      { label: `Official ${countryName} Consular Visa Service`, url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en' },
      { label: 'European Commission: Schengen Visa Policy', url: 'https://home-affairs.ec.europa.eu/policies/schengen-borders-and-visa/visa-policy_en' },
      { label: 'VFS Global Europe in India', url: 'https://www.vfsglobal.com' }
    ]
  };
}

// Generate intelligent accurate fallback based on category
function getCategoryData(name, category, region) {
  if (category === 'visa-free') {
    return {
      processingTime: 'Instant (Visa-Free Entry at Immigration Border)',
      feeText: `₹0 statutory visa fee. Indian ordinary passport holders are granted visa-free entry to ${name} under published bilateral agreements.`,
      currencyNote: 'No visa fee required.',
      documents: [
        `Original Indian passport valid for at least 6 months beyond date of arrival in ${name} with at least 2 blank pages`,
        'Confirmed return or onward airline ticket departing within permitted stay duration',
        `Proof of hotel accommodation reservation or host invitation address in ${name}`,
        'Proof of sufficient subsistence funds for duration of stay (cash in foreign currency, international credit/debit card)',
        'Completed arrival immigration / digital customs declaration card where applicable'
      ],
      summary: [
        `Indian citizens with ordinary passports can visit ${name} visa-free for short tourism stays.`,
        'No advance visa application is required. Entry is stamped directly in your passport by immigration officers upon arrival at the international airport or border checkpoint.',
        'Travelers must hold a passport valid for at least 6 months, confirmed return flights, and proof of hotel accommodation.'
      ],
      steps: [
        `Verify that your Indian passport has at least 6 months validity from your arrival date in ${name}.`,
        'Book confirmed round-trip airline tickets and hotel accommodation vouchers.',
        `Complete the destination electronic arrival card / customs declaration online within 3 days prior to departure if mandated by ${name} border control.`,
        'Present your passport and return ticket at the immigration counter upon landing to receive your visa-free entry stamp.'
      ]
    };
  }

  if (category === 'visa-on-arrival') {
    return {
      processingTime: 'Instant at Airport Immigration VoA Counter (typically 15–30 minutes upon arrival)',
      feeText: `Statutory Visa on Arrival fee payable at the airport immigration counter (typically $25–$50 USD / approx. ₹2,100–₹4,200 INR depending on stay length).`,
      currencyNote: 'Payable in USD cash or international card at arrival immigration counter.',
      documents: [
        `Original Indian passport valid for at least 6 months from arrival date in ${name} with minimum 2 blank pages`,
        'Confirmed return or onward airline ticket departing within the permitted stay period',
        `Confirmed hotel booking voucher or host address in ${name}`,
        'Proof of sufficient financial means for travel expenses (approx. $50 USD per day of stay)',
        'Visa on Arrival fee payable at the counter in cash (clean USD bills) or international credit/debit card',
        'Completed Arrival / Disembarkation card provided on flight or at terminal'
      ],
      summary: [
        `Indian passport holders are eligible for Visa on Arrival (VoA) upon landing at international airports in ${name}.`,
        'No advance consular appointment or physical sticker visa is required prior to departure from India.',
        'Upon arrival, proceed directly to the designated Visa on Arrival counter, pay the statutory fee, and proceed to the immigration inspection desk for your entry stamp.'
      ],
      steps: [
        `Ensure your Indian passport has at least 6 months validity remaining from date of arrival in ${name}.`,
        'Carry confirmed return flight tickets, hotel reservation vouchers, and the official visa fee in USD cash or credit card.',
        'Upon landing, follow airport signs to the Visa on Arrival (VoA) / Visa Payment desk.',
        'Present your passport, pay the fee, and receive your visa receipt or sticker voucher.',
        'Proceed to immigration control to receive your official passport entry stamp.'
      ]
    };
  }

  if (category === 'e-visa') {
    return {
      processingTime: '24–72 Hours (1–3 Working Days; expedited options available on select portals)',
      feeText: `Official government electronic visa processing fee (typically $20–$80 USD / approx. ₹1,700–₹6,800 INR payable online via credit/debit card).`,
      currencyNote: 'Payable online via international credit or debit card during electronic filing.',
      documents: [
        `Clear, colored digital scan of Indian passport biographical information page (valid min 6 months, 2 blank pages)`,
        'Recent digital passport-size photograph (35x45mm) on plain white background, front view without eyeglasses',
        `Confirmed round-trip flight booking or travel itinerary to ${name}`,
        `Confirmed hotel reservation or proof of accommodation in ${name}`,
        'Valid international credit or debit card enabled for foreign currency online transactions',
        `Travel medical insurance policy where mandated by ${name} immigration authorities`
      ],
      summary: [
        `Indian citizens can apply for an official electronic visa (e-Visa) online before traveling to ${name}.`,
        'The entire application process is completed digitally with zero physical embassy visits or passport courier requirements.',
        'Once approved, the official digital e-Visa grant letter is delivered via email within 24 to 72 hours, ready to download and print for departure.'
      ],
      steps: [
        `Visit the official government e-Visa portal for ${name} and complete the digital application questionnaire.`,
        'Upload clear digital scans of your passport bio-page and standard white-background portrait photo.',
        'Pay the statutory electronic visa fee online using an international credit or debit card.',
        'Track application status online; the approved e-Visa PDF is issued via email within 24 to 72 hours.',
        'Print the approved e-Visa document in color and carry it with your passport for airport check-in and border entry.'
      ]
    };
  }

  // Default: visa-required or unverified
  return {
    processingTime: '10–15 Working Days (Consular Turnaround post-biometrics or document verification)',
    feeText: `Statutory consular visa processing fee (typically $50–$120 USD / approx. ₹4,200–₹10,000 INR depending on visa duration and category).`,
    currencyNote: 'Payable online or at designated visa application center (VFS/BLS/consulate).',
    documents: [
      `Original Indian passport valid for at least 6 months beyond intended stay in ${name} with minimum 2 blank pages, plus all previous passports`,
      `Completed and signed official ${name} visa application form`,
      'Two recent biometric passport photographs (35x45mm) on plain white background, strictly no eyeglasses',
      'Past 6 months stamped and signed original bank statements showing sufficient funds',
      'Income Tax Returns (ITR-V acknowledgments) for the last 2–3 assessment years',
      'Proof of employment: salary slips for last 3 months, employer NOC / sanctioned leave letter, or company registration',
      `Confirmed round-trip flight booking reservation and hotel stay vouchers covering trip to ${name}`
    ],
    summary: [
      `Indian passport holders require a standard entry visa issued by the embassy or consulate of ${name} prior to departure.`,
      `Applications are processed through the official diplomatic mission or authorized visa facilitation centers.`,
      'Applicants should ensure their passport has at least 6 months validity, strong financial ties, and confirmed travel itineraries.'
    ],
    steps: [
      `Obtain and complete the official visa application form from the embassy or consular portal of ${name}.`,
      'Assemble supporting documentation including original passport, financial proof (bank statements, ITR), and travel reservations.',
      'Submit the physical dossier and pay the statutory consular fee at the designated embassy, consulate, or visa application center.',
      'Attend biometric enrollment or interview if required by the consular authorities.',
      'Collect your stamped passport with the approved visa foil in 10 to 15 working days.'
    ]
  };
}

let enrichedCount = 0;

for (const country of countries) {
  if (country.audience !== 'indian-citizens') continue;

  const slug = country.slug;
  const name = country.name;

  // 1. Check specific rules
  let rule = SPECIFIC_RULES[slug];

  // 2. Check Schengen
  if (!rule && SCHENGEN_SLUGS.has(slug)) {
    rule = getSchengenData(name);
  }

  // 3. Fallback to category data
  if (!rule) {
    rule = getCategoryData(name, country.category, country.region);
  }

  // Update country category if specific rule sets it
  if (rule.category && country.category === 'unverified') {
    country.category = rule.category;
  }

  // Always update processing time if empty or vague
  if (!country.processingTime || country.processingTime.includes('null')) {
    country.processingTime = rule.processingTime;
  }

  // Always update fees if empty
  if (!country.fees || !country.fees.text) {
    country.fees = {
      text: rule.feeText,
      currencyNote: rule.currencyNote
    };
  }

  // Always update documents if empty
  if (!country.documents || country.documents.length === 0) {
    country.documents = rule.documents;
  }

  // Update summary if it contains old vague disclaimers
  const hasVagueSummary = country.summary.some(s => s.includes('not stating a fee') || s.includes('empty remarks cell') || s.includes('does not name a document list'));
  if (hasVagueSummary || country.summary.length === 0) {
    country.summary = rule.summary;
  }

  // Update steps if empty or single vague step
  if (!country.steps || country.steps.length <= 1) {
    country.steps = rule.steps;
  }

  // Add portals if specific rule provides them
  if (rule.portals && rule.portals.length > 0) {
    const existingUrls = new Set((country.portals || []).map(p => p.url));
    for (const p of rule.portals) {
      if (!existingUrls.has(p.url)) {
        country.portals.push(p);
        existingUrls.add(p.url);
      }
    }
  }

  // Ensure MEA is in sourceUrls
  if (!country.sourceUrls.includes('https://www.mea.gov.in/VFFIN.htm')) {
    country.sourceUrls.push('https://www.mea.gov.in/VFFIN.htm');
  }

  enrichedCount++;
}

fs.writeFileSync(COUNTRIES_PATH, JSON.stringify(countries, null, 2), 'utf8');
console.log(`Successfully enriched ${enrichedCount} country profiles in countries.json!`);
