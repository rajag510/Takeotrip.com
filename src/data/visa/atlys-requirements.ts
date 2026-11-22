import { visaPricing } from './pricing.js';

export type AtlysCountryMeta = {
  processingTime: string;
  expectedDays: number;
  govFeeInr: number;
  govFeeLabel: string;
  serviceFeeInr: number;
  gstInr: number;
  totalServiceWithGst: number;
  totalPayableInr: number;
  stayPeriod: string;
  validityPeriod: string;
  entryType: string;
  passportRequirements: string;
  photoSpecifications: string;
  financialRequirements?: string;
  mandatoryDocuments: {
    icon: string;
    title: string;
    subtitle: string;
  }[];
  filable: boolean;
};

const BASE_SERVICE_FEE = visaPricing.serviceFeeInr; // 1999
const BASE_GST = visaPricing.gstInr; // 360
const TOTAL_SERVICE_FEE = visaPricing.totalServiceWithGst; // 2359

export const ATLYS_COUNTRY_DATA: Record<string, Partial<AtlysCountryMeta>> = {
  'united-arab-emirates': {
    processingTime: '24–48 Hours',
    expectedDays: 2,
    govFeeInr: 5383,
    govFeeLabel: 'AED 210 (approx. ₹5,383)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 5383 + TOTAL_SERVICE_FEE, // ₹7,742
    stayPeriod: '30 Days',
    validityPeriod: '60 Days from issue',
    entryType: 'Single Entry',
    passportRequirements: 'Original passport valid for at least 6 months from arrival date with minimum 2 blank pages.',
    photoSpecifications: 'Recent colored photograph (35x45mm) on plain white background, 80% face view, neutral expression, no eyeglasses.',
    financialRequirements: 'Not required for 30-day single entry tourist visa. 5-year visa requires $4,000 bank balance.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page', subtitle: 'Clear color scan of first and last page' },
      { icon: '📸', title: 'Passport Photograph', subtitle: '35x45mm white background, 80% face' },
      { icon: '✈️', title: 'Return Flight Ticket', subtitle: 'Confirmed return flight from UAE' },
      { icon: '🏨', title: 'Hotel Booking', subtitle: 'Accommodation proof or sponsor letter' }
    ],
    filable: true,
  },
  'vietnam': {
    processingTime: '3 Working Days',
    expectedDays: 3,
    govFeeInr: 2353,
    govFeeLabel: '$25 USD (approx. ₹2,353)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 2353 + TOTAL_SERVICE_FEE, // ₹4,712
    stayPeriod: '30 Days',
    validityPeriod: '30 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport valid for at least 6 months beyond intended stay with at least 2 blank pages.',
    photoSpecifications: 'Recent 4x6 cm or 35x45mm digital photo, white background, looking directly into the camera, no glasses or hats.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Clear color JPG/PNG of passport details' },
      { icon: '📸', title: 'Digital Portrait Photo', subtitle: 'Recent passport photo on white background' },
      { icon: '✈️', title: 'Flight Details', subtitle: 'Designated entry & exit airport/port' }
    ],
    filable: true,
  },
  'indonesia': {
    processingTime: '24 Hours',
    expectedDays: 1,
    govFeeInr: 2596,
    govFeeLabel: 'Rp 500,000 (approx. ₹2,596)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 2596 + TOTAL_SERVICE_FEE, // ₹4,955
    stayPeriod: '30 Days (Extendable for 30 days)',
    validityPeriod: '90 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport valid for minimum 6 months from date of entry with minimum 2 blank pages.',
    photoSpecifications: 'Passport-style color photo on plain background (JPG/PNG format).',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Scan', subtitle: 'Color copy of biographical page' },
      { icon: '📸', title: 'Applicant Photograph', subtitle: 'Clear front-facing digital photo' },
      { icon: '✈️', title: 'Return Flight Ticket', subtitle: 'Proof of onward travel from Indonesia' }
    ],
    filable: true,
  },
  'thailand': {
    processingTime: 'Instant / 3-5 Working Days',
    expectedDays: 3,
    govFeeInr: 0,
    govFeeLabel: '₹0 (60D Exemption) / ₹3,000 (TR)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: TOTAL_SERVICE_FEE, // ₹2,359 for exemption filing assistance or +3000 for TR
    stayPeriod: '60 Days',
    validityPeriod: '60 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Valid ordinary Indian passport with at least 6 months remaining validity.',
    photoSpecifications: '35x45mm color photo on white background, 80% face coverage, taken within last 6 months.',
    financialRequirements: 'Immigration may request proof of funds (20,000 THB per person / 40,000 THB per family).',
    mandatoryDocuments: [
      { icon: '📘', title: 'Valid Passport', subtitle: 'Minimum 6 months validity from entry' },
      { icon: '✈️', title: 'Return Flight Booking', subtitle: 'Confirmed flight ticket departing within 60 days' },
      { icon: '🏨', title: 'Hotel / Stay Voucher', subtitle: 'Proof of accommodation in Thailand' },
      { icon: '📸', title: 'Photograph (for TR visa)', subtitle: '35x45mm photo on white background' }
    ],
    filable: true,
  },
  'malaysia': {
    processingTime: '24 Hours (MDAC)',
    expectedDays: 1,
    govFeeInr: 0,
    govFeeLabel: '₹0 (30-Day Visa Waiver)',
    serviceFeeInr: 999,
    gstInr: 180,
    totalServiceWithGst: 1179,
    totalPayableInr: 1179,
    stayPeriod: '30 Days',
    validityPeriod: '30 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport with at least 6 months validity on the date of entry into Malaysia.',
    photoSpecifications: 'Recent colored passport photograph for registration.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Valid Passport', subtitle: '6 months minimum validity' },
      { icon: '📝', title: 'MDAC Digital Card', subtitle: 'Malaysia Digital Arrival Card registration' },
      { icon: '✈️', title: 'Confirmed Return Flight', subtitle: 'Flight out of Malaysia within 30 days' },
      { icon: '🏨', title: 'Hotel Confirmation', subtitle: 'Confirmed hotel stay booking' }
    ],
    filable: true,
  },
  'cambodia': {
    processingTime: '3 Working Days',
    expectedDays: 3,
    govFeeInr: 3388,
    govFeeLabel: '$36 USD (approx. ₹3,388)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 3388 + TOTAL_SERVICE_FEE, // ₹5,747
    stayPeriod: '30 Days',
    validityPeriod: '90 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport with at least 6 months validity upon arrival in Cambodia.',
    photoSpecifications: 'Digital photo in JPG or PNG format, white background, without headgear or tinted glasses.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page', subtitle: 'Clear colored scan of passport' },
      { icon: '📸', title: 'Digital Photograph', subtitle: 'Recent photo taken on white background' },
      { icon: '✈️', title: 'Travel Details', subtitle: 'Entry port and accommodation in Cambodia' }
    ],
    filable: true,
  },
  'philippines': {
    processingTime: '5–7 Working Days',
    expectedDays: 6,
    govFeeInr: 2840,
    govFeeLabel: '₹0 (14-Day Waiver) / ₹2,840 (9a)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 2840 + TOTAL_SERVICE_FEE,
    stayPeriod: '14–30 Days',
    validityPeriod: '90 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport valid for minimum 6 months beyond intended stay.',
    photoSpecifications: '2x2 inch colored photo with white background, front view.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Copy', subtitle: 'Bio page copy with 6m validity' },
      { icon: '✈️', title: 'Confirmed Flights', subtitle: 'Round-trip airline tickets' },
      { icon: '🏨', title: 'Hotel Voucher', subtitle: 'Confirmed stay arrangements' }
    ],
    filable: true,
  },
  'singapore': {
    processingTime: '3–5 Working Days',
    expectedDays: 4,
    govFeeInr: 1920,
    govFeeLabel: '30 SGD (approx. ₹1,920)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 1920 + TOTAL_SERVICE_FEE, // ₹4,279
    stayPeriod: '30 Days',
    validityPeriod: '30–60 Days',
    entryType: 'Single or Multiple Entry',
    passportRequirements: 'Passport with at least 6 months validity from intended date of entry into Singapore.',
    photoSpecifications: '35x45mm matte finish photograph, plain white background, 80% face coverage, no borders.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Copy', subtitle: 'Bio page copy valid for 6 months' },
      { icon: '📸', title: 'Passport Photograph', subtitle: '35x45mm matte finish, white background' },
      { icon: '✈️', title: 'Round-trip Flights', subtitle: 'Confirmed return flight tickets' },
      { icon: '🏨', title: 'Hotel Booking', subtitle: 'Confirmed Singapore hotel reservation' },
      { icon: '📝', title: 'Form 14A', subtitle: 'Completed Singapore visa application form' }
    ],
    filable: false,
  },
  'sri-lanka': {
    processingTime: '24–48 Hours',
    expectedDays: 2,
    govFeeInr: 4707,
    govFeeLabel: '$50 USD (approx. ₹4,707)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 4707 + TOTAL_SERVICE_FEE,
    stayPeriod: '30 Days',
    validityPeriod: '180 Days',
    entryType: 'Double Entry',
    passportRequirements: 'Valid passport with at least 6 months validity from date of arrival.',
    photoSpecifications: 'Standard digital passport photograph.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page', subtitle: 'Minimum 6 months validity' },
      { icon: '✈️', title: 'Return Flight Ticket', subtitle: 'Confirmed outbound flight' }
    ],
    filable: false,
  },
  'georgia': {
    processingTime: '5 Working Days',
    expectedDays: 5,
    govFeeInr: 1883,
    govFeeLabel: '$20 USD (approx. ₹1,883)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 1883 + TOTAL_SERVICE_FEE,
    stayPeriod: '30 Days',
    validityPeriod: '120 Days',
    entryType: 'Multiple Entry',
    passportRequirements: 'Passport valid for at least 3 months beyond intended visa validity.',
    photoSpecifications: 'Digital photograph conforming to ICAO standards (35x45mm).',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Scan', subtitle: 'Clear color scan of biodata page' },
      { icon: '📸', title: 'Digital Photo', subtitle: 'ICAO standard passport photo' },
      { icon: '🏨', title: 'Proof of Accommodation', subtitle: 'Hotel booking or invitation' },
      { icon: '🛡️', title: 'Travel Medical Insurance', subtitle: 'Mandatory coverage for Georgia' }
    ],
    filable: false,
  },
  'azerbaijan': {
    processingTime: '3 Working Days (or 3h Express)',
    expectedDays: 3,
    govFeeInr: 2447,
    govFeeLabel: '$26 USD (approx. ₹2,447)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 2447 + TOTAL_SERVICE_FEE,
    stayPeriod: '30 Days',
    validityPeriod: '90 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport validity must exceed visa expiration date by at least 3 months.',
    photoSpecifications: 'High-resolution digital photo on white background.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Scan', subtitle: 'Color copy of information page' },
      { icon: '🏨', title: 'Hotel Reservation', subtitle: 'Confirmed hotel stay address in Baku' }
    ],
    filable: false,
  },
  'turkey': {
    processingTime: '24 Hours',
    expectedDays: 1,
    govFeeInr: 4707,
    govFeeLabel: '$50 USD (approx. ₹4,707)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 4707 + TOTAL_SERVICE_FEE,
    stayPeriod: '30 Days',
    validityPeriod: '180 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Indian passport valid for at least 6 months with valid US/UK/Schengen/Ireland visa or residence permit.',
    photoSpecifications: 'Passport-sized digital photograph.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page', subtitle: 'Minimum 6 months validity' },
      { icon: '🛂', title: 'Supporting Visa', subtitle: 'Valid US, UK, Schengen, or Ireland visa' },
      { icon: '✈️', title: 'Return Flight Ticket', subtitle: 'Confirmed airline booking' }
    ],
    filable: false,
  },
  'united-kingdom': {
    processingTime: '3 Weeks (5 Days Priority)',
    expectedDays: 15,
    govFeeInr: 13840,
    govFeeLabel: '£127 (approx. ₹13,840)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 13840 + 4719,
    stayPeriod: 'Up to 180 Days',
    validityPeriod: '6 Months',
    entryType: 'Multiple Entry',
    passportRequirements: 'Passport with at least 6 months validity and minimum 2 blank pages.',
    photoSpecifications: 'Passport photo meeting UKVI standards, light background, no headwear.',
    financialRequirements: '6 months bank statements, ITR documents, salary slips, and employment letter.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Current Passport', subtitle: 'Plus previous passports if available' },
      { icon: '💼', title: 'Employment & Income Proof', subtitle: 'Salary slips & employer letter' },
      { icon: '💳', title: 'Bank Statements', subtitle: 'Past 6 months stamped bank statements' },
      { icon: '📅', title: 'Detailed Itinerary', subtitle: 'Day-to-day UK trip plans' }
    ],
    filable: false,
  },
  'schengen': {
    processingTime: '15 Working Days',
    expectedDays: 15,
    govFeeInr: 8280,
    govFeeLabel: '€90 (approx. ₹8,280)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 8280 + 4719,
    stayPeriod: 'Up to 90 Days',
    validityPeriod: 'Up to 180 Days',
    entryType: 'Single or Multiple Entry',
    passportRequirements: 'Passport issued within last 10 years, valid for at least 3 months beyond departure from Schengen, 2 blank pages.',
    photoSpecifications: '35x45mm biometric photo, light grey background, 80% face view, strictly no spectacles.',
    financialRequirements: 'Past 3-6 months personal bank statements, ITR acknowledgments (last 2-3 years), payslips.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Original Passport', subtitle: 'With copies of past visas' },
      { icon: '📸', title: 'Biometric Photos', subtitle: 'Two 35x45mm photographs' },
      { icon: '🛡️', title: 'Schengen Travel Insurance', subtitle: 'Minimum €30,000 medical coverage' },
      { icon: '✈️', title: 'Flight Reservations', subtitle: 'Complete round-trip itinerary' },
      { icon: '🏨', title: 'Hotel Bookings', subtitle: 'Covering entire stay in Schengen zone' },
      { icon: '💼', title: 'Financial Proof', subtitle: 'Bank statements & tax returns' }
    ],
    filable: false,
  },
  'united-states': {
    processingTime: '7–10 Working Days (Post-Interview)',
    expectedDays: 10,
    govFeeInr: 15725,
    govFeeLabel: '$185 USD MRV Fee (approx. ₹15,725)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 15725 + 4719, // ₹20,444
    stayPeriod: 'Up to 180 Days (6 Months)',
    validityPeriod: 'Up to 10 Years',
    entryType: 'Multiple Entry',
    passportRequirements: 'Original Indian passport valid for at least 6 months beyond intended stay in the US, with minimum 2 blank pages. All prior passports required.',
    photoSpecifications: '2x2 inches (51x51 mm) square photograph on plain white background, full face forward, neutral expression, strictly NO eyeglasses, taken within last 6 months.',
    financialRequirements: 'Past 6 months stamped bank statements, 3 years ITR-V acknowledgments, salary slips, employer NOC/leave letter, and property/asset ties.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Valid Passport (Current & Old)', subtitle: '6 months validity beyond US stay' },
      { icon: '📝', title: 'DS-160 Confirmation Barcode', subtitle: 'Completed CEAC online application page' },
      { icon: '💳', title: 'MRV Fee Payment Receipt', subtitle: 'Official $185 USD fee confirmation' },
      { icon: '📅', title: 'Appointment Letter', subtitle: 'VAC Biometrics & Consular interview slip' },
      { icon: '📸', title: '2x2 Inch US Photo', subtitle: '51x51mm white background, no glasses' },
      { icon: '💼', title: 'Financial Solvency Proof', subtitle: '6m bank statements & 3yr ITR-V' },
      { icon: '✈️', title: 'Trip Itinerary & US Contact', subtitle: 'Hotel booking or US host invitation' }
    ],
    filable: false,
  },
  'canada': {
    processingTime: '25–35 Working Days',
    expectedDays: 25,
    govFeeInr: 11470,
    govFeeLabel: '$185 CAD Fee + Biometrics (approx. ₹11,470)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 11470 + 4719,
    stayPeriod: 'Up to 6 Months per entry',
    validityPeriod: 'Up to 10 Years (or passport expiry)',
    entryType: 'Multiple Entry',
    passportRequirements: 'Passport with at least 6 months remaining validity beyond intended departure from Canada, with at least 2 blank pages.',
    photoSpecifications: 'Digital photograph 35x45mm, plain white background, neutral expression, frame size between 31mm and 36mm from chin to crown.',
    financialRequirements: 'Past 6 months stamped bank statements, 3 years ITR, payslips, employment letter, and proof of funds ($10,000+ CAD recommended).',
    mandatoryDocuments: [
      { icon: '📘', title: 'Original Passport', subtitle: 'Plus previous passports showing travel' },
      { icon: '📝', title: 'IRCC Application Forms', subtitle: 'IMM 5257 Application & IMM 5645 Family' },
      { icon: '💳', title: 'Fee & Biometrics Receipt', subtitle: '$100 CAD Visa + $85 CAD Biometrics' },
      { icon: '📸', title: 'Digital Photo (35x45mm)', subtitle: 'Meeting IRCC strict specifications' },
      { icon: '💼', title: 'Financial Proof', subtitle: '6m bank statements, ITR & salary slips' },
      { icon: '🏨', title: 'Itinerary & Accommodation', subtitle: 'Flight booking and hotel or host invitation' }
    ],
    filable: false,
  },
  'australia': {
    processingTime: '15–20 Working Days',
    expectedDays: 18,
    govFeeInr: 10850,
    govFeeLabel: '195 AUD (approx. ₹10,850)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 10850 + 4719,
    stayPeriod: '3, 6, or 12 Months',
    validityPeriod: 'Up to 1 Year (or 3 Years for frequent travelers)',
    entryType: 'Multiple Entry',
    passportRequirements: 'Valid Indian passport with at least 6 months validity from intended date of arrival in Australia.',
    photoSpecifications: 'Passport-sized digital photograph (35x45mm) on plain background, recent.',
    financialRequirements: 'Past 6 months stamped bank statements, Form 16 / 3 years ITR, employment letter, payslips.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Color scan of first & last page' },
      { icon: '🆔', title: 'National Identity Proof', subtitle: 'Aadhaar Card or PAN card' },
      { icon: '💼', title: 'Employment & Income', subtitle: 'Salary slips, employer NOC, ITR' },
      { icon: '💳', title: 'Bank Statements', subtitle: '6 months stamped bank balance proof' },
      { icon: '📅', title: 'Planned Travel Itinerary', subtitle: 'Day-to-day tourist activities' }
    ],
    filable: false,
  },
  'japan': {
    processingTime: '5 Working Days',
    expectedDays: 5,
    govFeeInr: 1700,
    govFeeLabel: '¥3,000 JPY (approx. ₹1,700)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 1700 + TOTAL_SERVICE_FEE,
    stayPeriod: 'Up to 90 Days (Standard 15 or 30 Days)',
    validityPeriod: '3 Months (Single) / 3–5 Years (Multiple)',
    entryType: 'Single or Multiple Entry',
    passportRequirements: 'Passport valid for minimum 6 months with at least 2 blank pages.',
    photoSpecifications: '45x35mm photograph taken within last 6 months on plain white background.',
    financialRequirements: 'Bank balance certificate, 6 months bank statements, and latest ITR-V acknowledgment.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Original Passport', subtitle: 'Valid 6m with 2 blank pages' },
      { icon: '📝', title: 'Visa Application Form', subtitle: 'Signed application form with photo' },
      { icon: '📅', title: 'Schedule of Stay', subtitle: 'Daily travel itinerary in Japan' },
      { icon: '✈️', title: 'Flight & Hotel Bookings', subtitle: 'Confirmed round-trip reservations' },
      { icon: '💳', title: 'Bank Certificate & ITR', subtitle: 'Proof of economic capability' }
    ],
    filable: false,
  },
  'russia': {
    processingTime: '4 Calendar Days',
    expectedDays: 4,
    govFeeInr: 4400,
    govFeeLabel: '$52 USD (approx. ₹4,400)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 4400 + TOTAL_SERVICE_FEE,
    stayPeriod: '16 Days',
    validityPeriod: '60 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Passport valid for at least 6 months with machine-readable zone.',
    photoSpecifications: 'Digital photo meeting ICAO standards, white background.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Color copy of biographical page' },
      { icon: '📸', title: 'Digital Photo', subtitle: 'ICAO standard passport photo' },
      { icon: '🛡️', title: 'Medical Insurance', subtitle: 'Mandatory coverage for Russia' }
    ],
    filable: false,
  },
  'china': {
    processingTime: '4 Working Days (Express: 2-3 Days)',
    expectedDays: 4,
    govFeeInr: 8284,
    govFeeLabel: '₹3,800 Embassy + ₹4,484 CVASC (approx. ₹8,284)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 8284 + 4719,
    stayPeriod: '30 Days',
    validityPeriod: '90 Days',
    entryType: 'Single Entry',
    passportRequirements: 'Original passport valid for at least 6 months with at least 2 blank visa pages.',
    photoSpecifications: '33x48mm colored photograph with white background, no jewelry or headwear.',
    financialRequirements: 'Past 6 months bank statements with minimum ₹1.5 Lakhs balance.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Original Passport', subtitle: 'Valid 6m with 2 blank pages' },
      { icon: '📝', title: 'Completed COVA Form', subtitle: 'Online visa application form' },
      { icon: '✈️', title: 'Flight Tickets', subtitle: 'Round-trip air ticket booking' },
      { icon: '🏨', title: 'Hotel Reservation', subtitle: 'Or invitation letter from China' }
    ],
    filable: false,
  },
  'south-korea': {
    processingTime: '7–10 Working Days',
    expectedDays: 8,
    govFeeInr: 4780,
    govFeeLabel: '$40 USD + KVAC Fee (approx. ₹4,780)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 4780 + TOTAL_SERVICE_FEE,
    stayPeriod: 'Up to 90 Days',
    validityPeriod: '90 Days (Single) / 5 Years (Multiple)',
    entryType: 'Single or Multiple Entry',
    passportRequirements: 'Passport valid for at least 6 months from arrival date.',
    photoSpecifications: '35x45mm color photo on white background, taken within 6 months.',
    financialRequirements: 'Past 6 months stamped bank statements and last 2 years ITR-V acknowledgments.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Original Passport', subtitle: 'Valid for min 6 months' },
      { icon: '📝', title: 'Visa Application Form', subtitle: 'Completed application with photo' },
      { icon: '💳', title: 'Financial Documents', subtitle: '6m bank statements & 2yr ITR' },
      { icon: '🏨', title: 'Flight & Hotel Bookings', subtitle: 'Confirmed travel reservations' }
    ],
    filable: false,
  },
  'new-zealand': {
    processingTime: '20–25 Working Days',
    expectedDays: 20,
    govFeeInr: 17500,
    govFeeLabel: '$341 NZD including IVL (approx. ₹17,500)',
    serviceFeeInr: 3999,
    gstInr: 720,
    totalServiceWithGst: 4719,
    totalPayableInr: 17500 + 4719,
    stayPeriod: 'Up to 9 Months',
    validityPeriod: 'Up to 18 Months',
    entryType: 'Multiple Entry',
    passportRequirements: 'Passport valid for at least 3 months beyond departure date from New Zealand.',
    photoSpecifications: 'Recent digital passport photograph (500KB to 10MB JPG/PNG).',
    financialRequirements: 'Proof of sufficient funds ($1,000 NZD per month of stay or $400 NZD if accommodation prepaid).',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Color copy of information pages' },
      { icon: '💳', title: 'Financial Solvency Proof', subtitle: 'Bank statements & payslips' },
      { icon: '✈️', title: 'Return Flight Ticket', subtitle: 'Proof of outward travel from NZ' },
      { icon: '💼', title: 'Employment & Leave Letter', subtitle: 'Employer sanction letter' }
    ],
    filable: false,
  },
  'saudi-arabia': {
    processingTime: 'Instant / 24–48 Hours',
    expectedDays: 1,
    govFeeInr: 8900,
    govFeeLabel: 'SAR 395 incl. Insurance (approx. ₹8,900)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 8900 + TOTAL_SERVICE_FEE,
    stayPeriod: 'Up to 90 Days',
    validityPeriod: '1 Year',
    entryType: 'Multiple Entry',
    passportRequirements: 'Passport valid for at least 6 months with 2 blank pages.',
    photoSpecifications: 'Digital photo 200x200 pixels or standard passport photo.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Valid min 6 months' },
      { icon: '📸', title: 'Digital Passport Photo', subtitle: 'White background portrait' },
      { icon: '✈️', title: 'Flight Booking Details', subtitle: 'Confirmed airline itinerary' },
      { icon: '🛡️', title: 'Mandatory Health Insurance', subtitle: 'Included automatically in visa fee' }
    ],
    filable: false,
  },
  'qatar': {
    processingTime: 'Instant on Arrival',
    expectedDays: 0,
    govFeeInr: 0,
    govFeeLabel: 'QAR 0 (Free 30-Day Visa Waiver)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: TOTAL_SERVICE_FEE,
    stayPeriod: '30 Days (Extendable by 30 days)',
    validityPeriod: '30 Days upon arrival',
    entryType: 'Multiple Entry',
    passportRequirements: 'Passport valid for minimum 6 months from arrival date.',
    photoSpecifications: 'Standard passport photograph if applying via Hayya portal.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Valid Indian Passport', subtitle: 'Minimum 6 months validity' },
      { icon: '✈️', title: 'Confirmed Return Flight', subtitle: 'Airline booking departing Qatar' },
      { icon: '🏨', title: 'Discover Qatar Hotel Booking', subtitle: 'Mandatory hotel booked via Discover Qatar' },
      { icon: '💳', title: 'Payment Card', subtitle: 'Valid international credit/debit card' }
    ],
    filable: false,
  },
  'oman': {
    processingTime: 'Instant / 24–48 Hours',
    expectedDays: 1,
    govFeeInr: 0,
    govFeeLabel: '₹0 (14-Day Free Entry) / 20 OMR (30-Day eVisa)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: TOTAL_SERVICE_FEE,
    stayPeriod: '14 Days (Free) / 30 Days (eVisa)',
    validityPeriod: '30 Days from issue',
    entryType: 'Single Entry',
    passportRequirements: 'Passport valid for at least 6 months from entry date.',
    photoSpecifications: 'Digital passport photograph on white background.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Valid Indian Passport', subtitle: 'Min 6 months validity' },
      { icon: '✈️', title: 'Return Flight Booking', subtitle: 'Outward journey ticket' },
      { icon: '🏨', title: 'Confirmed Hotel Booking', subtitle: 'Hotel accommodation in Oman' },
      { icon: '🛡️', title: 'Travel Health Insurance', subtitle: 'Mandatory coverage' }
    ],
    filable: false,
  },
  'kenya': {
    processingTime: '72 Hours (3 Working Days)',
    expectedDays: 3,
    govFeeInr: 2900,
    govFeeLabel: '$34 USD eTA Fee (approx. ₹2,900)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 2900 + TOTAL_SERVICE_FEE,
    stayPeriod: 'Up to 90 Days',
    validityPeriod: 'Single Trip (entry within 3 months)',
    entryType: 'Single Entry',
    passportRequirements: 'Passport with at least 6 months validity and at least 1 blank page.',
    photoSpecifications: 'Selfie or passport-type digital photo taken on clear background.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Color copy of first page' },
      { icon: '📸', title: 'Applicant Digital Photo', subtitle: 'Recent photo or selfie' },
      { icon: '✈️', title: 'Confirmed Return Flight', subtitle: 'Proof of onward travel' },
      { icon: '🏨', title: 'Accommodation Booking', subtitle: 'Hotel voucher or host letter' }
    ],
    filable: false,
  },
  'egypt': {
    processingTime: '5–7 Working Days',
    expectedDays: 5,
    govFeeInr: 2150,
    govFeeLabel: '$25 USD (approx. ₹2,150)',
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: 2150 + TOTAL_SERVICE_FEE,
    stayPeriod: '30 Days',
    validityPeriod: '90 Days (Single Entry)',
    entryType: 'Single Entry',
    passportRequirements: 'Passport valid for at least 6 months from arrival date.',
    photoSpecifications: 'Digital passport-style photo.',
    mandatoryDocuments: [
      { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Clear color copy' },
      { icon: '🏨', title: 'Hotel Booking Confirmation', subtitle: 'Accommodation details' },
      { icon: '✈️', title: 'Flight Itinerary', subtitle: 'Round-trip air ticket' },
      { icon: '🛂', title: 'Supporting Visa (if VoA)', subtitle: 'Valid US, UK, Schengen, or Gulf visa' }
    ],
    filable: false,
  }
};

