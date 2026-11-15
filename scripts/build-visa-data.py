#!/usr/bin/env python3
"""Build src/data/visa/countries.json from sourced notes. Does not invent rules."""
import json
from pathlib import Path

OUT = Path("src/data/visa/countries.json")
VERIFIED = "2026-11-06"
MEA = "https://www.mea.gov.in/VFFIN.htm"

# iso, name, region
RAW = """
AF|Afghanistan|Asia
AL|Albania|Europe
DZ|Algeria|Africa
AD|Andorra|Europe
AO|Angola|Africa
AG|Antigua and Barbuda|Caribbean
AR|Argentina|South America
AM|Armenia|Asia
AU|Australia|Oceania
AT|Austria|Europe
AZ|Azerbaijan|Asia
BS|Bahamas|Caribbean
BH|Bahrain|Middle East
BD|Bangladesh|Asia
BB|Barbados|Caribbean
BY|Belarus|Europe
BE|Belgium|Europe
BZ|Belize|Central America
BJ|Benin|Africa
BT|Bhutan|Asia
BO|Bolivia|South America
BA|Bosnia and Herzegovina|Europe
BW|Botswana|Africa
BR|Brazil|South America
BN|Brunei|Asia
BG|Bulgaria|Europe
BF|Burkina Faso|Africa
BI|Burundi|Africa
CV|Cabo Verde|Africa
KH|Cambodia|Asia
CM|Cameroon|Africa
CA|Canada|North America
CF|Central African Republic|Africa
TD|Chad|Africa
CL|Chile|South America
CN|China|Asia
CO|Colombia|South America
KM|Comoros|Africa
CG|Congo|Africa
CD|Democratic Republic of the Congo|Africa
CR|Costa Rica|Central America
CI|Côte d'Ivoire|Africa
HR|Croatia|Europe
CU|Cuba|Caribbean
CY|Cyprus|Europe
CZ|Czechia|Europe
DK|Denmark|Europe
DJ|Djibouti|Africa
DM|Dominica|Caribbean
DO|Dominican Republic|Caribbean
EC|Ecuador|South America
EG|Egypt|Africa
SV|El Salvador|Central America
GQ|Equatorial Guinea|Africa
ER|Eritrea|Africa
EE|Estonia|Europe
SZ|Eswatini|Africa
ET|Ethiopia|Africa
FJ|Fiji|Oceania
FI|Finland|Europe
FR|France|Europe
GA|Gabon|Africa
GM|Gambia|Africa
GE|Georgia|Asia
DE|Germany|Europe
GH|Ghana|Africa
GR|Greece|Europe
GD|Grenada|Caribbean
GT|Guatemala|Central America
GN|Guinea|Africa
GW|Guinea-Bissau|Africa
GY|Guyana|South America
HT|Haiti|Caribbean
HN|Honduras|Central America
HK|Hong Kong|Asia
HU|Hungary|Europe
IS|Iceland|Europe
IN|India|Asia
ID|Indonesia|Asia
IR|Iran|Middle East
IQ|Iraq|Middle East
IE|Ireland|Europe
IL|Israel|Middle East
IT|Italy|Europe
JM|Jamaica|Caribbean
JP|Japan|Asia
JO|Jordan|Middle East
KZ|Kazakhstan|Asia
KE|Kenya|Africa
KI|Kiribati|Oceania
KW|Kuwait|Middle East
KG|Kyrgyzstan|Asia
LA|Laos|Asia
LV|Latvia|Europe
LB|Lebanon|Middle East
LS|Lesotho|Africa
LR|Liberia|Africa
LY|Libya|Africa
LI|Liechtenstein|Europe
LT|Lithuania|Europe
LU|Luxembourg|Europe
MO|Macau|Asia
MG|Madagascar|Africa
MW|Malawi|Africa
MY|Malaysia|Asia
MV|Maldives|Asia
ML|Mali|Africa
MT|Malta|Europe
MH|Marshall Islands|Oceania
MR|Mauritania|Africa
MU|Mauritius|Africa
MX|Mexico|North America
FM|Micronesia|Oceania
MD|Moldova|Europe
MC|Monaco|Europe
MN|Mongolia|Asia
ME|Montenegro|Europe
MA|Morocco|Africa
MZ|Mozambique|Africa
MM|Myanmar|Asia
NA|Namibia|Africa
NR|Nauru|Oceania
NP|Nepal|Asia
NL|Netherlands|Europe
NZ|New Zealand|Oceania
NI|Nicaragua|Central America
NE|Niger|Africa
NG|Nigeria|Africa
KP|North Korea|Asia
MK|North Macedonia|Europe
NO|Norway|Europe
OM|Oman|Middle East
PK|Pakistan|Asia
PW|Palau|Oceania
PS|Palestine|Middle East
PA|Panama|Central America
PG|Papua New Guinea|Oceania
PY|Paraguay|South America
PE|Peru|South America
PH|Philippines|Asia
PL|Poland|Europe
PT|Portugal|Europe
QA|Qatar|Middle East
RO|Romania|Europe
RU|Russia|Europe
RW|Rwanda|Africa
KN|Saint Kitts and Nevis|Caribbean
LC|Saint Lucia|Caribbean
VC|Saint Vincent and the Grenadines|Caribbean
WS|Samoa|Oceania
SM|San Marino|Europe
ST|São Tomé and Príncipe|Africa
SA|Saudi Arabia|Middle East
SN|Senegal|Africa
RS|Serbia|Europe
SC|Seychelles|Africa
SL|Sierra Leone|Africa
SG|Singapore|Asia
SK|Slovakia|Europe
SI|Slovenia|Europe
SB|Solomon Islands|Oceania
SO|Somalia|Africa
ZA|South Africa|Africa
KR|South Korea|Asia
SS|South Sudan|Africa
ES|Spain|Europe
LK|Sri Lanka|Asia
SD|Sudan|Africa
SR|Suriname|South America
SE|Sweden|Europe
CH|Switzerland|Europe
SY|Syria|Middle East
TW|Taiwan|Asia
TJ|Tajikistan|Asia
TZ|Tanzania|Africa
TH|Thailand|Asia
TL|Timor-Leste|Asia
TG|Togo|Africa
TO|Tonga|Oceania
TT|Trinidad and Tobago|Caribbean
TN|Tunisia|Africa
TR|Turkey|Europe
TM|Turkmenistan|Asia
TV|Tuvalu|Oceania
UG|Uganda|Africa
UA|Ukraine|Europe
AE|United Arab Emirates|Middle East
GB|United Kingdom|Europe
US|United States|North America
UY|Uruguay|South America
UZ|Uzbekistan|Asia
VU|Vanuatu|Oceania
VA|Vatican City|Europe
VE|Venezuela|South America
VN|Vietnam|Asia
YE|Yemen|Middle East
ZM|Zambia|Africa
ZW|Zimbabwe|Africa
""".strip().splitlines()

