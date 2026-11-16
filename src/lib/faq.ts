export type FaqItem = { q: string; a: string };

export function faqPageLd(items: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export const homeFaqs: FaqItem[] = [
  {
    q: 'How to find cheap flights from Delhi?',
    a: 'Start with the search on this page and set Delhi as the origin. Takeotrip shows a cached fare in rupees, or a labelled sample when the live fare token is not set. Open cheap flights from Delhi, or a route such as Delhi to Dubai flights, to read that city pair. The figure can change before you pay. Booking finishes on Aviasales or the airline, not on Takeotrip. We do not guarantee the lowest fare.',
  },
  {
    q: 'How does a flight search work here?',
    a: 'Takeotrip is a search and comparison site. You choose cities, dates, and passengers, and we show a recent cached fare. The Book button leaves this site. You pay the airline or the travel partner on Aviasales. The Travelpayouts token stays on our server and never reaches your browser. A sample badge means the number is preview data, not a live quote.',
  },
  {
    q: 'Can the fare change after I see it?',
    a: 'Yes. A price on Takeotrip can change before payment. The card is a cached fare, not a seat we hold for you. The airline or partner can show a different total when you continue, especially if bags, dates, or the number of passengers differ. Search again if your plans move. We do not lock a fare and we do not promise that the first number is the one you will pay.',
  },
  {
    q: 'Where do popular flight deal prices come from?',
    a: 'The deal cards use cached Aviasales fares when a server token is set. If it is not set, the badge says Sample and the number is preview data. Each card on the deals page is a round trip for one adult. Photos show the destination. They are not a promise about the hotel or the airline. You still pay on Aviasales or the airline.',
  },
  {
    q: 'How often do Takeotrip deal prices change?',
    a: 'They can change whenever the partner updates the cached fare, and again when you reach payment. We do not publish a clock such as every hour. The number on a deal is only the recent figure we stored for that search. Run the search again for your own dates before you decide. A cheaper card yesterday is not a price we can still offer today.',
  },
  {
    q: 'Does a cheap flight fare include baggage?',
    a: 'Not always. A low fare is often cabin bag only, and the rules sit on the ticket you click, not in our heading. Check baggage before you treat a deal as the cheapest trip. Takeotrip does not add a bag and does not charge the card. The airline or Aviasales shows the final bag fee. If the card does not mention a bag, assume you still need to check.',
  },
];

export const flightFaqs: FaqItem[] = [
  {
    q: 'How do I search and book a flight here?',
    a: 'Pick a route on this page or use the search for online flight tickets. Takeotrip compares a cached fare and sends you on. Payment happens on Aviasales or with the airline, not in this form. The price can move between the card and the checkout. We are a search site, not the carrier. Read the route note for airports and season, then confirm the ticket on the partner page.',
  },
  {
    q: 'Are online flight ticket prices on Takeotrip live?',
    a: 'No. They are cached fares from the partner when a server token is set. Without that token the card is marked Sample, which is preview data rather than a quote you can hold. Either way, the airline can change the total before you pay. Search your real dates instead of trusting a single number on this index. We do not store your card.',
  },
  {
    q: 'How to find cheap flights from Mumbai or Bangalore?',
    a: 'Open cheap flights from Mumbai or cheap flights from Bangalore, then search the dates you can fly. Bangalore on this site means Bengaluru airport, code BLR. A cheap fare is the cached figure for those dates, not a city-wide average and not a sale we invented. Compare the airport and the bag rule. You complete the booking with the airline or on Aviasales.',
  },
  {
    q: 'Who do I pay for a flight booked from Takeotrip?',
    a: 'You pay the airline or the agency that Aviasales sends you to. Takeotrip does not charge your card and does not add a booking fee of its own on the flight card. An affiliate marker may be on the outbound link so the partner knows the click came from us. That marker is not your passport and not your payment. Read their page before you pay.',
  },
  {
    q: 'What does the sample badge on a flight mean?',
    a: 'Sample means the live fare token is not configured, so the number is labelled preview data. It is not a promise and not a fare we can ticket. Cached fare means a recent partner figure, and that can still change at payment. Use the badge before you compare two cards. For a trip you will actually buy, continue to Aviasales and read the total there.',
  },
];

export const hotelFaqs: FaqItem[] = [
  {
    q: 'How does a hotel search work on Takeotrip?',
    a: 'The hotel search starts on this page and on the homepage hotel tab. Hotellook closed on 20 October 2025, so the search opens Booking.com through Travelpayouts. The price you see there is theirs, not a rate we set. Takeotrip does not hold rooms and does not charge the stay. The guides for hotels in Dubai and Bangkok describe neighbourhoods so you can choose an area. They are not a checkout and not a list of rooms we sell.',
  },
  {
    q: 'Does Takeotrip set hotel prices in Dubai?',
    a: 'No. We do not publish a nightly rate for hotels in Dubai. The Dubai guide explains Deira, Downtown, and the Marina so the airport transfer makes sense. The room price moves by the night and is shown on Booking.com after you search. A photo of the skyline is not a hotel offer. If you want a human reply about an area, use the enquiry and do not expect a made-up tariff.',
  },
  {
    q: 'Are the best hotels in Bangkok a ranked list?',
    a: 'No. Best hotels in Bangkok on this site means areas that fit a first trip, such as Sukhumvit, Silom, the old city, or the river. We do not score hotels and we do not invent a star ranking. Check which airport you use, Suvarnabhumi or Don Mueang, before you pick a district. Search the room on Booking.com. Takeotrip is not the hotel and does not guarantee a stay.',
  },
  {
    q: 'Where do I pay for a hotel found here?',
    a: 'You pay on Booking.com or on the property they send you to. Takeotrip does not take the room charge. The affiliate marker on the hotel link tells Travelpayouts the search came from us. Read the cancellation rule on their page, because we do not copy it and we do not promise a refund. If the dates change, search again. The earlier card is not a held room.',
  },
  {
    q: 'Can I ask which hotel area fits my trip?',
    a: 'Yes. The Dubai and Bangkok guides each have an enquiry for the month, the airport, and whether you want the beach, the river, or the old centre. The reply will not invent a nightly rate. Do not put a passport number in that message. For a visa, use the country page instead. A hotel enquiry is not a booking and not a visa application.',
  },
];

export const holidayFaqs: FaqItem[] = [
  {
    q: 'How do I enquire about a Thailand tour?',
    a: 'Open the Thailand tour package page or use the form on this page. Tell us the city you fly from, the month, and whether you want Bangkok only or a beach as well. Cards on this page show an illustrative figure and say it is not a quote. This is an enquiry, not a checkout. Read the Thailand visa note before you lock a non-refundable hotel. We will not treat that figure as a fare.',
  },
  {
    q: 'Is there a fixed price for a Dubai holiday package?',
    a: 'No fixed checkout price. The Dubai card shows an illustrative total for the outline, and the label says it is not a quote. Flights and rooms still move. The page explains a hotel area and the UAE visa note. Send the month and the departure city if you want a human reply. Payment, if you later book, happens with the airline or the hotel partner, not as one confirmed bundle here.',
  },
  {
    q: 'What should a holiday enquiry include?',
    a: 'Send the country, the month, the city you fly from, and how many people are travelling. Say how many nights you have in mind. Leave the passport number off this form. Visa files, when a visa is actually required, belong on the visa application, not in a holiday message. We reply with questions. We do not turn the enquiry into a confirmed booking or a guaranteed departure.',
  },
  {
    q: 'Does a holiday enquiry approve my visa?',
    a: 'No. A holiday form does not approve a visa and does not file one. Takeotrip is not a government agency. If your trip needs a visa, use the country page and apply only for an option that needs filing. A stay that is visa-free is not sold as an application. Confirm the official source before you pay for flights you cannot change. The enquiry reply is not an approval letter.',
  },
  {
    q: 'Is sending a holiday enquiry the same as booking?',
    a: 'No. Sending the form only asks for a reply. Nothing is ticketed and no room is held. Holiday outlines on this site are an enquiry, not a checkout. Thailand and Dubai each have their own page. You would still book flights with the airline or Aviasales, and a hotel with the hotel partner, if you decide to go ahead. Prices can change before that payment.',
  },
];

export const visaHubFaqs: FaqItem[] = [
  {
    q: 'How to apply for a visa from India on Takeotrip?',
    a: 'Open a country where filing is open and choose Apply for a visa that needs filing. You enter your details on Takeotrip. We prepare the file and submit it through the official channel. You are not sent to a government site to finish the form. The government still decides. We do not guarantee approval. If the stay needs no visa, we do not sell an application for it.',
  },
  {
    q: 'Which visas for Indians can I file right now?',
    a: 'Filing is open for the UAE, Thailand, Cambodia, Vietnam, Indonesia, Malaysia, and the Philippines. Other countries stay in this directory as Coming soon, with an enquiry and no apply form. India on this list is for foreign visitors, and Takeotrip does not file that visa. Read the country page before you start, because some short stays are visa-free and must not be filed as if they needed a visa.',
  },
  {
    q: 'What documents does the visa application ask for?',
    a: 'The form asks for your name, nationality, passport number, passport expiry, travel dates, purpose, email, and an optional WhatsApp number. You upload a passport scan as PDF, JPG, or PNG, and a photo as JPG or PNG. Each file must be 5MB or smaller. Photos have location data stripped. Do not put a passport number in the enquiry box on this directory. Extra country rules are on that country page.',
  },
  {
    q: 'How do I track a visa application status?',
    a: 'After you submit, you get a reference and a private link with a secret. That link is how you see the status. Stages include submitted, under review, documents needed, applied to embassy, processing, approved, rejected, and completed. Save the link. We email it only when email is configured. Anyone with the link can open the status, so do not forward it. Takeotrip is not the embassy.',
  },
  {
    q: 'How can I delete my visa application data?',
    a: 'Open the tracking link and use Delete my data. That removes the uploaded files and the personal fields, including the passport number. A short audit note can remain without those details. If a request is marked completed or rejected, the files and personal fields are also deleted after the retention period shown in the privacy page, 30 days unless the owner changes that setting. Ask sooner if you do not want to wait.',
  },
];

export const blogFaqs: FaqItem[] = [
  {
    q: 'What does the Travel Journal cover?',
    a: 'Travel Journal is English only. Posts cover route notes, seasons, and how to read a cached fare without an invented average. You will find pieces on cheap flights such as Delhi to Goa, when to look at Dubai, and a Mumbai to Bangkok weekend. They link to the route page for the number. They are not ticket desks. Language on the site is English for India, en-IN.',
  },
  {
    q: 'Does the Travel Journal publish live flight prices?',
    a: 'No. If a post needs a fare, it points at the route page, where the card is a cached fare or a labelled sample. The article itself does not invent an average or a percent off. A placeholder note means the figures are not quotes. Prices can change before you pay the airline or Aviasales. Use the search for your own dates instead of treating a sentence as a fare.',
  },
  {
    q: 'Can I read visa steps in the Travel Journal?',
    a: 'A post can explain where to look, then it links the visa page for the sourced rules. Travel Journal is not the application and not the embassy. Filing, when a visa is required, happens on the country apply page. Do not put a passport number in a comment or a message on a post. For Thailand, the UAE, and the other launch countries, start from the visa directory.',
  },
  {
    q: 'Who writes the Travel Journal?',
    a: 'Posts are written for travellers in India and published as Markdown on this site. The byline is on each article. There is no separate Hindi edition. Old Hinglish addresses redirect to the closest English page. Topics stay practical: airports, seasons, and how this site shows fares. We do not invent reviews. If a number matters, it has to come from the linked route or be marked as a sample.',
  },
  {
    q: 'How should I use a Travel Journal post before booking?',
    a: 'Read the route note, then open the flight page and search your dates. The post can tell you which airport code matters. It cannot hold a seat. Booking still finishes with the airline or on Aviasales, and the price can change. If the trip needs a visa, open that country page before you pay for a ticket you cannot refund. Travel Journal does not approve entry.',
  },
];

/** Facts below are shortened from the same country records the visa pages already show. */
export const countryFaqs: Record<string, FaqItem[]> = {
  thailand: [
    {
      q: 'How to apply for a Thailand visa from India?',
      a: 'A 30-day tourism stay does not need an application. The Royal Thai Embassy in New Delhi says that exemption for ordinary Indian passports took effect on 15 September 2026 and remains until further announcement. Takeotrip does not file that stay. If you need longer than 30 days, or the purpose is outside the exemption, you apply on Takeotrip and we file the e-visa. The embassy says visas go through thaievisa.go.th. We cannot approve entry.',
    },
    {
      q: 'Is Thailand visa-free for an Indian passport?',
      a: 'Tourism for up to 30 days is a visa exemption from 15 September 2026 until further announcement, on the New Delhi embassy page updated 2 November 2026. Takeotrip does not sell a filing for that stay. India\'s Ministry of External Affairs still shows 60 days. Both pages are official, so use the embassy page before you fly. A longer stay, or a purpose the announcement does not cover, needs an e-visa instead of the exemption.',
    },
    {
      q: 'What is the Thailand visa fee for an Indian passport?',
      a: 'There is no visa fee for the 30-day tourism exemption. The Thailand Digital Arrival Card page says the card itself has no fee, and the card is not a visa. When a visa is required, the New Delhi embassy table is already in rupees: tourist single entry 3,000, tourist multiple 13,500, transit single 2,500, and transit double 5,000. Several non-immigrant single-entry rows show 7,000. Those are embassy figures, not a conversion. Verify with official source if you need another category.',
    },
    {
      q: 'How long does a Thailand visa from India take?',
      a: 'The embassy fee table does not state a processing time, so this page will not invent one. Verify with official source on the e-visa site before you buy a non-refundable ticket. The 30-day tourism exemption is not an application, so there is no filing queue for that stay. If you do need an e-visa, you apply on Takeotrip and we submit it through the official channel. The Thai authorities decide. Takeotrip is not the embassy.',
    },
    {
      q: 'What documents are required for a Thailand visa from India?',
      a: 'The embassy page links a checklist we did not copy a photo size from. Verify with official source for photo dimensions, bank statements, and tickets. The New Delhi exemption announcement does not list a document pack beyond the passport. MEA says the Thailand Digital Arrival Card is mandatory, preferably three days before arrival. A cash figure on another embassy page is not repeated in the New Delhi announcement. Do not rely on it until you check the official text.',
    },
  ],
  'united-arab-emirates': [
    {
      q: 'What are the UAE visa requirements for an Indian passport?',
      a: 'An ordinary Indian passport is not visa-free for the UAE. The government portal says some nationalities get a visa on arrival and others must apply in advance, and the passport should be valid at least six months from entry. Embassies do not issue tourist visas. You apply through ICP or GDRFA Dubai, or through a UAE airline, a licensed agent, or a hotel. Takeotrip can prepare a file. The UAE decides.',
    },
    {
      q: 'Can Indians get a UAE visa on arrival?',
      a: 'India\'s Ministry of External Affairs describes visa on arrival only if you already hold a valid visa or residence permit from the United States, the United Kingdom, the EU or Schengen area, Canada, Australia, New Zealand, Japan, Singapore, or South Korea, plus six months of passport validity. Do not buy a tourist filing for that entry. ICP\'s 25 June 2026 note describes a separate paid visa for a similar residence list. Read both. They are not the same sentence.',
    },
    {
      q: 'What is the UAE visa fee for Indians?',
      a: 'GDRFA Dubai lists a single-entry tourist visa at AED 200 for 30 days or AED 300 for 60 days, plus 5 percent VAT. ICP lists AED 100 for 14 days or AED 250 for 60 days for eligible residence-permit holders. The rupee lines on this page are a conversion snapshot, not an RBI rate. The five-year multiple-entry fee is not on the government page we read. Verify with official source before you pay that product.',
    },
    {
      q: 'How long does a UAE visa from India take?',
      a: 'GDRFA\'s single-entry tourist visa card says 48 hours. That is the only processing time stored here. ICP\'s 25 June 2026 note does not state a processing time. Verify with official source for any product other than that GDRFA card. Takeotrip prepares the file for the official channel. We are not stating that Takeotrip itself is an accredited tourism office. Only those offices can issue the GDRFA tourist visa. Approval is not guaranteed.',
    },
    {
      q: 'What documents are required for a UAE visa?',
      a: 'The government portal asks for a passport valid at least six months from entry. The GDRFA tourist card asks for one photo, a passport copy, an onward or exit ticket, and medical insurance valid in the UAE. It does not state a photo size, so we do not invent one. A five-year tourist visa also asks for a bank balance, insurance, and a return ticket. Verify with the official source if your case differs.',
    },
  ],
  cambodia: [
    {
      q: 'How to apply for a Cambodia visa from India?',
      a: 'Indian passports are not visa-free on the sources stored here. MEA says a tourist or business visa on arrival is single entry for one month and can be extended by one month. An e-visa facility is also listed, and the official site is evisa.gov.kh. You can ask Takeotrip to file the e-visa before travel. Visa on arrival is the checkpoint alternative, not a product you must buy from us. The government decides. We do not guarantee approval.',
    },
    {
      q: 'What is the Cambodia visa fee for an Indian passport?',
      a: 'Verify with official source. On 7 November 2026 the fee page on evisa.gov.kh did not return a readable government fee, so this site does not print a dollar figure from a travel blog. MEA describes the visa but does not give us a fee to copy in that row. Do not treat a blank as zero. Takeotrip\'s own service fee, when the apply page shows one, is not the government charge. Confirm the official portal before you pay.',
    },
    {
      q: 'How long does a Cambodia visa from India take?',
      a: 'Verify with official source. The official pages we could open do not state a processing time, and we will not invent days. MEA says the stay on the visa on arrival is one month, extendable by one month. That is a length of stay, not a filing queue. A notice dated 15 May 2025 says the automatic extension of tourist visa T ended. If you need an e-visa, apply on Takeotrip and we file it. Approval is the government\'s decision.',
    },
    {
      q: 'What documents are required for a Cambodia visa from India?',
      a: 'MEA says immigration may ask for a hotel booking or accommodation details and a return ticket. Passport validity, photo size, and bank statements are not stated in the pages we could read. Verify with official source before you assume a photo measurement. A notice on evisa.gov.kh, last updated 15 May 2025, says e-visa type E is available for all countries. It does not list a document pack in the text we saved. Check the official form.',
    },
    {
      q: 'Is a Cambodia visa on arrival the same as an e-visa?',
      a: 'No. MEA describes a visa on arrival for tourism or business, paid in the arrival process, and also lists an e-visa. Takeotrip can file the e-visa before you fly. You can still use visa on arrival yourself if that is what the checkpoint offers. Either way a visa is required on these notes. This is not a visa-free stay. Rules change. Confirm evisa.gov.kh before you buy a ticket you cannot refund.',
    },
  ],
  vietnam: [
    {
      q: 'How to apply for a Vietnam visa from India?',
      a: 'The pages we stored do not describe a visa-free stay for an Indian passport. The Embassy of Vietnam in India says e-visas are issued for up to 90 days, single or multiple entry, on thithucdientu.gov.vn or evisa.gov.vn. You apply on Takeotrip and we file that e-visa. The embassy says it cannot approve, correct, or check an e-visa. That sits with the Immigration Department. Filing with us is not an approval.',
    },
    {
      q: 'What is the Vietnam visa fee for an Indian passport?',
      a: 'The Ministry of Public Security card lists 25 US dollars for a single-entry e-visa and 50 US dollars for multiple entry. The embassy in India states the range 25 to 50 US dollars and says the fee is not refunded if the e-visa is refused or unused. Rupee lines on this page are a conversion snapshot, not an RBI rate. Pay only on the official portal. Verify with official source if the two pages ever show a different amount.',
    },
    {
      q: 'How long does a Vietnam e-visa from India take?',
      a: 'The embassy says 5 to 30 working days after the completed application and the full fee, and suggests applying well before departure. The Ministry of Public Security card says within 3 working days of receiving the application and the fee. Those official texts disagree, so verify with official source and do not treat either number as a promise. Takeotrip submits the file. We cannot speed up the Immigration Department or guarantee a date.',
    },
    {
      q: 'What documents are required for a Vietnam visa from India?',
      a: 'The embassy page says the passport expiry must be at least six months after the arrival date. It asks for a portrait photo 4 cm by 6 cm, white background, looking straight, without glasses, and a full passport data page including the photo and the ICAO lines. Bank statements, hotel bookings, and return tickets are not in the embassy answers we read. Verify with official source if the live form asks for more. Use the same passport you will carry.',
    },
    {
      q: 'Is a Vietnam visa free for Indian citizens?',
      a: 'No visa-free option for an Indian passport is stored on these notes. The e-visa is the route the embassy describes, for up to 90 days, single or multiple entry. You still apply, and a fee is charged. Do not skip the official portal because a blog said entry was free. Takeotrip files the e-visa for you and the Vietnamese authorities decide. Check evisa.gov.vn again before you travel, because rules change and a refused fee is not refunded.',
    },
  ],
  indonesia: [
    {
      q: 'How to apply for an Indonesia visa from India?',
      a: 'India is on the visa-on-arrival list. This is not visa-free. The B1 visa allows 30 days from arrival and can be extended once, up to 60 days in total. Takeotrip files the electronic visa on arrival before travel. You can instead pay at the airport counter yourself. That counter visit is the same visa, not a product you must buy from us. The e-VOA must be used within 90 days of issue or you need a new one.',
    },
    {
      q: 'What is the Indonesia visa fee for an Indian passport?',
      a: 'Immigration lists Rp 500,000 for the 30-day B1 visa, whether you pay online for the e-VOA or at the bank counter in the airport. The verification fee on that page is Rp 0. Card payments can add a bank charge. The rupee line on this page is a conversion snapshot, not an RBI rate. There is no stored fee for a different visa type. Verify with official source if you need a stay beyond this B1 visa.',
    },
    {
      q: 'How long does an Indonesia e-VOA take?',
      a: 'The B1 page says the electronic visa on arrival is sent to the account and email within one times 24 hours. That is the only processing time stored here. The checkpoint visa is issued on arrival after you pay. Neither timing is a promise from Takeotrip. We file the e-VOA and immigration decides. If the message does not arrive, check the official e-visa account before you fly. Do not assume a longer visa uses the same clock.',
    },
    {
      q: 'What documents are required for an Indonesia visa from India?',
      a: 'The B1 page asks for a passport valid at least six months, a colour photo from the last year, and a return or onward ticket. An online-visa note also says JPG or PNG up to 200 KB. The B1 page does not repeat that limit. No bank statement is listed, so we do not add one. An arrival card is required within three days before arrival. That card is not a visa.',
    },
    {
      q: 'Is Indonesia visa-free for Indians?',
      a: 'No. The stored notes call this a visa on arrival, including the electronic version. MEA also says 30 days, single entry, extendable once. You need the visa even if you pay at the airport instead of asking Takeotrip to file it. An arrival card is a separate step and we do not sell it as a visa. Work is not allowed on this B1 stay. Confirm imigrasi.go.id before you travel, because the subject list can be reviewed.',
    },
  ],
  malaysia: [
    {
      q: 'Is Malaysia visa-free for Indian passport holders?',
      a: 'Until 31 December 2026, the High Commission of Malaysia in New Delhi says Indian nationals can enter for up to 30 days for business, tourism, a social visit, or transit. Takeotrip does not sell an application for a trip that fits that waiver. You still need a passport valid at least six months, a confirmed return flight, a confirmed hotel booking, and the Malaysia Digital Arrival Card submitted online within three days before arrival. The card is not a visa.',
    },
    {
      q: 'How to apply for a Malaysia visa from India?',
      a: 'Apply on Takeotrip only when the waiver does not cover the trip, for example a longer stay, employment, or study. Immigration still lists India among countries that otherwise need a visa, with the exemption note until 31 December 2026. The official e-visa site is malaysiavisa.imi.gov.my. We file that visa through the official channel. We do not file a visa for a 30-day social visit inside the waiver. The Malaysian authorities decide the outcome.',
    },
    {
      q: 'What is the Malaysia visa fee for Indians?',
      a: 'There is no visa fee for a stay inside the waiver. If an e-visa is required, the official fee table says the visa fee is based on nationality and does not print India\'s figure. It does print a processing charge of RM105, plus a card or e-wallet convenience charge. The rupee line on this page converts that processing charge only. Verify with official source for the nationality visa fee before you pay. Do not treat the missing figure as zero.',
    },
    {
      q: 'How long does a Malaysia visa from India take?',
      a: 'Verify with official source. The pages we read do not state a number of days, and we will not invent a processing time. The waiver itself is decided at the border if you meet the conditions. It is not a filing queue. If you need an e-visa, you apply on Takeotrip and we submit it. Approval is not guaranteed and we cannot promise a date. Check the official e-visa site again before you buy a non-refundable ticket.',
    },
    {
      q: 'What documents are required for a Malaysia visa from India?',
      a: 'For the waiver, the High Commission asks for six months of passport validity, a confirmed return flight, a hotel booking, and the Digital Arrival Card. For an e-visa, the official list adds a passport-sized studio photo, a return ticket if applicable, a birth certificate for a minor, and proof of paid accommodation. Photo millimetres are not stated. Verify with official source. A bank statement is not named as a fixed rule on the pages we stored.',
    },
  ],
  philippines: [
    {
      q: 'Is the Philippines visa-free for Indian tourists?',
      a: 'From 8 June 2025, Indian nationals may enter without a visa for 14 days of tourism. The stay cannot be extended. You need a passport valid six months beyond the stay, a hotel booking, proof of funds, and a return or onward ticket. Takeotrip does not file that stay. A 30-day tourism entry needs another listed visa or residence permit. Verify with the official source before a business trip.',
    },
    {
      q: 'How to apply for a Philippines visa from India?',
      a: 'Apply on Takeotrip when the visa-free stay does not cover the trip, such as transit, a long stay, or a non-tourist purpose. The e-visa site is evisa.gov.ph, and an issued e-visa is not extendible and not convertible. You can also apply at a Philippine embassy or consulate. We file only the option that needs a visa. The Philippine authorities decide. Do not send a passport number in the coming-soon enquiry used for other countries.',
    },
    {
      q: 'What is the Philippines visa fee for an Indian passport?',
      a: 'The 14-day and 30-day visa-free tourism stays have no visa fee in the announcement we stored. The New Delhi embassy page states 2,840 rupees for a single-entry 9(a) visa. A direct download returned 403 on 7 November 2026, so verify with official source before you rely on it. The e-visa page says the fee is paid by bank transfer within 48 hours and is not refunded, but it does not print the amount. We will not guess that figure.',
    },
    {
      q: 'How long does a Philippines visa from India take?',
      a: 'Visa-free entry is decided at the airport, not by a filing clock. For a 9(a) visa, the New Delhi embassy page says at least eight working days after a complete file is received. Verify with official source, because that page did not download cleanly on 7 November 2026. The e-visa page we read does not state a number of days. Takeotrip cannot promise a date and does not guarantee approval. The Philippine authorities decide.',
    },
    {
      q: 'What documents are required for a Philippines visa from India?',
      a: 'For 14-day tourism, the announcement asks for a passport valid six months beyond the stay, a hotel booking, proof of funds, and a return or onward ticket. It does not define the proof of funds or a photo size. The 30-day entry adds the other visa or residence permit. Photo size and a bank-statement format for the e-visa are not on the pages we could read. Verify with official source rather than guessing a measurement.',
    },
  ],
};

export const budgetFaqs: FaqItem[] = [
  {
    q: 'Is the trip budget a quote?',
    a: 'No. The total adds a flight amount to hotel, food, and local transport amounts on the form. Hotel, food, and local transport start as round illustrative numbers, not surveyed prices and not hotel quotes. You can type over every box. Takeotrip does not hold a seat or a room at that total.',
  },
  {
    q: 'Where does the flight amount come from?',
    a: 'The form asks the same cached-fare search used on the flights pages, for one adult, round trip, in rupees, then multiplies by the travellers. If the server has no fare token, the line says sample and is not a cached price. If nothing comes back, the flight box stays at what you typed, including zero. The search link uses the trip-budget marker path.',
  },
  {
    q: 'How are nights and rooms counted?',
    a: 'Nights are the days between the departure date and the return date. The return date is not an extra night. Rooms start at one for every two travellers, rounded up, and you can change that number. Hotel is per room per night. Food and local transport are per person per night. There is no automatic tax or buffer.',
  },
  {
    q: 'Why is the destination total missing?',
    a: 'The second total uses European Central Bank reference rates from the currency converter. It appears only when that currency is in the loaded set. The dirham, for example, is not in the ECB set, so a Dubai trip shows rupees only. The rate is not a bank buying rate. Assumptions are written in docs/TRIP-BUDGET.md.',
  },
];

export const visaMapFaqs: FaqItem[] = [
  {
    q: 'Is the visa map a guarantee I can enter?',
    a: 'No. The map is a reading aid for ordinary Indian passports. Rules change, and an officer decides at the border. Confirm the official source before you buy a ticket. Takeotrip is not an embassy. A colour only repeats the category stored for that country. If the row says check the official source, we did not assign visa-free, visa on arrival, e-visa, or visa required.',
  },
  {
    q: 'Where do the visa-map categories come from?',
    a: 'Countries with a category other than check the official source use India\'s Ministry of External Affairs visa page, checked on 6 November 2026, unless a launch country has a later note. The seven countries where Takeotrip files were read from the official pages named on each visa page, checked on 7 November 2026. Henley and Timatic were not used for this map. A blank or uncertain row is not a guess.',
  },
  {
    q: 'Which countries can I file with Takeotrip?',
    a: 'Filing is open for Thailand, the United Arab Emirates, Cambodia, Vietnam, Indonesia, Malaysia, and the Philippines. Those rows link to the visa page where the sourced note and the form live. Every other country on the map is notes only, or still marked check the official source. A map colour does not mean we submit an application.',
  },
  {
    q: 'What if the map and the embassy disagree?',
    a: 'Use the embassy, immigration, or consulate page. The map can lag, and two official pages can disagree, as the Thailand stay length does. The list shows the date we checked and a source link when we have one. Do not treat a colour as newer than the government page. If you need a visa, read the country page before you pay.',
  },
];

export const currencyFaqs: FaqItem[] = [
  {
    q: 'Are these live currency rates?',
    a: 'No. Takeotrip uses European Central Bank reference rates through the Frankfurter API. The ECB publishes a reference rate once on a business day, not a live tick. The label says reference rates, updated once each business day. They are not a buying or selling rate. A bank or a forex card adds its own markup. The figure can be revised, so check it again before you exchange money.',
  },
  {
    q: 'Which currencies can this converter use?',
    a: 'The menus list every currency in the latest ECB set Frankfurter returned. Nine cards use that set directly: dollar, euro, pound, Singapore dollar, baht, ringgit, Australian dollar, Canadian dollar, and yen. The tenth card is the UAE dirham. The dirham is not an ECB rate. It applies the Central Bank of the UAE figure of 3.6725 dirhams per dollar to the ECB dollar rate, and the card says it is derived from that peg.',
  },
  {
    q: 'Why might the rate date not be today?',
    a: 'The ECB does not publish a reference rate on weekends or on some holidays. The date on the card is the reference date, which can be the previous business day. A change is shown only against the previous date in the same response. If that earlier rate is missing, the card does not show a change. Takeotrip does not fill the gap with an estimated move.',
  },
  {
    q: 'Does this converter move money or book a ticket?',
    a: 'No. The converter is free and it does not book a flight or send money. Frankfurter allows commercial use of the API, and the ECB allows reuse of its statistics when the source is quoted. This page quotes ECB statistics. The rate is for planning a trip. The price a bank or a card charges can be different from the reference rate shown here.',
  },
];

export const dealFaqs: FaqItem[] = [
  {
    q: 'Are the deals page fares the price I will pay?',
    a: 'Cached fares on this page come from Travelpayouts price data, which is built from earlier searches and can be several days old. The figure is a starting point for one adult on a round trip, in rupees. It is not a checkout price, a hold, or a promise from an airline. Open the search to see what is offered now. The amount can move before you book.',
  },
  {
    q: 'Why is the deals list empty?',
    a: 'This page never fills in sample or invented fares. If the server has no Travelpayouts token, or the cache has no row for that city and those dates, the sections stay empty and say so. A weekend with no cached fare is skipped rather than given a placeholder price. Try another origin, or use flight search for dates you choose yourself.',
  },
  {
    q: 'What does a weekend getaway mean here?',
    a: 'A Friday to Sunday trip leaves on Friday and returns on Sunday. A Saturday to Monday trip leaves on Saturday and returns on Monday. The page lists the next few of each, starting from the coming weekend in India time. The destination is one city the search can price from your origin. It is not a ranked list of the best weekends, and the fare is cached.',
  },
  {
    q: 'Do the deal cards include a discount?',
    a: 'No. Nothing on this page is marked down, crossed out, or labelled as a percent off. The price line is the cached fare we received, shown as from that many rupees per person. Taxes and bags may differ once you reach the airline or agency. The card opens Takeotrip search for the same route and dates, where the booking link carries the site marker.',
  },
];

export const statusFaqs: FaqItem[] = [
  {
    q: 'Where does Takeotrip get a flight status?',
    a: 'Takeotrip does not look up a delay, a gate, or a departure time, and it does not call a status feed. Search opens the airline\'s official status page in a new tab. Status comes from the airline\'s official site, not Takeotrip. When that site can read a flight number from the link, the number is included. When it cannot, this page shows the number and the date so you can copy them.',
  },
  {
    q: 'Which airlines can this status page open?',
    a: 'The menu opens Air India (AI), IndiGo (6E), Air India Express (IX), Akasa Air (QP), SpiceJet (SG), and AirAsia (AK). Typing 6E2341 selects IndiGo and uses 2341 as the number. Digits alone need an airline from the menu. A code that is not in that list stays on this page, and no status request is sent. Aircraft positions are a different page and are not a flight-number check.',
  },
  {
    q: 'Will the airline page already contain my flight number?',
    a: 'Only when that airline\'s page was seen to read the number from the web address. On 11 November 2026, Air India Express filled 2341 from flightCode, and the date stayed on their control. SpiceJet\'s script reads flightNo into the flight-number field. Akasa Air left its box empty. Air India and IndiGo open with no number in the address. Use Copy flight number if the box is empty.',
  },
  {
    q: 'Does Takeotrip store the flight number I search?',
    a: 'The last few searches stay in this browser so the form can be filled again on this device. The flight number and date are not sent to a Takeotrip server, and this form does not ask for a name or an email. Clearing site data for this site removes the list. The airline you open may record the visit under its own policy. That record is not a Takeotrip account.',
  },
];
