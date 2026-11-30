export const quickActions = [
  {
    id: "inspect-message",
    to: "/chatbot?tab=analyzer",
    tone: "cyan",
    title: {
      en: "Got a suspicious SMS or email?",
      hi: "क्या कोई संदिग्ध SMS या ईमेल मिला है?",
    },
    description: {
      en: "Paste it into the Phishing Inspector for an instant 0–100 risk score and red-flag breakdown.",
      hi: "इसे फ़िशिंग विश्लेषक में पेस्ट करें और तुरंत 0–100 जोखिम स्कोर व खतरे के संकेत देखें।",
    },
    cta: {
      en: "Scan a Message Now",
      hi: "संदेश अभी जांचें",
    },
  },
  {
    id: "emergency-help",
    to: "/chatbot?prompt=emergency",
    tone: "rose",
    title: {
      en: "Clicked a bad link or shared OTP?",
      hi: "गलत लिंक खोला या OTP साझा कर दिया?",
    },
    description: {
      en: "Follow immediate containment steps and report financial fraud right away at 1930 / cybercrime.gov.in.",
      hi: "तुरंत बचाव के कदम देखें और वित्तीय धोखाधड़ी की रिपोर्ट 1930 / cybercrime.gov.in पर करें।",
    },
    cta: {
      en: "Get Emergency Steps",
      hi: "आपातकालीन कदम देखें",
    },
  },
  {
    id: "practice-simulators",
    to: "/challenges",
    tone: "emerald",
    title: {
      en: "Want to practice spotting scams?",
      hi: "स्कैम पहचानने का अभ्यास करना चाहते हैं?",
    },
    description: {
      en: "Try realistic email inbox, UPI/QR decision, and password labs—safe to make mistakes while learning.",
      hi: "असली जैसे ईमेल इनबॉक्स, UPI/QR और पासवर्ड लैब में बिना किसी जोखिम के अभ्यास करें।",
    },
    cta: {
      en: "Try Interactive Labs",
      hi: "इंटरैक्टिव लैब शुरू करें",
    },
  },
];

export const howItWorksSteps = [
  {
    step: "01",
    to: "/awareness",
    title: {
      en: "Watch 2-Min Lessons",
      hi: "2-मिनट के पाठ देखें",
    },
    description: {
      en: "Short, easy-to-follow videos in English & Hindi explaining how common scams actually work.",
      hi: "अंग्रेजी और हिंदी में छोटे, आसान वीडियो जो दिखाते हैं कि आम स्कैम कैसे काम करते हैं।",
    },
    cta: { en: "Open Videos", hi: "वीडियो देखें" },
  },
  {
    step: "02",
    to: "/challenges",
    title: {
      en: "Practice in Safe Simulators",
      hi: "सुरक्षित सिम्युलेटर में अभ्यास करें",
    },
    description: {
      en: "Inspect mock phishing emails, reject fake UPI/QR requests, and test passphrase strength.",
      hi: "नकली ईमेल जांचें, फर्जी UPI/QR अनुरोध पहचानें और पासफ़्रेज़ की मजबूती परखें।",
    },
    cta: { en: "Launch Simulators", hi: "सिम्युलेटर खोलें" },
  },
  {
    step: "03",
    to: "/assessment",
    title: {
      en: "Test Your Readiness",
      hi: "अपनी तैयारी परखें",
    },
    description: {
      en: "Take 10-question topic quizzes or the 20-question mixed test with instant explanations.",
      hi: "10-प्रश्नों के विषय क्विज़ या 20-प्रश्नों की मिश्रित परीक्षा दें और तुरंत व्याख्या पाएं।",
    },
    cta: { en: "Take Assessment", hi: "मूल्यांकन दें" },
  },
  {
    step: "04",
    to: "/chatbot",
    title: {
      en: "Ask Local AI Anytime",
      hi: "कभी भी स्थानीय AI से पूछें",
    },
    description: {
      en: "Chat privately with Kavach-Net-1M or scan suspicious texts—100% local on your machine.",
      hi: "Kavach-Net-1M से निजी रूप से पूछें या संदिग्ध टेक्स्ट जांचें—100% आपके डिवाइस पर।",
    },
    cta: { en: "Open AI Assistant", hi: "AI सहायक खोलें" },
  },
];