def slugify(name: str) -> str:
    import re
    s = name.lower().replace("&", " and ")
    s = s.replace("'", "").replace("’", "").replace("ô", "o").replace("é", "e").replace("í", "i").replace("ã", "a").replace("ç", "c")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s

def flag(iso: str) -> str:
    return "".join(chr(0x1F1E6 + ord(c) - 65) for c in iso)

# MEA e-visa list (table 0) — remarks only where the cell had text
EVISA = {
    "AL": "", "AO": "", "AG": "", "AR": "", "AM": "Travel medical insurance is mandatory. MEA also lists a second path that needs a visa or residence permit from a named country, or an invitation plus funds.",
    "AU": "", "AZ": "", "BH": "", "BJ": "", "BW": "", "BF": "",
    "KH": "MEA lists tourist and business e-visa.",
    "CM": "", "CL": "", "CI": "",
    "CU": "MEA states a tourist e-visa is single entry, stay 90 days, extendable for 90 days. Apply at https://evisacuba.cu.",
    "DJ": "", "EG": "", "ET": "MEA states an e-tourist visa generally takes 3 working days, at https://www.evisa.gov.et, and a 30-day visa on arrival is also described for ordinary Indian passports.",
    "GA": "", "GE": "", "GQ": "",
    "HK": "MEA states Indian nationals apply for Pre-Arrival Registration. On success it describes six months' validity, multiple visits, 14 days each stay.",
    "IL": "", "ID": "", "JP": "", "JO": "", "KZ": "",
    "KE": "MEA states that since 5 January 2024 Kenya uses an Electronic Travel Authorization instead of an e-visa, and that it must be applied for and paid for before travel.",
    "KG": "", "LA": "", "MW": "", "MY": "", "MD": "",
    "MR": "MEA marks the e-visa facility with effect from 5 January 2025 and does not add conditions in that cell.",
    "MN": "", "MA": "", "MZ": "", "MM": "", "NA": "",
    "NG": "MEA states the e-visa is for short-term visitors. Long-term or work stays use a regular visa.",
    "NZ": "",
    "OM": "MEA lists, without fees: a 10-day single-entry tourist visit visa (extendable twice, the second time by the DGPCS office); 1-month and 3-month visit visas; employment/investor 2 years; golden visa 10 years for investors; family joining 2 years; business visit 1, 3 or 6 months.",
    "PH": "MEA dates an e-visa facility from 28 October 2024.",
    "GN": "",
    "RU": "MEA states the unified e-visa is single entry, stay up to 16 days including arrival and departure, for private or business visits, tourism, or listed events.",
    "ST": "MEA states 30 days. Tourist and business single-entry fees are each given as 20 euro. Longer stays need a residence permit.",
    "SG": "", "ZA": "",
    "SS": "MEA states a one-month e-visa for business, entry, employment and tourism, extendable for 1 to 12 months.",
    "LK": "MEA describes a tourist double entry for 30 days with a return ticket, extendable up to 6 months on payment; a business double entry on the same pattern; and transit up to 2 days free of charge.",
    "SR": "", "SY": "",
    "TW": "MEA states an e-visa only in two cases: high-end group tours with designated agencies, or business with a recommendation from a Taiwan External Trade Development Council office.",
    "TJ": "", "TZ": "",
    "TH": "MEA says every nationality must register on https://tdac.immigration.go.th, preferably 3 days before arrival.",
    "TG": "MEA states registration on https://voyage.gouv.tg, preferably five days before arrival.",
    "TT": "MEA limits this e-visa row to employment and education.",
    "TR": "MEA states the Turkish e-visa is offered to Indian ordinary passport holders who have a valid visa or residence permit from a Schengen country, the USA, the UK, or Ireland. It states validity of 180 days and that the stay cannot exceed 30 days.",
    "AE": "", "UG": "", "UA": "", "UZ": "", "VN": "",
    "ZM": "MEA states people under 16 cannot apply for an e-visa themselves and must be added to an adult's application.",
}