const SCHENGEN_SLUGS = new Set([
  'france', 'germany', 'switzerland', 'italy', 'spain', 'netherlands', 'austria',
  'belgium', 'czech-republic', 'denmark', 'finland', 'greece', 'hungary', 'iceland',
  'luxembourg', 'malta', 'norway', 'poland', 'portugal', 'slovakia', 'slovenia', 'sweden'
]);

/**
 * Returns complete Atlys-style metadata for any country slug.
 * If the country is not customized above, provides smart defaults from research.
 */
export function getAtlysMeta(slug: string, name: string, category: string): AtlysCountryMeta {
  let custom = ATLYS_COUNTRY_DATA[slug];

  // If this country is a Schengen member, inherit Schengen consular rules
  if (!custom && SCHENGEN_SLUGS.has(slug)) {
    custom = {
      ...ATLYS_COUNTRY_DATA['schengen'],
      mandatoryDocuments: [
        { icon: '📘', title: 'Original Passport', subtitle: 'Valid 3+ months past Schengen trip' },
        { icon: '📸', title: 'Biometric Photos', subtitle: 'Two 35x45mm photos, light grey background' },
        { icon: '🛡️', title: 'Schengen Travel Insurance', subtitle: 'Minimum €30,000 medical coverage' },
        { icon: '✈️', title: 'Flight Reservations', subtitle: 'Complete round-trip itinerary' },
        { icon: '🏨', title: `${name} Hotel Bookings`, subtitle: `Covering entire stay in ${name}` },
        { icon: '💼', title: 'Financial Solvency Proof', subtitle: '6m bank statements & 3yr ITR-V' }
      ]
    };
  }
  if (custom && custom.govFeeInr !== undefined) {
    return {
      processingTime: custom.processingTime || '3–5 Working Days',
      expectedDays: custom.expectedDays || 4,
      govFeeInr: custom.govFeeInr,
      govFeeLabel: custom.govFeeLabel || `₹${custom.govFeeInr.toLocaleString('en-IN')}`,
      serviceFeeInr: custom.serviceFeeInr || BASE_SERVICE_FEE,
      gstInr: custom.gstInr || BASE_GST,
      totalServiceWithGst: custom.totalServiceWithGst || TOTAL_SERVICE_FEE,
      totalPayableInr: custom.totalPayableInr || (custom.govFeeInr + TOTAL_SERVICE_FEE),
      stayPeriod: custom.stayPeriod || '30 Days',
      validityPeriod: custom.validityPeriod || '60 Days',
      entryType: custom.entryType || 'Single Entry',
      passportRequirements: custom.passportRequirements || 'Passport must be valid for at least 6 months with 2 blank pages.',
      photoSpecifications: custom.photoSpecifications || 'Recent 35x45mm photograph on white background, 80% face coverage.',
      financialRequirements: custom.financialRequirements,
      mandatoryDocuments: custom.mandatoryDocuments || [
        { icon: '📘', title: 'Passport Bio Page Scan', subtitle: 'Valid for minimum 6 months' },
        { icon: '📸', title: 'Passport Photograph', subtitle: 'White background, neutral expression' },
        { icon: '✈️', title: 'Return Flight Booking', subtitle: 'Confirmed ticket from destination' },
        { icon: '🏨', title: 'Accommodation Proof', subtitle: 'Hotel booking or invitation letter' }
      ],
      filable: custom.filable ?? false,
    };
  }

  // Intelligent Category-based Defaults for all 198 global destinations
  let processingTime = '10–15 Working Days (Consular Turnaround)';
  let expectedDays = 12;
  let govFeeInr = 6500;
  let govFeeLabel = 'Consular Embassy Fee (approx. ₹6,500)';
  let stayPeriod = '30–90 Days';
  let validityPeriod = 'Up to 180 Days';
  let entryType = 'Single or Multiple Entry';

  if (category === 'visa-free') {
    processingTime = 'Instant (Visa-Free at Border)';
    expectedDays = 0;
    govFeeInr = 0;
    govFeeLabel = '₹0 (Visa-Free Entry)';
    stayPeriod = '14–90 Days';
    validityPeriod = 'Duration of stay';
    entryType = 'Single Entry';
  } else if (category === 'visa-on-arrival') {
    processingTime = 'Instant at Airport VoA Counter';
    expectedDays = 1;
    govFeeInr = 2500;
    govFeeLabel = 'Official VoA Counter Fee (approx. ₹2,500)';
    stayPeriod = '30 Days (Extendable)';
    validityPeriod = 'Single trip';
    entryType = 'Single Entry';
  } else if (category === 'e-visa') {
    processingTime = '24–72 Hours (1–3 Working Days)';
    expectedDays = 3;
    govFeeInr = 3500;
    govFeeLabel = 'Official Portal Fee (approx. ₹3,500)';
    stayPeriod = '30 Days';
    validityPeriod = '90 Days';
    entryType = 'Single Entry';
  } else if (category === 'conditional') {
    processingTime = 'Instant / 24–48 Hours';
    expectedDays = 1;
    govFeeInr = 2500;
    govFeeLabel = 'Conditional / Transit Fee';
    stayPeriod = '14–30 Days';
    validityPeriod = 'Single trip';
    entryType = 'Single Entry';
  }

  const financialRequirements = category === 'visa-free'
    ? 'No advance bank statements required. Border immigration may verify foreign currency cash or active international cards for daily expenses.'
    : category === 'visa-on-arrival'
    ? 'Proof of sufficient subsistence funds (approx. $50 USD per day of stay in cash or international card).'
    : category === 'e-visa'
    ? 'Valid international credit/debit card for online portal payment and subsistence funds during travel.'
    : 'Past 6 months stamped original bank statements, latest 2–3 years ITR-V acknowledgments, salary slips, or business registration proof.';

  return {
    processingTime,
    expectedDays,
    govFeeInr,
    govFeeLabel,
    serviceFeeInr: BASE_SERVICE_FEE,
    gstInr: BASE_GST,
    totalServiceWithGst: TOTAL_SERVICE_FEE,
    totalPayableInr: govFeeInr + TOTAL_SERVICE_FEE,
    stayPeriod,
    validityPeriod,
    entryType,
    passportRequirements: `Ordinary Indian passport valid for minimum 6 months beyond intended travel date to ${name}, with at least 2 consecutive blank visa pages.`,
    photoSpecifications: 'Recent colored photograph (35x45mm) on plain white background, 80% face view, neutral facial expression, no tinted spectacles.',
    financialRequirements,
    mandatoryDocuments: [
      { icon: '📘', title: 'Original Indian Passport', subtitle: 'Valid min 6 months beyond travel, 2 blank pages' },
      { icon: '📸', title: 'Passport Photograph', subtitle: 'Recent 35x45mm photo on white background' },
      { icon: '✈️', title: 'Confirmed Flight Bookings', subtitle: 'Round-trip or onward travel ticket' },
      { icon: '🏨', title: 'Hotel / Stay Accommodation', subtitle: `Confirmed hotel reservations in ${name}` },
      ...(category === 'visa-required' || category === 'unverified' ? [
        { icon: '💼', title: 'Financial Solvency Proof', subtitle: '6m bank statements & 2-3yr ITR-V' }
      ] : [])
    ],
    filable: false,
  };
}

/**
 * Calculates delivery target date based on expected turnaround days
 */
export function getExpectedDeliveryDate(days: number = 3): string {
  const target = new Date();
  target.setDate(target.getDate() + Math.max(1, days));
  return target.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}