export const everydayThreats = [
  {
    categoryId: "upi",
    title: {
      en: "UPI & QR Code Fraud",
      hi: "UPI और QR कोड धोखाधड़ी",
    },
    summary: {
      en: "Fake buyers sending 'receive money' QR codes or collect requests.",
      hi: "नकली खरीदार जो 'पैसे पाने' के नाम पर QR कोड या Collect Request भेजते हैं।",
    },
    goldenRule: {
      en: "Golden Rule: You NEVER enter your UPI PIN to receive money.",
      hi: "सुनहरा नियम: पैसे प्राप्त करने के लिए कभी UPI PIN नहीं डालना पड़ता।",
    },
  },
  {
    categoryId: "otp-banking",
    title: {
      en: "OTP & Fake KYC Calls",
      hi: "OTP और नकली KYC कॉल",
    },
    summary: {
      en: "Callers threatening account closure unless you share OTP or install AnyDesk.",
      hi: "खाता बंद होने की धमकी देकर OTP या AnyDesk ऐप इंस्टॉल कराने वाले कॉलर।",
    },
    goldenRule: {
      en: "Golden Rule: Banks never ask for OTP, CVV, or screen sharing.",
      hi: "सुनहरा नियम: बैंक कभी भी OTP, CVV या स्क्रीन-शेयरिंग नहीं मांगते।",
    },
  },
  {
    categoryId: "phishing",
    title: {
      en: "Phishing Links & Emails",
      hi: "फ़िशिंग लिंक और ईमेल",
    },
    summary: {
      en: "Urgent bank, parcel, or reward links leading to lookalike login pages.",
      hi: "बैंक, पार्सल या इनाम के नाम पर नकली लॉगिन पेज पर ले जाने वाले लिंक।",
    },
    goldenRule: {
      en: "Golden Rule: Never click urgent links—open the official app directly.",
      hi: "सुनहरा नियम: जल्दबाजी वाले लिंक न खोलें—सीधे आधिकारिक ऐप खोलें।",
    },
  },
  {
    categoryId: "passwords",
    title: {
      en: "Passwords & Account Takeover",
      hi: "पासवर्ड और अकाउंट सुरक्षा",
    },
    summary: {
      en: "Reused weak passwords leaked in data breaches across multiple sites.",
      hi: "एक ही कमजोर पासवर्ड कई जगह रखने से एक लीक में सभी खातों का खतरा।",
    },
    goldenRule: {
      en: "Golden Rule: Use unique 14+ char passphrases + Authenticator MFA/Passkeys.",
      hi: "सुनहरा नियम: हर खाते के लिए अलग लंबा पासफ़्रेज़ और MFA/पासकी रखें।",
    },
  },
  {
    categoryId: "online-shopping",
    title: {
      en: "Fake Shopping & Job Scams",
      hi: "नकली शॉपिंग और जॉब स्कैम",
    },
    summary: {
      en: "90% discount traps and work-from-home offers asking upfront fees.",
      hi: "90% छूट के लालच और घर बैठे नौकरी के नाम पर रजिस्ट्रेशन फीस की मांग।",
    },
    goldenRule: {
      en: "Golden Rule: Real employers and genuine stores don't ask UPI deposits first.",
      hi: "सुनहरा नियम: असली कंपनियां पहले रजिस्ट्रेशन शुल्क या UPI जमा नहीं मांगतीं।",
    },
  },
  {
    categoryId: "public-wifi",
    title: {
      en: "Public Wi-Fi & Evil Twins",
      hi: "पब्लिक Wi-Fi और ईविल ट्विन",
    },
    summary: {
      en: "Free airport or cafe hotspots intercepting logins and unencrypted traffic.",
      hi: "एयरपोर्ट या कैफे के फ्री Wi-Fi पर लॉगिन और डेटा की जासूसी का खतरा।",
    },
    goldenRule: {
      en: "Golden Rule: Use your mobile hotspot or VPN for banking & payments.",
      hi: "सुनहरा नियम: बैंकिंग व पेमेंट के लिए हमेशा मोबाइल डेटा या VPN इस्तेमाल करें।",
    },
  },
];