VISA_FREE = {
    "AO": ("30 days", ""),
    "BB": ("90 days", "MEA states tourist and business, and no extension in the normal case."),
    "BY": ("30 days", "MEA states this is conditional: funds, medical insurance of at least EUR 10,000, a valid multiple EU/Schengen visa with an entry stamp, and a ticket out of Minsk National Airport within 30 days. It also says this visa-free path cannot be used from Moscow airport."),
    "BT": ("No limit stated by MEA", "Bhutan's own immigration site runs an e-permit and lists a contact for Indian, Bangladeshi and Maldivian permits. Confirm the permit step on that site."),
    "DM": ("180 days", ""),
    "CK": ("31 days", ""),
    "DO": ("", "MEA states visa-free entry only for Indian nationals who can legally enter the EU, the USA, Canada, or Great Britain, and that a tourist card is still expected."),
    "GD": ("90 days", ""),
    "JM": ("30 days", ""),
    "KZ": ("14 days, non-extendable", ""),
    "KG": ("7 days", "MEA states this only for Indians who hold a long-term multiple-entry US, UK, or Schengen visa in the current passport, and only when entering by air through Manas International Airport."),
    "MY": ("30 days, until 31 December 2026", "MEA cites the Malaysian High Commission in New Delhi. Malaysia's Immigration Department also marks Indian citizens as visa-exempt until 31 December 2026, while still listing India among countries that otherwise need a visa."),
    "MV": ("90 days", ""),
    "NP": ("No limit stated by MEA", ""),
    "PH": ("14 days, or 30 days with another visa", "MEA states 14 days for tourism with a passport valid six months beyond the stay, hotel booking, proof of funds, and a return or onward ticket. A separate 30-day tourism entry needs a valid US, Japanese, Australian, Canadian, Schengen, Singapore, or UK visa or residence permit, plus the passport and onward ticket. Neither period is extendable, on MEA's wording."),
    "RW": ("30 days", ""),
    "LC": ("6 weeks", ""),
    "VC": ("30 days", "MEA states tourist and business, passport valid at least six months, proof of accommodation, funds, and a return ticket. No extension in the normal case."),
    "WS": ("60 days", "MEA states no entry permit or visa is required for stays under 60 days if Samoa's general conditions are met, and points to Samoa's entry-requirements PDF."),
    "SN": ("90 days", ""),
    "SC": ("90 days", "MEA states a Seychelles Travel Authorization fee of 10 to 70 euro per person."),
    "TH": ("See the conflict note", "MEA's visa-free table says 60 days for tourism and short business, and mandatory registration on the Thailand Digital Arrival Card. The Royal Thai Embassy in New Delhi, updated 2 November 2026, says a 30-day tourism exemption for Indian ordinary passports applies from 15 September 2026 until further announcement. Use the embassy page and thaievisa.go.th if those two official texts disagree."),
    "TT": ("90 days", ""),
    "VU": ("30 days on MEA's visitor wording", "MEA says India is on Vanuatu's visa-exempt list if general conditions are met, and separately mentions a maximum stay of 120 days on a tourist visa with no further extension, and 30 days on a visitor visa. Read immigration.gov.vu before travel."),
}

