This file is an old Netlify guide. Do not follow it. The site runs on Vercel or Cloudflare Pages. Use DEPLOY.md.

# Takeotrip को लाइव कैसे करें

यह गाइड मालिक के लिए है। हर कदम एक-एक करके करें। अंग्रेज़ी के बटन और variable के नाम ज्यों के त्यों रखे गए हैं, क्योंकि स्क्रीन पर वही लिखे होते हैं।

यह फ़ाइल कुछ भी deploy नहीं करती। Netlify, Supabase, Resend, डोमेन रजिस्ट्रार, या Google के अकाउंट में यहाँ से कोई बदलाव नहीं होता। आप खुद लॉग इन करके क्लिक करेंगे।

तारीख जब ये बातें कोड और सार्वजनिक दस्तावेज़ से मिलाई गईं: 7 नवम्बर 2026।

दस्तावेज़ जो देखे गए:

- Netlify: [Deploy from your repository](https://docs.netlify.com/start/quickstarts/deploy-from-repository/), [Git workflows](https://docs.netlify.com/build/git-workflows/overview/), [Repository permissions](https://docs.netlify.com/build/git-workflows/repo-permissions-linking/), [changelog: Cursor Origin](https://www.netlify.com/changelog/2026-09-10-cursor-origin-git-provider/), [external DNS](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/), [HTTPS](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/), [SSL troubleshooting](https://docs.netlify.com/manage/domains/troubleshooting/troubleshoot-ssl-and-https/), [environment variables](https://docs.netlify.com/build/environment-variables/get-started/), [scheduled functions](https://docs.netlify.com/build/functions/scheduled-functions/)
- Supabase: [API keys](https://supabase.com/docs/guides/getting-started/api-keys)
- Google: [Add a property](https://support.google.com/webmasters/answer/34592), [Sitemaps report](https://support.google.com/webmasters/answer/7451001)

अगर कोई स्क्रीन का नाम बदल गया हो, तो उसी दस्तावेज़ का नया पाठ मानें। इस फ़ाइल का पुराना अनुमान न मानें।

## अभी असली पासपोर्ट न लें

साइट पर सात देशों का visa फॉर्म है। फिर भी असली पासपोर्ट नंबर या असली स्कैन तब तक न माँगें जब तक इस गाइड का आखिरी खंड “असली पासपोर्ट से पहले” पूरा न हो।

जाँच के लिए नकली नाम, अपना ईमेल, और एक खाली तस्वीर काफ़ी है। किसी यात्री का, या अपना, असली पासपोर्ट इस जाँच में न डालें।

## सबसे सुरक्षित क्रम

1. Netlify पर Origin repo जोड़ें और पहला build सफल होने दें।
2. Secrets अपने कंप्यूटर पर बनाएँ और Netlify के environment variables में चिपकाएँ। चैट, ईमेल, या repo में न डालें।
3. Supabase में `supabase/visa.sql` चलाएँ।
4. नया deploy करें, ताकि build को `SITE_URL` और fare token मिल जाए।
5. डोमेन जोड़ें। DNS की values Netlify की अपनी स्क्रीन से कॉपी करें।
6. HTTPS का ताला देखें।
7. नकली डेटा से flight, enquiry, blog, और FAQ जाँचें।
8. Browser के Network टैब में Drive स्क्रिप्ट जाँचें।
9. Google Search Console में DNS से मालिकाना हक और sitemap।
10. असली पासपोर्ट वाला खंड पढ़े बिना visa फाइलिंग शुरू न करें।

बीच का कोई कदम फेल हो तो अगले पर न जाएँ। नीचे “अगर यह कदम फेल हो” देखें।

## 1. Netlify को Origin repo से जोड़ना

Repo `raja-gautam/takeotrip` GitHub पर नहीं है। यह Cursor Origin पर है, और Origin repos निजी होते हैं।

Netlify के अपने दस्तावेज़ (7 नवम्बर 2026) Git provider की सूची में Cursor Origin लिखते हैं। GitHub, GitLab, Bitbucket, और Azure DevOps भी उसी सूची में हैं। Origin के लिए कोई अलग “Netlify के अंदर repo बनाओ” बटन नहीं है। Netlify सिर्फ़ पहले से बना Origin repo जोड़ सकता है।

Origin के लिए अलग Netlify plan खरीदने की ज़रूरत दस्तावेज़ में नहीं है। जुड़ाव OAuth से होता है: जिस Cursor user से आप अनुमति देते हैं, उसके पास इस codebase की पहुँच होनी चाहिए।

Netlify, Origin पर सिर्फ़ continuous deployment करता है। हर push के बाद build, pull request का preview, और commit status। Agent Runners और Netlify Drawer इस provider पर दस्तावेज़ के अनुसार नहीं चलते। `/admin` वाला Decap login भी Origin के साथ Git Gateway से नहीं खुलेगा। Visa desk अलग है। उसका पता `/admin/visa` है।

कदम:

1. [https://app.netlify.com](https://app.netlify.com) पर अपने Netlify अकाउंट में जाएँ।
2. **Add new project** चुनें, फिर **Import an existing project**।
3. Git provider की सूची में **Cursor Origin** चुनें। GitHub न चुनें।
4. अनुमति की स्क्रीन पर उसी Cursor अकाउंट से लॉग इन करें जिसके पास `raja-gautam/takeotrip` दिखता है। Netlify इसे Cursor के Netlify app से जोड़ता है।
5. Repo की सूची में `raja-gautam/takeotrip` चुनें।
6. Production branch `main` रखें।

### अगर repo सूची में न हो

- Cursor Origin चुना ही नहीं गया होगा। वापस जाकर provider बदलें।
- इस Cursor user को codebase नहीं दिया गया होगा। Cursor admin से पहुँच माँगें। दूसरा अकाउंट जोड़ने की कोशिश में secrets न भेजें।
- Build log में `exit status 128` आए तो Netlify को repo पढ़ने की अनुमति नहीं मिली। दस्तावेज़ कहता है: **Project configuration → Developer settings → Continuous deployment → Repository → Manage repository → Link to a different repository**, और वही repo फिर चुनें।

## 2. Build command और publish folder

`netlify.toml` में ये पहले से लिखे हैं। Import की स्क्रीन अगर कुछ और दिखाए, तो इन्हें ही लिखें। Base directory खाली छोड़ें। Repo की जड़ ही साइट है।

| सेटिंग | मूल्य |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |
| Node | `22` (`NODE_VERSION`, फ़ाइल में पहले से) |
| Branch | `main` |

`npm run build` पेज बनाता है, फिर SEO जाँच और एक निजी-रिपोर्ट जाँच चलाता है। इनमें से कोई फेल हो तो deploy रुक जाता है। यह सही व्यवहार है।

Publish folder सिर्फ़ `dist` है। `artifacts/` साइट पर नहीं जाता।

**Publish** दबाएँ। पहला deploy sample fares के साथ भी सफल हो सकता है, क्योंकि fare token अभी खाली हो सकता है। हरा deploy आने के बाद ही variables डालें।

Netlify build के दौरान repo की `.env` फ़ाइल नहीं पढ़ता। जो values काम की हैं, वे Netlify की environment variables में होनी चाहिए।

## 3. Environment variables

जगह: **Project configuration → Environment variables → Add a variable**।

हर variable के लिए:

- Deploy context: **Production**। बाकी contexts में वही secrets न फैलाएँ।
- Scope: **Builds** और **Functions** दोनों। होमपेज के fare कार्ड build के समय बनते हैं, और खोज `/api/flights` function में चलती है। Post processing या snippet injection न चुनें।
- Secret वाली values पर **Contains secret values** चालू करें, अगर चेकबॉक्स दिखे।
- Value के आगे-पीछे space न छोड़ें। `SITE_URL` के अंत में `/` न लगाएँ।
- कोई भी secret `PUBLIC_` से शुरू होने वाले नाम में न डालें।

बदलने के बाद **Deploys → Trigger deploy → Deploy site**। बिना नए deploy के पुराना build पुरानी values पर रहता है। `SITE_URL` और `BOOKINGS_COUNT` पेजों के अंदर लिख जाते हैं, इसलिए उनके बाद deploy ज़रूरी है।

`NETLIFY=true` आप खुद न लिखें। Netlify functions को यह अपने आप मिलता है। इसी से local फ़ाइल-स्टोर बंद रहता है।

### ज़रूरी

| नाम | क्या लिखें | Secret? |
| --- | --- | --- |
| `SITE_URL` | `https://takeotrip.com` | नहीं |
| `TRAVELPAYOUTS_TOKEN` | Travelpayouts के dashboard से API token | हाँ |
| `TRAVELPAYOUTS_MARKER` | Travelpayouts का affiliate marker। Book लिंक पर दिखेगा। खाली छोड़ें तो लिंक चलेगा, ट्रैकिंग नहीं होगी | नहीं। लिंक में सार्वजनिक हो जाता है |
| `SUPABASE_URL` | Supabase project URL, अंत में `/` के बिना, जैसे `https://आपका-id.supabase.co` | नहीं |
| `SUPABASE_SERVICE_ROLE_KEY` | नीचे Supabase खंड। Publishable या anon key नहीं | हाँ |
| `VISA_ENCRYPTION_KEY` | नीचे वाला 32-byte base64। बिना इसके visa फॉर्म 503 देगा | हाँ |
| `ADMIN_PASSWORD_HASH` | `npm run visa:admin` की पहली लाइन, पूरे `scrypt$...` के साथ | हाँ |
| `ADMIN_TOTP_SECRET` | उसी कमांड की दूसरी लाइन | हाँ |
| `ADMIN_EMAIL` | वही ईमेल जिससे आप `/admin/visa` खोलेंगे | नहीं, पर निजी रखें |

### ईमेल, अगर चाहिए

दोनों भरें, वरना ईमेल बंद रहता है। सफल आवेदन पर ट्रैकिंग लिंक स्क्रीन पर एक बार फिर भी दिखता है।

| नाम | क्या |
| --- | --- |
| `RESEND_API_KEY` | Resend का API key |
| `VISA_EMAIL_FROM` | Resend पर verified भेजने वाला पता |

### सुरक्षा के बाकी नाम

| नाम | अभी क्या करें |
| --- | --- |
| `VISA_RETENTION_DAYS` | `30` रखें, या खाली छोड़ें। खाली का मतलब भी 30 दिन है |
| `VISA_REQUIRE_SUPABASE` | `1` लिख सकते हैं। Netlify पर स्टोर इसके बिना भी तभी चलता है जब Supabase की दोनों values हों |
| `CRON_SECRET` | लंबी बेतरतीब लाइन, encryption key से अलग। रोज़ सफाई की जाँच के लिए |
| `UPSTASH_REDIS_REST_URL` | खाली छोड़ें जब तक Upstash न खरीदें। खाली होने पर rate limit एक instance तक है, सारी साइट पर एक गिनती नहीं |
| `UPSTASH_REDIS_REST_TOKEN` | URL के साथ ही। एक अकेला न भरें |
| `CORS_ALLOW_WWW` | खाली छोड़ें। साइट का असली पता बिना www है |
| `VISA_ALLOW_UNSCANNED_UPLOADS` | खाली छोड़ें। `1` का मतलब है फ़ाइलें बिना malware scan के स्वीकार होंगी। इस repo में scanner है ही नहीं |
| `TURNSTILE_SECRET_KEY` | खाली = captcha बंद। Honeypot और rate limit रहेंगे |
| `PUBLIC_TURNSTILE_SITE_KEY` | सिर्फ़ यही नाम `PUBLIC_` से शुरू हो सकता है। दोनों Turnstile values साथ भरें |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TEMPLATE` | तीनों खाली = WhatsApp बंद। Template में एक body variable `{{1}}` होना चाहिए |
| `WHATSAPP_TEMPLATE_LANG` | खाली छोड़ें तो `en` |
| `CONTACT_EMAIL` | असली inbox हो तभी भरें। Header वाला placeholder ईमेल काम नहीं करता |
| `BOOKINGS_COUNT` | अपनी Travelpayouts रिपोर्ट की संख्या हो तभी। खाली = काउंटर छिपा |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `STRIPE_SECRET_KEY` | खाली छोड़ें। भुगतान कोड बंद है |

Values इस गाइड में नहीं हैं। कोई नमूना key भी न चिपकाएँ।

## 4. Secrets अपने कंप्यूटर पर बनाना

ये कमांड Netlify पर नहीं चलानी। अपने कंप्यूटर पर, repo की कॉपी में, Node 22 के साथ। आउटपुट स्क्रीन पर एक बार दिखेगा। उसे Netlify में चिपकाएँ, टर्मिनल बंद करें, और स्क्रीनशॉट न लें।

Encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

जो लाइन छपे, वही `VISA_ENCRYPTION_KEY` है। 32 byte से छोटी-बड़ी key visa API को गिरा देगी। यह key बाद में बदलेंगे तो पुराने छिपे पासपोर्ट नंबर नहीं खुलेंगे।

`CRON_SECRET` के लिए वही कमांड दूसरी बार चलाएँ। पहली लाइन दोबारा इस्तेमाल न करें।

Admin:

```bash
ADMIN_PASSWORD='यहाँ कम से कम 12 अक्षर का वाक्य' npm run visa:admin
```

पासवर्ड स्क्रीन पर दोबारा नहीं छपता। कमांड दो लाइनें देती है:

- `ADMIN_PASSWORD_HASH=scrypt$...`
- `ADMIN_TOTP_SECRET=...`

Hash की पूरी लाइन Netlify में डालें, `ADMIN_PASSWORD_HASH=` हटाकर नहीं। यानी value `scrypt$` से शुरू हो। TOTP वाली लाइन authenticator ऐप में manually जोड़ें (Google Authenticator या Authy)। ऐप जो 6 अंक दिखाए, वही `/admin/visa` पर माँगा जाएगा। ये दोनों values repo में commit न करें।

Node नहीं है तो किसी भरोसेमंद व्यक्ति से अपने कंप्यूटर पर चलवाएँ। किसी वेबसाइट पर “key generator” में पासवर्ड न डालें।

## 5. Supabase

1. [https://supabase.com/dashboard](https://supabase.com/dashboard) पर नया project बनाएँ। पासवर्ड प्रोजेक्ट का database password है। उसे Netlify की सूची में न डालें।
2. **SQL Editor → New query**।
3. Repo की फ़ाइल `supabase/visa.sql` पूरा खोलें और वही पाठ चिपकाएँ। फ़ाइल ये बनाती है:
   - टेबल `visa_records`, `visa_audit`, `visa_sessions`
   - तीनों पर row level security, और anon या authenticated के लिए कोई policy नहीं
   - Storage bucket `visa-documents`, `public = false`
4. **Run** दबाएँ। हरी सफलता के बिना आगे न बढ़ें।
5. **Table Editor** में तीनों टेबल दिखें।
6. **Storage** में `visa-documents` दिखे और Public बंद हो। अगर SQL bucket न बना पाए, तो Storage में यही नाम हाथ से बनाएँ और Public बंद रखें। कोई anon policy न जोड़ें।
7. **Project Settings → API Keys**।
   - Project URL को `SUPABASE_URL` में डालें।
   - **Publishable and secret API keys** टैब की secret key (`sb_secret_` से शुरू) को `SUPABASE_SERVICE_ROLE_KEY` में डालें। Supabase इन्हें 2026 के अंत तक पुरानी `service_role` key की जगह बताता है। Secret key RLS के पार जाती है और ब्राउज़र में 401 दे सकती है। हमारी API Netlify function में चलती है, ब्राउज़र में नहीं।
   - Publishable key या `anon` key कभी न डालें।
8. अगर बाद में visa सेव करते समय storage failed या 401 आए, तो उसी सेटिंग पेज की legacy `service_role` key (लंबी key, `anon` नहीं) इस एक variable में लगाकर नया deploy करें। दोनों keys RLS पार करती हैं। दोनों को साइट के कोड में न लिखें।

Service role की वजह से “RLS on” का मतलब यह नहीं कि anon key से डेटा सुरक्षित है और सर्वर भी रुका हुआ है। सर्वर जान-बूझकर पूरी टेबल पढ़ सकता है। इसलिए key सिर्फ़ Netlify पर रहनी चाहिए।

## 6. डोमेन takeotrip.com

जगह: **Domain management → Production domains → Add a domain → Add a domain you already own**।

`takeotrip.com` लिखें। Netlify अपने दस्तावेज़ के अनुसार apex जोड़ते ही `www.takeotrip.com` भी जोड़ देता है।

Primary domain **takeotrip.com** रखें, बिना www। कोड का `SITE_URL` यही है। Netlify तब www को apex पर भेजता है। www को primary न बनाएँ। अगर कभी बनाएँ, तो पहले `SITE_URL` को `https://www.takeotrip.com` करके नया deploy करें। अभी `CORS_ALLOW_WWW` खाली है, इसलिए ब्राउज़र का visa अनुरोध बिना www वाले पते से आना चाहिए।

Netlify बाहरी DNS पर अक्सर www को primary सुझाता है, क्योंकि बिना www वाले पते का सीधा A record उनके global CDN का पूरा रास्ता नहीं लेता। यह साइट जानबूझकर बिना www पर बनी है। वही रखें।

### DNS: स्क्रीन से कॉपी करें, याद से न लिखें

रेकॉर्ड जोड़ने से पहले Netlify में उस डोमेन के पास **Pending DNS verification** खोलें। जो host और value वहाँ लिखी हों, वही रजिस्ट्रार पर लगाएँ। इस गाइड में कोई IP या कोई फिक्स load-balancer नाम टाइप करने को नहीं कहा गया।

Netlify का बाहरी-DNS दस्तावेज़ यह फ़र्क बताता है:

- **www** एक subdomain है। उसके लिए **CNAME**। Host अक्सर `www`। Value इस साइट की अपनी Netlify स्क्रीन पर होती है। आम उदाहरण में यह `कुछ.netlify.app` होता है। High-Performance Edge वाली साइट पर दस्तावेज़ अलग subdomain बताता है। इसलिए उदाहरण न छपें, स्क्रीन छपें।
- **takeotrip.com** (apex) पर साधारण CNAME नहीं चलता। रजिस्ट्रार **ALIAS**, **ANAME**, या **flattened CNAME** दे तो दस्तावेज़ उसे बेहतर मानता है। Target फिर भी Pending DNS verification वाला ही।
- रजिस्ट्रार सिर्फ़ **A** दे तो A record लगाएँ। IP वही जो इस साइट की Netlify स्क्रीन दिखाए। दस्तावेज़ में एक उदाहरण IP भी छपा है, और वह High-Performance Edge पर गलत हो सकता है। उसे यहाँ जान-बूझकर नहीं लिखा गया।
- Apex और www दोनों रिकॉर्ड चाहिए। एक से सर्टिफिकेट अटक सकता है।
- पुराने पार्क पेज या पुराने A/CNAME मिटाएँ, वरना आधा इंटरनेट पुराना पता देखता रहेगा। MX (ईमेल) रिकॉर्ड न मिटाएँ अगर इस डोमेन पर मेल चलता है।
- फैलने में कुछ घंटे लग सकते हैं। दस्तावेज़ 24 घंटे से ज़्यादा हो जाए और साइट न खुले, तो Pending DNS वाली स्क्रीन दोबारा मिलाएँ।

Netlify DNS इस्तेमाल करना हो तो रजिस्ट्रार पर वे nameserver लिखें जो Netlify की डोमेन स्क्रीन दिखाए। वे भी यहीं से कॉपी हों, किसी ब्लॉग से नहीं।

## 7. HTTPS जाँचना

Netlify कस्टम डोमेन पर Let’s Encrypt सर्टिफिकेट अपने आप माँगता है। `*.netlify.app` पता जोड़ते ही HTTPS पर होता है। अपना डोमेन DNS के सही फैलने के बाद।

दस्तावेज़: पहली कोशिश फेल हो तो पहले 24 घंटे में हर 10 मिनट, फिर दो दिन हर घंटे। 24 घंटे में सर्टिफिकेट न बने तो अक्सर DNS गलत है। CAA रिकॉर्ड Let’s Encrypt को रोक रहा हो तो भी रुकेगा।

जाँच:

1. **Domain management → HTTPS**। सर्टिफिकेट को provisioned या issued लिखा हो। “Waiting on DNS” पर रुकें।
2. ब्राउज़र में `https://takeotrip.com` खोलें। ताला दिखे। चेतावनी आए तो आगे के टेस्ट न करें।
3. `http://takeotrip.com` भी `https://` पर आना चाहिए।
4. `https://www.takeotrip.com` खुलकर `https://takeotrip.com` पर चला जाए।

हमारी `netlify.toml` HSTS भेजती है: `max-age=15552000`। इसमें `includeSubDomains` नहीं है और `preload` नहीं है। इन्हें Netlify की किसी स्क्रीन पर चालू न करें। हर subdomain का HTTPS पक्का हुए बिना ये खतरनाक हैं। यह ताला लाइव डोमेन पर तभी असली है जब आप ऊपर की जाँच खुद करें। इस repo की जाँच लाइव HTTPS नहीं है।

## 8. नकली डेटा से जाँच

ये टेस्ट `https://takeotrip.com` पर करें, ताला आने के बाद। असली यात्री का डेटा नहीं।

### Flight search

1. होम या `/flights` पर दिल्ली से दुबई: कोड `DEL` और `DXB`।
2. तारीखें आज से लगभग एक साल के अंदर। वापसी, जाने के दिन या उसके बाद।
3. नतीजे आएँ।
4. टोकन सही है तो लिखा होगा कि fare cached है। टोकन गलत या खाली है तो **Sample fares** लिखा होगा। Sample लाइव कीमत नहीं है। Book दबाने से पहले यह पढ़ें।
5. Book लिंक Aviasales खोले। पेज के सोर्स में `TRAVELPAYOUTS_TOKEN` की value न हो। नाम blog के एक लेख में समझाने के लिए आ सकता है। कोई लंबी token value न दिखे।

अजीब कोड, जैसे `DEL' OR 1=1`, या उलटी तारीखें, खोज को नहीं चलनी चाहिए।

### Visa enquiry

जिस देश पर “Coming soon” हो, उसका पेज खोलें। **Coming soon — enquire** वाले फ़ॉर्म में नकली नाम, अपना ईमेल, और यह वाक्य लिखें: “जाँच संदेश है, असली आवेदन नहीं।” पासपोर्ट नंबर न लिखें।

Netlify → **Forms** में `visa-soon` दिखना चाहिए। यह फ़ाइल Netlify Forms में जाती है। हमारा visa validator इसे दोबारा नहीं पढ़ता। यह सीमा है, बग नहीं।

`/visa` पर `visa-enquiry` भी वही तरह का सवाल है, आवेदन नहीं।

### Visa application

सिर्फ़ इन सात में से एक पेज: UAE, Thailand, Cambodia, Vietnam, Indonesia, Malaysia, Philippines। उदाहरण: `/visa/thailand/apply`।

- नाम: `Test Traveller`
- ईमेल: अपना
- पासपोर्ट फ़ील्ड: `A1234567` जैसा नकली। किसी असली नंबर की नकल न करें।
- तारीखें भविष्य की, पासपोर्ट की एक्सपायरी भी भविष्य में।

**अपेक्षित परिणाम, जब `VISA_ALLOW_UNSCANNED_UPLOADS` खाली है:** सबमिट फ़ाइल के कदम पर रुक सकता है और यह संदेश दे सकता है: `Document upload is closed until a malware scanner is configured.` यह सुरक्षा है। फ़्लैग को `1` सिर्फ़ टेस्ट पूरा करने के लिए न करें।

ड्राफ्ट Supabase में बच सकता है, क्योंकि रिकॉर्ड फ़ाइल से पहले बनता है। `/admin/visa` खुल जाए तो उस `VT-` टेस्ट पंक्ति को डिलीट कर दें।

Scanner वाला फ़ैसला लिखे बिना, और आखिरी खंड पूरे बिना, इस फ़ॉर्म से असली स्कैन न लें। अगर कभी नकली फ़ाइल से पूरा चक्कर चलाना ही हो, तो एक खाली JPG और “TEST ONLY” लिखा एक छोटा PDF इस्तेमाल करें, ट्रैकिंग पेज पर **Delete my data** तुरंत दबाएँ, और यात्री को यह न कहें कि फ़ाइल स्कैन हुई है।

### Blog और FAQ

- `/blog` खुले। Heading “India travel blog” हो, “Journal” नहीं। एक अंग्रेज़ी लेख खुले। Category, लेखक, और पढ़ने का समय लेख पर रहें। हिंदी वाले पुराने पते अंग्रेज़ी पेज पर चले जाएँ।
- `/b2b` न खुले। यह 404 है। `/corporate` अलग से खुले रहना चाहिए।
- FAQ खंड इन पतों पर दिखे और एक सवाल खुलें: `/`, `/flights`, `/hotels`, `/holidays`, `/visa`, `/visa/thailand`, `/blog`।
- होमपेज पर breadcrumb न हो। किसी अंदर वाले पेज, जैसे `/about`, पर Home से शुरू होने वाला छोटा रास्ता हो।

## 9. Drive स्क्रिप्ट, Network टैब

Chrome में पेज खोलें। **F12** या मेनू → More tools → Developer tools। **Network**। फ़िल्टर में `tpembars` लिखें। फिर पेज reload करें।

होना चाहिए:

| पेज | Network में `tpembars` |
| --- | --- |
| `/` और `/flights`, `/visa/thailand` | एक अनुरोध `https://tpembars.com/Mzc3NjYy.js?t=377662` |
| `/admin` | कोई नहीं |
| `/admin/visa` | कोई नहीं |
| `/visa/thailand/apply` | कोई नहीं |
| `/visa/track` | कोई नहीं |

View source में भी लागू पेजों पर `tpembars.com` न हो। यह स्क्रिप्ट तीसरे पक्ष की है। सार्वजनिक पेजों पर चलने देना बाकी जोखिम है। Admin, apply, और track पर इसे बंद रखा गया है।

## 10. Google Search Console

1. [https://search.google.com/search-console](https://search.google.com/search-console) खोलें।
2. Property जोड़ते समय **Domain** चुनें, URL-prefix नहीं। डोमेन लिखें: `takeotrip.com`।
3. Google एक **TXT** रिकॉर्ड दिखाएगा। Value वही कॉपी करें जो Google दिखाए। यह गाइड वह कोड नहीं जानती। Host खाली या `@`, जैसा रजिस्ट्रार कहे।
4. यह TXT, A/CNAME के साथ अलग रिकॉर्ड है। साइट वाले A/CNAME न मिटाएँ।
5. **Verify** दबाएँ। DNS में 48 घंटे लग सकते हैं। “No TXT record” आए तो एक दिन रुककर फिर Verify करें। Value `google-site-verification=` से ज्यों की त्यों होनी चाहिए।
6. HTTPS चलने के बाद **Sitemaps** में यह पूरा URL डालें: `https://takeotrip.com/sitemap.xml`। सबमिट एक संकेत है। Google हर पेज को इंडेक्स करेगा, यह वादे में नहीं है।
7. `robots.txt` में भी लाइन है: `Sitemap: https://takeotrip.com/sitemap.xml`। यह तभी सही है जब `SITE_URL` वही हो और उसके बाद नया deploy हुआ हो।

Sitemap में सार्वजनिक पेज होते हैं। आखिरी बिल्ड में 242 Astro पेज और 243 HTML फ़ाइलें थीं। इनमें 231 इंडेक्स होने लायक पेज थे, और sitemap में भी 231। पहले का 243/244 का आँकड़ा अब पुराना है, क्योंकि `/b2b` हटा दिया गया है। `/b2b` अब पेज नहीं है और न ही वहाँ से कहीं redirect है। Blog का पता `/blog` है। `/journal` कभी route नहीं था, इसलिए उसका redirect भी नहीं है।

बाहर रहते हैं: `/404`, `/admin`, `/admin/visa`, `/search`, सातों apply पेज, और `/visa/track`। इन्हें sitemap में घुसाने की कोशिश न करें। Blog की जाँच `/blog` पर करें। Nav और heading में शब्द Blog है।

## असली पासपोर्ट से पहले

ये गेट सुरक्षा समीक्षा से हैं। पूरा होने का मतलब “सुरक्षित साबित” नहीं।

| गेट | अभी क्या हाल है |
| --- | --- |
| HTTPS ताला `https://takeotrip.com` पर | आप जाँचें। Repo यह साबित नहीं कर सकता |
| `SITE_URL` बिना स्लैश, नया deploy | ज़रूरी |
| Supabase URL और secret/service key, SQL चल चुका, bucket निजी | ज़रूरी |
| Encryption key 32 byte | ज़रूरी। बदलने पर पुराना डेटा नहीं खुलेगा |
| Admin hash, TOTP ऐप, `ADMIN_EMAIL` | `/admin/visa` खुलकर देख लें। गलत ईमेल, गलत पासवर्ड, और गलत कोड एक जैसा संदेश देते हैं |
| `VISA_ALLOW_UNSCANNED_UPLOADS` | खाली रहने दें जब तक आप लिखित रूप में न मान लें कि फ़ाइलें स्कैन नहीं होतीं। Scanner इस प्रोजेक्ट में है नहीं, और कोई स्कैनिंग कंपनी जोड़ी नहीं गई |
| Upstash दोनों values | खाली है तो rate limit हर function instance की अपनी गिनती है। Netlify एक से ज़्यादा instance चला सकता है। इसे पूरी साइट की ढाल न समझें |
| `CORS_ALLOW_WWW` | खाली, क्योंकि primary apex है |
| HSTS preload / includeSubDomains | चालू न करें |
| Resend | खाली हो तो ट्रैकिंग लिंक सिर्फ़ स्क्रीन पर एक बार दिखता है। उसे खो देंगे तो दोबारा ईमेल नहीं जाएगा |
| Retention | 30 दिन। Scheduled function रोज़ 03:00 UTC, सिर्फ़ published production deploy पर, और दस्तावेज़ के अनुसार 30 सेकंड की सीमा। प्लान बाद में बदल सकता है। बैकअप: `POST /api/visa/retain` और header `x-cron-secret`। यह कमांड किसी डेवलपर से करवाएँ। Secret URL में न लगाएँ |
| भुगतान | बंद रहना चाहिए |

जब तक upload वाला गेट जान-बूझकर न खोला जाए, फॉर्म असली स्कैन ले ही नहीं पाएगा। वह बंद रहना सही है।

## अगर यह कदम फेल हो

| लक्षण | क्या करें |
| --- | --- |
| Origin की सूची खाली | Provider Cursor Origin है या नहीं। Cursor user को codebase मिला है या नहीं |
| Build लाल | Deploy log की आखिरी लाइनें पढ़ें। SEO जाँच फेल हो तो पेज की गलती है, secret नहीं। Log में secret की value न ढूँढें और न किसी को भेजें |
| Fare हमेशा Sample | `TRAVELPAYOUTS_TOKEN` Production, Builds और Functions, फिर नया deploy। Token के आगे space न हो |
| Visa “storage” या 503, encryption की बात | `VISA_ENCRYPTION_KEY` और Supabase की दोनों values। नया deploy |
| Upload “malware scanner” | यही गेट है। टेस्ट के लिए `1` न करें |
| `/admin/visa` नहीं खुलता | ईमेल allowlist, पूरा hash, authenticator का नया 6 अंक, और साइट HTTPS हो तो cookie Secure बनती है। 30 मिनट बाद दोबारा लॉग इन |
| www खुलता है, apex नहीं | Pending DNS verification वाले दोनों रिकॉर्ड मिलाएँ |
| ताला नहीं बनता | 24 घंटे, DNS, और CAA। गलत IP याद से न लिखें |
| Search Console verify नहीं | TXT अलग रिकॉर्ड है। Google की value। एक या दो दिन रुकें |
| Enquiry Forms में नहीं | फ़ॉर्म वाला पेज deploy के बाद ही Netlify पकड़ता है। नया deploy। पासपोर्ट वहाँ न डालें |
| Drive संवेदनशील पेज पर दिखे | वह deploy पुराना हो सकता है। ताज़ा production deploy खोलें। फिर भी दिखे तो फ़ाइलिंग रोक दें |

कोई भी फेल कदम किसी को “पासवर्ड भेज दो” कहकर न सुलझाएँ।