export const categoryDescriptions = {
  phishing: {
    en: "Spot spoofed sender domains, urgency traps, and fake login alerts.",
    hi: "नकली प्रेषक डोमेन, जल्दबाजी के जाल और फर्जी लॉगिन अलर्ट पहचानें।",
  },
  "otp-banking": {
    en: "Defend against fake KYC calls, CVV lures, and remote-access scams.",
    hi: "नकली KYC कॉल, CVV जाल और रिमोट-एक्सेस ऐप धोखाधड़ी से बचें।",
  },
  upi: {
    en: "Master UPI PIN safety, collect requests, and payment verification.",
    hi: "UPI PIN नियम, Collect Request और असली भुगतान पुष्टि की जांच सीखें।",
  },
  passwords: {
    en: "Build strong passphrases, use password managers, and enable MFA.",
    hi: "मजबूत पासफ़्रेज़, पासवर्ड मैनेजर और MFA सुरक्षा का सही उपयोग जानें।",
  },
  "social-engineering": {
    en: "Recognize fear, authority, and impersonation manipulation tactics.",
    hi: "डर, दबाव और नकली पहचान के मनोवैज्ञानिक जाल को पहचानें।",
  },
  "fake-websites": {
    en: "Inspect lookalike URLs, typosquatting, and deceptive HTTPS pages.",
    hi: "मिलते-जुलते URL, टाइपोस्क्वाटिंग और नकली HTTPS वेबसाइटों की जांच करें।",
  },
  "online-shopping": {
    en: "Avoid unbelievable discount traps and off-platform payment scams.",
    hi: "अविश्वसनीय छूट और असुरक्षित डायरेक्ट पेमेंट धोखाधड़ी से बचें।",
  },
  "public-wifi": {
    en: "Stay safe from Evil Twin hotspots and unsecured open Wi-Fi.",
    hi: "ईविल ट्विन हॉटस्पॉट और असुरक्षित पब्लिक Wi-Fi के खतरों से बचें।",
  },
  "job-scams": {
    en: "Identify fake offer letters, Telegram tasks, and upfront fee lures.",
    hi: "नकली ऑफर लेटर, Telegram टास्क और अग्रिम फीस मांगने वाले स्कैम पहचानें।",
  },
  "qr-scams": {
    en: "Stop QR reverse-payment tricks and tampered merchant stickers.",
    hi: "QR पेमेंट धोखाधड़ी और बदले गए दुकानदार QR स्टिकर से सावधान रहें।",
  },
  "social-media": {
    en: "Prevent account takeover, giveaway scams, and oversharing risks.",
    hi: "अकाउंट हैक, फर्जी गिवअवे और अधिक जानकारी साझा करने के खतरे रोकें।",
  },
};

export const assessmentTopicsList = [
  { id: "phishing", name: { en: "Phishing", hi: "फ़िशिंग" } },
  { id: "otp-banking", name: { en: "OTP & Banking Fraud", hi: "OTP और बैंकिंग धोखाधड़ी" } },
  { id: "upi", name: { en: "UPI Scams", hi: "UPI धोखाधड़ी" } },
  { id: "passwords", name: { en: "Passwords", hi: "पासवर्ड" } },
  { id: "social-engineering", name: { en: "Social Engineering", hi: "सोशल इंजीनियरिंग" } },
  { id: "fake-websites", name: { en: "Fake Websites", hi: "नकली वेबसाइट" } },
  { id: "online-shopping", name: { en: "Online Shopping", hi: "ऑनलाइन शॉपिंग" } },
  { id: "public-wifi", name: { en: "Public Wi-Fi", hi: "पब्लिक Wi-Fi" } },
  { id: "job-scams", name: { en: "Job Scams", hi: "जॉब स्कैम" } },
  { id: "qr-scams", name: { en: "QR Code Scams", hi: "QR कोड स्कैम" } },
  { id: "social-media", name: { en: "Social Media Safety", hi: "सोशल मीडिया सुरक्षा" } },
];