# Haiti is on the MEA visa-free table but MEA itself says it has no written confirmation. Do not treat it as visa-free.
VOA = {
    "AO": "Also listed for visa on arrival. MEA gives no extra condition in that cell.",
    "AG": "MEA states visa on arrival if the person has a US or UK visa.",
    "AM": "MEA states visa on arrival at the border if the traveller holds a valid residence permit or visa from the EU/Schengen states, the USA, Australia, New Zealand, South Korea, the UK, Canada, Russia, or Japan, or a residence permit from the UAE, Saudi Arabia, Kuwait, Qatar, Bahrain, or Oman.",
    "BH": "MEA states visa on arrival only for Indian nationals who hold a valid UAE, UK, USA, or Saudi visit visa (not Hajj or Umrah), a Schengen visit visa, or a US green card. It names a two-week single-entry visit visa and a three-month multiple-entry visit visa.",
    "BI": "",
    "CV": "MEA states a 30-day tourist visa at entry after pre-registration and payment on https://www.ease.gov.cv.",
    "KH": "MEA states tourist and business visa on arrival, single entry, one month, extendable by one month, and that immigration may ask for a hotel booking or accommodation details and a return ticket.",
    "CF": "",
    "KM": "MEA states visa on arrival for 45 days, fee 30 euro, plus proof of accommodation and a return ticket.",
    "DJ": "",
    "EG": "MEA states visa on arrival only if the traveller holds a valid US, Schengen, UK, or GCC visa and has travelled on that visa at least once.",
    "ER": "MEA states group applications of 4 to 5 people. An individual case is not entertained, on that wording.",
    "ET": "MEA states a one-month tourism visa on arrival at Addis Ababa Bole airport.",
    "FJ": "", "GA": "", "GH": "",
    "GW": "MEA states visa on arrival for 90 days at a fee of 100 US dollars, and advises getting an entry authorisation from the Ministry of Interior via the host.",
    "HT": "MEA mentions renewal after entry. It also says it has no written confirmation of visa-free entry. Do not treat Haiti as visa-free on this page.",
    "ID": "MEA states 30 days, single entry, extendable once for 30 days.",
    "JM": "", "JO": "", "KI": "", "LA": "",
    "MO": "MEA states visa upon arrival at the immigration checkpoint, valid for 30 days.",
    "MG": "MEA states visa on arrival for 60 days, fee 37 US dollars, plus proof of accommodation and a return ticket.",
    "MH": "", "MU": "", "MN": "",
    "MM": "MEA states tourist visa on arrival only, valid up to 29 August 2026.",
    "OM": "MEA states visa on arrival for passport holders who have a UK, US, Australia, Japan, or Canada visa, and for GCC nationals.",
    "QA": "MEA states the tourist visa-on-arrival period depends on a hotel booking through the Discover Qatar website, and that the visa fee is gratis.",
    "CD": "",
    "KN": "MEA mentions a visitor visa and extension with a reason, without a fee.",
    "SA": "MEA states visa on arrival only for Indian nationals who hold a valid US, Schengen, or UK business or tourist visa, have travelled on it at least once, and whose visa stamp is a visible physical stamp. A digital stamp is not accepted, on that wording.",
    "SL": "",
    "SS": "MEA states a one-month visa on arrival for business, entry, employment, and tourism, extendable for 1 to 12 months.",
    "LK": "MEA's visa-on-arrival row says tourism for 30 days with a return ticket, extendable on payment up to 90 days. Sri Lanka's own ETA site says an ETA is required before arrival.",
    "TJ": "", "TZ": "", "TH": "",
    "TL": "MEA states a one-month single-entry tourism visa on arrival, fee 30 US dollars, extendable once for the same period.",
    "TV": "", "ZW": "",
    "AE": "MEA states visa on arrival at UAE airports and official entry points only if the Indian passport holder has a valid, unexpired visa or residence permit from the United States, the United Kingdom, the EU/Schengen area, Canada, Australia, New Zealand, Japan, Singapore, or South Korea, and a passport with at least six months' validity.",
}

