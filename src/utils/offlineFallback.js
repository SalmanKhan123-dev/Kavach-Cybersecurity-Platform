const BRAND_LOOKALIKES = [
  { brand: "paypal", regex: /paypa[1l]|paypai/i },
  { brand: "sbi", regex: /sb[1i]-?(online|kyc|bank|alert)/i },
  { brand: "hdfc", regex: /hdfc-?(kyc|verify|update|login)/i },
  { brand: "icici", regex: /icic[1i]-?(kyc|verify|update)/i },
  { brand: "amazon", regex: /amaz[0o]n-?(pay|verify|prize)/i },
  { brand: "microsoft", regex: /micros[0o]ft|m1crosoft/i },
];

export function analyzePhishingClientFallback(text, language = "en") {
  const isHi = language === "hi";
  const lower = text.toLowerCase();
  const flags = [];
  let score = 10;

  const rules = [
    {
      re: /(urgent|immediate|suspended|blocked|24 hours|within 10 minutes|खाता बंद|तुरंत)/i,
      en: "High-urgency or account-suspension coercion tactic",
      hi: "तत्काल कार्रवाई या खाता बंद होने का दबाव बनाने वाली भाषा",
      w: 25,
    },
    {
      re: /(verify your identity|confirm password|enter otp|cvv|share pin|अपना otp|पिन दर्ज)/i,
      en: "Credential, OTP, PIN, or CVV harvesting request",
      hi: "पासवर्ड, OTP, PIN या CVV मांगने का प्रयास",
      w: 30,
    },
    {
      re: /(bit\.ly|tinyurl|is\.gd|t\.co|cutt\.ly)/i,
      en: "Shortened URL hiding the true destination",
      hi: "असली वेबसाइट छिपाने वाला छोटा (Shortened) लिंक",
      w: 25,
    },
    {
      re: /(https?:\/\/\d{1,3}(?:\.\d{1,3}){3})/i,
      en: "IP-literal URL instead of a verified domain name",
      hi: "सत्यापित डोमेन के बजाय सीधे IP पते वाला लिंक",
      w: 30,
    },
    {
      re: /(\.exe|\.scr|\.bat|\.zip|\.iso|\.apk|\.vbs)\b/i,
      en: "High-risk executable or archive attachment mentioned",
      hi: "संदिग्ध अटैचमेंट (.zip/.apk/.exe) का उल्लेख",
      w: 30,
    },
    {
      re: /(anydesk|teamviewer|quicksupport|screen share)/i,
      en: "Remote screen-sharing app lure (common KYC/refund scam)",
      hi: "रिमोट स्क्रीन-शेयरिंग ऐप डाउनलोड कराने की चाल",
      w: 35,
    },
    {
      re: /\.(xyz|top|tk|ml|ga|cf)\b/i,
      en: "High-abuse top-level domain (.xyz/.top/.tk) detected",
      hi: "अक्सर स्कैम में उपयोग होने वाला संदिग्ध डोमेन (.xyz/.top/.tk)",
      w: 20,
    },
  ];

  for (const rule of rules) {
    if (rule.re.test(lower)) {
      flags.push(isHi ? rule.hi : rule.en);
      score += rule.w;
    }
  }

  for (const item of BRAND_LOOKALIKES) {
    if (item.regex.test(lower)) {
      flags.push(
        isHi
          ? `ब्रांड नकल / टाइपोस्क्वाटिंग संकेत (${item.brand})`
          : `Possible brand lookalike / typosquatting (${item.brand})`
      );
      score += 25;
      break;
    }
  }

  const urls = text.match(/https?:\/\/[^\s<>")]+/gi) || [];
  if (urls.length > 0 && flags.length === 0) {
    flags.push(
      isHi
        ? "संदेश में बाहरी लिंक मौजूद है — क्लिक करने से पहले डोमेन जांचें"
        : "External URL detected — verify the root domain before opening"
    );
    score += 10;
  }

  const finalScore = Math.min(score, 100);

  let riskLevel;
  let verdict;
  if (finalScore >= 70) {
    riskLevel = isHi ? "गंभीर फ़िशिंग खतरा (ऑफ़लाइन)" : "CRITICAL PHISHING THREAT (OFFLINE)";
    verdict = isHi
      ? "क्लिक न करें, जवाब न दें और पासवर्ड या OTP कभी साझा न करें।"
      : "DO NOT CLICK, DO NOT REPLY, and never share passwords, PINs, or OTPs.";
  } else if (finalScore >= 40) {
    riskLevel = isHi ? "संदिग्ध संदेश (ऑफ़लाइन)" : "SUSPICIOUS / POTENTIAL SCAM (OFFLINE)";
    verdict = isHi
      ? "सावधानी बरतें और आधिकारिक ऐप या वेबसाइट से स्वयं पुष्टि करें।"
      : "Exercise caution and independently verify through the official app or site.";
  } else {
    riskLevel = isHi ? "कम जोखिम (ऑफ़लाइन)" : "LOW RISK MESSAGE (OFFLINE)";
    verdict = isHi
      ? "कोई स्पष्ट फ़िशिंग संकेत नहीं मिला, फिर भी अनपेक्षित भुगतान/लॉगिन अनुरोध जांचें।"
      : "No blatant phishing flags found, though always verify unexpected requests.";
  }

  return {
    score: finalScore,
    risk_level: riskLevel,
    verdict,
    red_flags: flags,
    flag_count: flags.length,
    extracted_urls: urls,
    offline_fallback: true,
  };
}

export function answerOfflineFallback(message, language = "en") {
  const isHi = language === "hi" || /[\u0900-\u097F]/.test(message);
  const lower = message.toLowerCase();

  if (/(clicked|entered|typed|shared|hacked|पैसे कट|लिंक खोल|पासवर्ड बता)/.test(lower)) {
    return isHi
      ? "🚨 **तत्काल सुरक्षा कदम (ऑफ़लाइन मोड)**\n\n1. संदिग्ध वेबसाइट तुरंत बंद करें और इंटरनेट डिस्कनेक्ट करें।\n2. किसी सुरक्षित डिवाइस से पासवर्ड बदलें और 2FA चालू करें।\n3. बैंकिंग/UPI डेटा साझा हुआ हो तो तुरंत बैंक को सूचित करें और **1930** (cybercrime.gov.in) पर रिपोर्ट करें।"
      : "🚨 **Immediate Containment Steps (Offline Mode)**\n\n1. Close the suspicious page and disconnect Wi-Fi/data if malware is suspected.\n2. Change exposed passwords immediately from a trusted device and enable MFA.\n3. If banking/OTP was shared, call your bank immediately and report at **1930** (`cybercrime.gov.in`).";
  }

  if (/(upi|pin|qr|यूपीआई|क्यूआर)/.test(lower)) {
    return isHi
      ? "### 🛡️ UPI व QR सुरक्षा नियम (ऑफ़लाइन मोड)\n\n1. पैसे **प्राप्त** करने के लिए कभी भी UPI PIN नहीं डालना पड़ता।\n2. रिफंड या इनाम के नाम पर कोई QR कोड स्कैन न करें।\n3. PIN डालने से पहले ऐप में प्राप्तकर्ता का नाम और राशि अवश्य जांचें।"
      : "### 🛡️ UPI & QR Safety Rules (Offline Mode)\n\n1. You **never** enter a UPI PIN or scan a QR code to **receive** money.\n2. Always verify the recipient name and exact amount inside your UPI app before authorizing.\n3. Never trust payment screenshots—check your own bank/UPI transaction history.";
  }

  if (/(phish|email|link|फ़िशिंग|ईमेल)/.test(lower)) {
    return isHi
      ? "### 🛡️ फ़िशिंग पहचानने के नियम (ऑफ़लाइन मोड)\n\n- **प्रेषक डोमेन जांचें**: `paypa1.com` जैसे मिलते-जुलते नामों से सावधान रहें।\n- **जल्दबाजी के दबाव से बचें**: '24 घंटे में खाता बंद' जैसी धमकियों पर सीधे आधिकारिक ऐप खोलकर जांचें।\n- **OTP/पासवर्ड कभी साझा न करें**।"
      : "### 🛡️ Spotting Phishing Emails (Offline Mode)\n\n- **Inspect the root domain**: Look out for typosquatted domains like `paypa1-support.xyz`.\n- **Resist urgency traps**: Never click 'Account suspended in 24h' links—visit the official app directly.\n- **Use the Phishing Inspector tab** above to scan suspicious text offline or online.";
  }

  return isHi
    ? "⚠️ **स्थानीय AI सर्वर ऑफ़लाइन है**\n\nपूर्ण `Kavach-Net-1M` न्यूरल सहायता के लिए `CyberBot-main` फ़ोल्डर में `python app.py` चलाएं। तब तक आप **फ़िशिंग विश्लेषक** टैब या **/challenges** व **/assessment** पेज का उपयोग कर सकते हैं।"
    : "⚠️ **Local AI Server Offline**\n\nRun `python app.py` inside `CyberBot-main` for full `Kavach-Net-1M` neural inference and interactive quizzes. Meanwhile, you can still scan suspicious messages in the **Phishing Inspector** tab or practice in **/challenges** and **/assessment**.";
}