PORTALS = {
    "AE": [("UAE government: do you need a visa?", "https://u.ae/en/information-and-services/visa-and-emirates-id/Visa-information/do-you-need-an-entry-permit-or-a-visa-to-enter-the-UAE"), ("UAE government: tourist visa", "https://u.ae/en/information-and-services/visa-and-emirates-id/types-of-visas/tourist-visa")],
    "TH": [("Royal Thai Embassy, New Delhi", "https://newdelhi.thaiembassy.org/en/page/visa"), ("Thai e-Visa", "https://www.thaievisa.go.th"), ("Thailand Digital Arrival Card", "https://tdac.immigration.go.th")],
    "SG": [("ICA visa guidelines", "https://www.ica.gov.sg/information-and-e-services/entry-and-departure/entering-singapore/visa-guidelines")],
    "MY": [("Immigration Department of Malaysia, visa by country", "https://www.imi.gov.my/index.php/en/main-services/visa/visa-requirement-by-country/"), ("Malaysia eVISA", "https://malaysiavisa.imi.gov.my")],
    "ID": [("Indonesia official e-Visa", "https://evisa.imigrasi.go.id/")],
    "VN": [("Vietnam e-Visa", "https://evisa.gov.vn/"), ("Vietnam immigration e-visa", "https://evisa.xuatnhapcanh.gov.vn/web/guest/trang-chu-ttdt")],
    "LK": [("Sri Lanka ETA", "https://eta.gov.lk/slvisa/")],
    "NP": [("Nepal Department of Immigration online services", "https://nepaliport.immigration.gov.np/"), ("Department of Immigration, Nepal", "https://www.immigration.gov.np/")],
    "BT": [("Bhutan Department of Immigration, e-visa and e-permit", "https://www.visit.doi.gov.bt/")],
    "MV": [("Maldives Immigration, Imuga visa", "https://imuga.immigration.gov.mv/visa")],
    "MU": [("Mauritius passport and visa services", "https://passport.govmu.org/")],
    "JP": [("Japan eVISA, Ministry of Foreign Affairs", "https://www.mofa.go.jp/j_info/visit/visa/visaonline.html"), ("Japan visa index, Ministry of Foreign Affairs", "https://www.mofa.go.jp/j_info/visit/visa/index.html")],
    "KR": [("Korea Visa Portal", "https://www.visa.go.kr/")],
    "CN": [("Embassy of China in India, visa application notice", "https://in.china-embassy.gov.cn/eng/sggg/202408/t20240820_11476941.htm"), ("China consular visa form", "https://consular.mfa.gov.cn/VISA/")],
    "HK": [("Hong Kong Immigration Department", "https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html")],
    "TR": [("Turkey e-Visa", "https://www.evisa.gov.tr/en/")],
    "EG": [("Egypt visa portal", "https://visa2egypt.gov.eg/")],
    "SA": [("Saudi tourist eVisa", "https://visa.visitsaudi.com/")],
    "QA": [("Qatar Ministry of Interior, visit visas", "https://portal.moi.gov.qa/qatarvisas/"), ("Hayya", "https://hayya.qa/")],
    "OM": [("Oman Foreign Ministry, entry visas", "https://www.fm.gov.om/en/visitors/entry-visas/"), ("Royal Oman Police visa services", "https://www.rop.gov.om/english/visaservices_mainpage.aspx")],
    "BH": [("Bahrain eVisa", "https://services.bahrain.bh/wps/portal/evisa_en")],
    "GB": [("UK government, check if you need a visa", "https://www.gov.uk/check-uk-visa")],
    "US": [("US Department of State, visitor visa", "https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html")],
    "CA": [("IRCC, visit Canada", "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html")],
    "AU": [("Australian Home Affairs, visa finder", "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-finder")],
    "NZ": [("Immigration New Zealand", "https://www.immigration.govt.nz/new-zealand-visas")],
    "FR": [("France-Visas", "https://france-visas.gouv.fr/en/")],
    "DE": [("German Federal Foreign Office, visa service", "https://www.auswaertiges-amt.de/en/visa-service")],
    "IT": [("Italy visa portal", "https://vistoperitalia.esteri.it/")],
    "ES": [("Spain Ministry of Foreign Affairs", "https://www.exteriores.gob.es/en/ServiciosAlCiudadano/Paginas/Servicios-consulares.aspx")],
    "CH": [("Switzerland State Secretariat for Migration", "https://www.sem.admin.ch/sem/en/home/themen/einreise.html")],
    "NL": [("Netherlands Worldwide", "https://www.netherlandsworldwide.nl/visa-the-netherlands")],
    "GR": [("Hellenic Ministry of Foreign Affairs", "https://www.mfa.gr/en/visas/")],
    "RU": [("Russian e-visa", "https://electronic-visa.kdmid.ru/index_en.html")],
    "GE": [("Georgia e-Visa", "https://www.evisa.gov.ge/")],
    "AZ": [("Azerbaijan e-Visa", "https://evisa.gov.az/")],
    "KE": [("Kenya eTA", "https://etakenya.go.ke/")],
    "ZA": [("South Africa Department of Home Affairs", "https://www.dha.gov.za/")],
    "IN": [("Indian Visa Online", "https://indianvisaonline.gov.in/"), ("MEA visa services", "https://www.mea.gov.in/visa-services.htm")],
    "ET": [("Ethiopia e-visa", "https://www.evisa.gov.et/")],
    "CU": [("Cuba e-visa", "https://evisacuba.cu/")],
    "CV": [("Cabo Verde EASE", "https://www.ease.gov.cv/")],
    "TG": [("Togo voyage portal", "https://voyage.gouv.tg/")],
    "VU": [("Vanuatu visa-exempt countries", "https://immigration.gov.vu/visa-exempted-countries")],
    "WS": [("Samoa entry requirements PDF", "https://www.mfat.gov.ws/wp-content/uploads/2013/10/Entry-requirements-into-Samoa.pdf")],
}

SCHENGEN = {"AT","BE","HR","CZ","DK","EE","FI","FR","DE","GR","HU","IS","IT","LV","LI","LT","LU","MT","NL","NO","PL","PT","SK","SI","ES","SE","CH"}

def entry(iso, name, region):
    sources = [MEA]
    portals = [{"label": label, "url": url} for label, url in PORTALS.get(iso, [])]
    for p in portals:
        if p["url"] not in sources:
            sources.append(p["url"])
    summary = []
    visa_types = []
    documents = []
    steps = []
    fees = None
    processing = None
    conflicts = None
    category = "unverified"
    note = None
    audience = "indian-citizens"
    detail = "official-link-only"

    if iso in VISA_FREE and iso not in {"HT"}:
        period, extra = VISA_FREE[iso]
        category = "conditional" if iso in {"BY", "DO", "KG"} else "visa-free"
        bit = f"India's Ministry of External Affairs lists {name} for visa-free entry"
        if period:
            bit += f" ({period})"
        bit += " for ordinary Indian passports."
        summary.append(bit)
        if extra:
            summary.append(extra)
        detail = "researched"
    elif iso in VOA and iso not in VISA_FREE:
        category = "conditional" if iso in {"AE","BH","EG","SA","OM","QA","AG","AM","HT"} else "visa-on-arrival"
        text = VOA[iso] or f"India's Ministry of External Affairs lists {name} for visa on arrival and does not add a condition in that cell."
        summary.append(text if text.startswith("MEA") or text.startswith("India") else "India's Ministry of External Affairs: " + text)
        detail = "researched"
    elif iso in EVISA and EVISA[iso]:
        category = "e-visa"
        summary.append("India's Ministry of External Affairs lists an e-visa facility. " + EVISA[iso])
        detail = "researched"
    elif iso in EVISA:
        category = "e-visa"
        summary.append(f"India's Ministry of External Affairs lists {name} among places with an e-visa facility for ordinary Indian passports. That row does not state the fee, the stay, or the documents. Use the official portal before you apply.")
        detail = "researched"
    if iso in EVISA and EVISA[iso] and not any(EVISA[iso][:48] in line for line in summary):
        summary.append("India's Ministry of External Affairs lists an e-visa facility. " + EVISA[iso])
        detail = "researched"
    if iso in VISA_FREE and iso in VOA and VOA[iso] and not any(VOA[iso][:48] in line for line in summary):
        summary.append(VOA[iso])

    # Destination-government overrides and additions. These are quotes or close paraphrases of pages opened on 6 Nov 2026.
    if iso == "SG":
        category = "visa-required"
        summary = [
            "Singapore's Immigration & Checkpoints Authority, page updated 28 October 2026, lists India among places whose travel documents need a valid Singapore entry visa.",
            "ICA states a visa is pre-entry permission, not a guarantee of entry. Officers at the checkpoint decide. ICA does not take visa applications at the counter.",
            "If you do not have a local contact with Singpass or Corppass, ICA says to apply through an authorised visa agent appointed by a Singapore Overseas Mission, or at the mission.",
            "The SG Arrival Card is not a visa. ICA says you must still submit it within 3 days before arrival, with an email address, because the visit pass is sent by email.",
            "ICA also describes a Visa Free Transit Facility for Indian nationals. Eligibility is on the same ICA page. It is not a visa waiver for a normal visit.",
        ]
        visa_types = [
            {"name": "Entry visa", "detail": "Required for a travel document issued by India, on ICA's list. The stay you receive is the e-Pass at the checkpoint, not the visa's validity."},
            {"name": "Visa Free Transit Facility", "detail": "ICA lists India among nationalities that may qualify. Read the criteria on the ICA page. This is not permission to enter for a holiday."},
        ]
        documents = ["An individually issued passport. ICA says collective travel documents are not accepted, for any age."]
        steps = [
            "Read the ICA visa guidelines and confirm India is still on the visa-required list.",
            "Apply through a Singapore Overseas Mission or an authorised visa agent. Do not plan to apply at the airport counter.",
            "Submit the SG Arrival Card within 3 days before arrival and keep the email address you used.",
        ]
        detail = "researched"
    elif iso == "TH":
        category = "visa-free"
        conflicts = "MEA's visa-free table says 60 days. The Royal Thai Embassy in New Delhi, updated 2 November 2026, says 30 days for tourism from 15 September 2026 until further notice. Both are official. Check the embassy page again before you fly."
        visa_types = [
            {"name": "Tourist (TR), if you need a visa", "detail": "Embassy table: single entry, visa valid 3 months, stay 60 days, fee 3,000 INR. Multiple entry, visa valid 6 months, stay 60 days, fee 13,500 INR."},
            {"name": "Medical (MT)", "detail": "Listed for medical treatment under 60 days. The published single-entry fee on the same tourist row is 3,000 INR."},
            {"name": "Transit (TS)", "detail": "Single entry, stay 30 days, fee 2,500 INR. Double entry fee 5,000 INR."},
            {"name": "Non-immigrant B, ED, O and others", "detail": "The embassy table lists business, study, and other non-immigrant categories. Single-entry fee shown as 7,000 INR for several of them. Read the row before you rely on it."},
        ]
        fees = {"text": "The Royal Thai Embassy in New Delhi publishes these fees in INR on its visa page (page updated 2 November 2026). They apply when you need a visa, not necessarily during a visa exemption.", "currencyNote": "Already stated in INR by the embassy. No conversion applied."}
        steps = [
            "Read the embassy exemption note. It is not the same length of stay as the MEA table.",
            "If you need a visa, apply only on https://www.thaievisa.go.th. The embassy says the e-Visa system has been required since 1 January 2025.",
            "Register on the Thailand Digital Arrival Card, preferably 3 days before arrival.",
        ]
        detail = "researched"
    elif iso == "AE":
        category = "conditional"
        summary = [
            VOA["AE"],
            "The UAE government portal says GCC citizens do not need a visa, some other nationalities can get a visa on arrival, and others must apply in advance. It says those lists change and tells you to check with the UAE embassy. It requires a passport valid at least six months from entry.",
            "For a tourist visa, the same portal says UAE embassies do not issue tourist visas. It says you apply online through the Federal Authority for Identity, Citizenship, Customs and Port Security (ICP) or GDRFA Dubai, or through a UAE airline, a licensed travel agent, or a hotel.",
            "The portal separately describes a 5-year multiple-entry tourist visa for all nationalities, with a bank balance of 4,000 US dollars or equivalent over the last six months, health insurance valid 180 days in the UAE, and a continuing or return ticket. Stay described as 90 days a visit, extendable by 90 days.",
        ]
        visa_types = [
            {"name": "Conditional visa on arrival", "detail": "Only with the other visa or residence permit named by MEA, and six months of passport validity."},
            {"name": "Tourist visa", "detail": "For people who are not eligible for visa on arrival or visa-free entry. Applied via ICP, GDRFA Dubai, an airline, a licensed agent, or a hotel. Embassies do not issue it."},
            {"name": "5-year multiple-entry tourist visa", "detail": "Described on u.ae as open to all nationalities if the bank-balance, insurance, and ticket conditions are met."},
        ]
        documents = ["Passport valid at least six months from the date of entry, on the UAE government portal."]
        steps = [
            "Read the UAE 'do you need a visa' page. Do not assume visa on arrival unless you hold the visa or residence permit MEA names.",
            "If you need a tourist visa, use ICP or GDRFA Dubai, or a UAE airline, licensed agent, or hotel. Do not expect the embassy to issue a tourist visa.",
        ]
        detail = "researched"
    elif iso == "MY":
        summary.append("Malaysia's Immigration Department lists India with a note: visa exempt until 31 December 2026. The same page links eVISA information to https://malaysiavisa.imi.gov.my for cases where a visa is required.")
        detail = "researched"
    elif iso == "LK":
        category = "e-visa"
        summary.append("Sri Lanka's ETA site says that from 25 May 2026, India is one of 40 countries whose nationals can get a tourist ETA free of charge for 30 days. It still requires the ETA before arrival, including for India. It describes double entry inside that 30-day window. Staying longer is an extension on payment. Transit is a separate MEA note.")
        fees = {"text": "Sri Lanka's ETA site says the tourist ETA fee is waived for Indian nationals under the scheme dated 25 May 2026. It also says ETA fees paid before that date are not refunded. MEA still describes extensions as on payment. No INR figure is published on the page we read.", "currencyNote": "No conversion. The waiver is stated by the ETA site."}
        steps = [
            "Apply for the ETA on https://eta.gov.lk/slvisa/ before you fly, even though the tourist fee is waived for India.",
            "Keep a return ticket. Both MEA and the ETA site refer to the length of the tourist stay together with travel plans.",
        ]
        detail = "researched"
    elif iso == "JP":
        summary.append("Japan's Ministry of Foreign Affairs says the JAPAN eVISA can be used by foreign nationals living in India, except people who are already exempt from a short-term visa. The page we read does not say Indian citizens are exempt.")
        steps = ["Start at the MOFA eVISA page and the visa index. The mission that covers where you live is the authority for the application."]
        detail = "researched"
    elif iso == "CN":
        category = "unverified"
        summary = ["The Embassy of China in India says applicants fill the form at https://consular.mfa.gov.cn/VISA/ and then submit the passport at the Chinese embassy or consulate general in India. The notice we opened does not state the fee or a processing time. We are not copying a fee from anywhere else."]
        steps = ["Read the embassy notice dated 22 October 2026 on in.china-embassy.gov.cn.", "Complete the form on the MFA consular site, then submit documents where the notice tells you."]
        detail = "researched"
    elif iso == "GB":
        category = "unverified"
        summary = ["Use the UK government's own 'check if you need a UK visa' tool. We are not stating a fee or a processing time. MEA does not list the UK as visa-free for ordinary Indian passports."]
        steps = ["Open https://www.gov.uk/check-uk-visa and answer it for an Indian passport."]
        detail = "researched"
    elif iso == "US":
        category = "unverified"
        summary = ["The US Department of State visitor-visa page is the official starting point for a B-1/B-2 visit. MEA does not list the United States as visa-free for ordinary Indian passports. We are not stating a fee or an interview wait time."]
        steps = ["Read the visitor-visa page on travel.state.gov before you book a non-refundable ticket."]
        detail = "researched"
    elif iso == "CA":
        category = "unverified"
        summary = ["Immigration, Refugees and Citizenship Canada publishes the visit-Canada guide. MEA does not list Canada as visa-free for ordinary Indian passports. Confirm on that guide whether you need a visitor visa or an eTA. We are not stating a fee."]
        detail = "researched"
    elif iso == "AU":
        category = "e-visa"
        summary.append("Home Affairs publishes the visa finder. MEA lists an e-visa facility and does not give a fee in that row. Use the visa finder for the subclass, the charge, and the documents.")
        detail = "researched"
    elif iso == "NZ":
        category = "e-visa"
        summary.append("Immigration New Zealand is the official site. MEA lists an e-visa facility without a fee or a document list in that row.")
        detail = "researched"
    elif iso == "KR":
        category = "unverified"
        summary = ["South Korea is not in the MEA visa-free table we saved, and it is not named in the e-visa or visa-on-arrival tables we parsed. The Korea Visa Portal is the official place to check. We are not stating that a visa is or is not required."]
        detail = "researched"
    elif iso == "ZA":
        summary.append("South Africa's Department of Home Affairs is the official site. MEA lists an e-visa facility and leaves the remarks blank, so this page does not state a fee or a processing time.")
        detail = "researched"
    elif iso == "GE":
        summary.append("Georgia's e-Visa portal is https://www.evisa.gov.ge/. MEA lists an e-visa facility and does not add conditions in that row.")
        detail = "researched"
    elif iso == "AZ":
        summary.append("Azerbaijan's ASAN e-Visa portal is https://evisa.gov.az/. MEA lists an e-visa facility and does not add conditions in that row.")
        detail = "researched"
    elif iso == "VN":
        summary.append("Vietnam's official e-visa site is https://evisa.gov.vn/. MEA lists an e-visa facility and does not add a fee or a stay in that row.")
        detail = "researched"
    elif iso == "ID":
        summary.append("Indonesia's official e-Visa site is https://evisa.imigrasi.go.id/. It also describes an electronic visa on arrival and says an arrival card is required within three days before arrival. MEA's visa-on-arrival row is the 30-day single entry noted above. Confirm on the e-Visa site which product applies to an Indian passport.")
        detail = "researched"
    elif iso == "QA":
        summary.append("Qatar's Ministry of Interior says Hayya is the platform for tourist and other entry permits, and that visas on arrival exist for nationalities on its list. The MEA sentence about Discover Qatar is quoted above. Check both pages. Rules can change without notice, which the Ministry of Interior also says.")
        detail = "researched"
    elif iso == "SA":
        summary.append("The Saudi tourist eVisa site describes an online tourist visa for eligible nationalities. The page we opened did not show India in the excerpt of eligible countries, so this page does not claim Indian citizens can use that eVisa. The conditional visa on arrival is the MEA statement above. Check visa.visitsaudi.com for your passport.")
        detail = "researched"
    elif iso == "OM":
        summary.append("Oman's Foreign Ministry says visa applications are online through the Royal Oman Police, and that some nationalities are exempt for up to 14 days under published controls. It does not, on the page we read, put India in the exemption text. Use the ROP e-Visa site to see the product offered for an Indian passport. MEA's conditional visa-on-arrival line is separate and is quoted above.")
        detail = "researched"
    elif iso == "MU":
        summary.append("Mauritius is on MEA's visa-on-arrival list with an empty remarks cell. The passport office site is the official place to confirm what that means for an Indian passport. No fee is stated here.")
        detail = "researched"
    elif iso == "MV":
        summary.append("Maldives Immigration's Imuga page is the official visa service. The page we opened describes online applications and shows a '48h' standard turnaround on that screen. It does not, in the text we captured, set a fee. MEA lists 90 days visa-free. Read Imuga as well, because a visa-free stay and an online visa product are not the same thing.")
        processing = "Imuga's visa screen says '48h' as a standard turnaround. That is the site's label, not a promise, and it may refer to an e-visa product rather than the visa-free stay MEA describes."
        detail = "researched"
    elif iso == "NP":
        summary.append("Nepal's Department of Immigration runs online services that include an ETA and a visa at a diplomatic mission. MEA lists visa-free entry with no limit stated. Use the immigration site to see whether any arrival form is still required.")
        detail = "researched"
    elif iso == "BT":
        detail = "researched"
    elif iso == "IN":
        audience = "foreign-visitors-to-india"
        category = "unverified"
        summary = [
            "This row is for foreign visitors coming to India, not for Indian citizens travelling inside India.",
            "The official application portal is https://indianvisaonline.gov.in/.",
            "In a written Lok Sabha reply, MEA said visa-free entry to India is available to citizens of Nepal and Bhutan, except when they enter from China, Macau, Hong Kong, or Pakistan, and to Maldivian nationals for up to 90 days for tourism, medical treatment including Ayush, and business. Other nationalities should use the portal. This page does not list their fees or documents.",
        ]
        steps = ["Open indianvisaonline.gov.in and use the category that matches the passport you hold."]
        detail = "researched"
        sources.append("https://www.mea.gov.in/lok-sabha.htm?dtl/40685/QUESTION+NO1203+VISA+FREE+ACCESS=")
    elif iso in SCHENGEN:
        category = "unverified"
        summary.append(f"{name} is a Schengen state. MEA does not list it as visa-free for ordinary Indian passports. Short stays are decided by that state's visa service. This page does not state a Schengen fee or a processing time. Apply through the official portal of the country that is your main destination.")
        steps = [f"Open the official visa page linked here for {name} and complete that state's own eligibility check."]
        detail = "researched"

    if category == "conditional" and not note:
        note = "Conditions apply. Read them before you treat this as permission to travel."

    if iso == "HT":
        category = "unverified"
        summary = ["MEA's visa-free table mentions Haiti and then says there is no bilateral agreement and that the mission has not received written confirmation from Haiti. Because MEA itself flags the gap, this page does not call Haiti visa-free."]
        detail = "researched"

    # Drop duplicate sentences
    cleaned = []
    for line in summary:
        if line and line not in cleaned:
            cleaned.append(line)
    summary = cleaned

    return {
        "slug": slugify(name),
        "name": name,
        "iso2": iso,
        "region": region,
        "flag": flag(iso),
        "audience": audience,
        "category": category,
        "categoryNote": note,
        "summary": summary,
        "visaTypes": visa_types,
        "documents": documents,
        "processingTime": processing,
        "fees": fees,
        "steps": steps,
        "portals": portals,
        "sourceUrls": sources,
        "lastVerified": VERIFIED,
        "detailLevel": detail,
        "conflicts": conflicts,
    }

countries = []
seen = set()
for line in RAW:
    iso, name, region = line.split("|")
    item = entry(iso, name, region)
    if item["slug"] in seen:
        raise SystemExit(f"duplicate slug {item['slug']}")
    seen.add(item["slug"])
    countries.append(item)

countries.sort(key=lambda c: c["name"])
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(countries, indent=2, ensure_ascii=False) + "\n")
print(f"wrote {len(countries)} countries")
from collections import Counter
print(Counter(c["category"] for c in countries))
print("researched", sum(1 for c in countries if c["detailLevel"] == "researched"))
print("with portals", sum(1 for c in countries if c["portals"]))
