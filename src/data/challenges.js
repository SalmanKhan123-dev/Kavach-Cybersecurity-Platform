export const phishingInboxScenarios = [
  {
    id: "phish-1",
    fromName: "PayPal Security Desk",
    fromEmail: "billing@paypa1-support.xyz",
    replyTo: "urgent-help@mail-verify-now.top",
    subject: {
      en: "URGENT: Your account will be suspended in 24 hours",
      hi: "तत्काल चेतावनी: आपका खाता 24 घंटे में बंद कर दिया जाएगा",
    },
    body: {
      en: "Dear Customer, unusual login activity was detected. Download the attached verification form and sign in immediately to prevent permanent suspension.",
      hi: "प्रिय ग्राहक, आपके खाते में असामान्य लॉगिन देखा गया है। स्थायी निलंबन रोकने के लिए संलग्न फ़ाइल डाउनलोड करें और तुरंत साइन इन करें।",
    },
    linkText: "https://paypal.com/verify",
    actualUrl: "http://paypa1-support.xyz/auth/login.php",
    attachment: "identity-verification.zip",
    isPhishing: true,
    redFlags: {
      en: [
        "Typosquatted domain 'paypa1-support.xyz' (uses digit '1' instead of 'l' and '.xyz' TLD)",
        "Mismatched Reply-To address on a completely unrelated '.top' domain",
        "High-pressure 24-hour suspension threat",
        "Dangerous '.zip' archive attachment and HTTP login link",
      ],
      hi: [
        "नकली डोमेन 'paypa1-support.xyz' ('l' की जगह '1' और संदिग्ध '.xyz' डोमेन)",
        "अलग '.top' डोमेन पर मेल न खाने वाला Reply-To पता",
        "24 घंटे में खाता बंद होने की जल्दबाजी और डर",
        "खतरनाक '.zip' अटैचमेंट और असुरक्षित HTTP लिंक",
      ],
    },
    explanation: {
      en: "Always inspect the real sender domain and hovered URL destination—not the display name or link label.",
      hi: "हमेशा डिस्प्ले नाम या लिंक टेक्स्ट के बजाय असली प्रेषक डोमेन और लिंक का वास्तविक पता जांचें।",
    },
  },
  {
    id: "phish-2",
    fromName: "Google Account Security",
    fromEmail: "no-reply@accounts.google.com",
    replyTo: "no-reply@accounts.google.com",
    subject: {
      en: "Security alert: New sign-in on Windows",
      hi: "सुरक्षा अलर्ट: Windows पर नया साइन-इन",
    },
    body: {
      en: "Your Google Account was just signed in to from a Windows device. If this was you, no action is needed. If not, open your Google Account settings directly in your browser.",
      hi: "आपके Google खाते में अभी Windows डिवाइस से साइन-इन हुआ है। यदि यह आप थे, तो किसी कार्रवाई की आवश्यकता नहीं है। यदि नहीं, तो ब्राउज़र में सीधे अपनी खाता सेटिंग खोलें।",
    },
    linkText: "myaccount.google.com",
    actualUrl: "https://myaccount.google.com/notifications",
    attachment: null,
    isPhishing: false,
    redFlags: {
      en: [],
      hi: [],
    },
    explanation: {
      en: "Legitimate alert: genuine 'accounts.google.com' sender, HTTPS link matching the official domain, no attachments, and no demand for passwords or OTPs.",
      hi: "यह असली अलर्ट है: सही 'accounts.google.com' प्रेषक, आधिकारिक HTTPS डोमेन, कोई अटैचमेंट नहीं और पासवर्ड या OTP की कोई मांग नहीं।",
    },
  },
  {
    id: "phish-3",
    fromName: "IndiaPost Express",
    fromEmail: "dispatch@indiapost-parcel-fee.com",
    replyTo: "support@indiapost-parcel-fee.com",
    subject: {
      en: "Parcel #IN88412 on hold — Pay Rs. 25 redelivery fee",
      hi: "पार्सल #IN88412 रुका है — पुनः डिलीवरी के लिए ₹25 शुल्क दें",
    },
    body: {
      en: "Your package could not be delivered due to an incomplete address. Click the short link below to pay Rs. 25 and confirm your debit card details.",
      hi: "अधूरे पते के कारण आपका पार्सल डिलीवर नहीं हो सका। ₹25 का भुगतान करने और डेबिट कार्ड विवरण भरने के लिए नीचे दिए छोटे लिंक पर क्लिक करें।",
    },
    linkText: "Confirm Delivery",
    actualUrl: "https://bit.ly/3xParcelPay",
    attachment: null,
    isPhishing: true,
    redFlags: {
      en: [
        "Unofficial lookalike domain 'indiapost-parcel-fee.com' (real domain is indiapost.gov.in)",
        "Shortened 'bit.ly' URL hiding the true destination",
        "Tiny fee lure designed to harvest full debit card & OTP details",
      ],
      hi: [
        "नकली डोमेन 'indiapost-parcel-fee.com' (असली डोमेन indiapost.gov.in है)",
        "असली वेबसाइट छिपाने वाला छोटा 'bit.ly' लिंक",
        "कार्ड विवरण और OTP चुराने के लिए छोटी फीस का लालच",
      ],
    },
    explanation: {
      en: "Scammers use small delivery fees and shortened URLs to steal card credentials. Track parcels only on official apps or '.gov.in' sites.",
      hi: "स्कैमर्स कार्ड की जानकारी चुराने के लिए छोटी डिलीवरी फीस और शॉर्ट लिंक का उपयोग करते हैं। पार्सल केवल आधिकारिक साइट पर जांचें।",
    },
  },
  {
    id: "phish-4",
    fromName: "IT Helpdesk",
    fromEmail: "it-admin@company-portal-reset.com",
    replyTo: "helpdesk@gmail.com",
    subject: {
      en: "Mandatory Microsoft 365 Password Expiry Today",
      hi: "आज अनिवार्य Microsoft 365 पासवर्ड समाप्ति सूचना",
    },
    body: {
      en: "Your work password expires in 2 hours. Keep your same password by signing in through the link below before your mailbox is locked.",
      hi: "आपका कार्य पासवर्ड 2 घंटे में समाप्त हो रहा है। मेलबॉक्स लॉक होने से पहले नीचे दिए लिंक से साइन इन करके अपना पासवर्ड बनाए रखें।",
    },
    linkText: "Keep Current Password",
    actualUrl: "https://login.microsoftonline.com.session-check.info/auth",
    attachment: null,
    isPhishing: true,
    redFlags: {
      en: [
        "Subdomain spoofing: actual root domain is 'session-check.info', NOT 'microsoftonline.com'",
        "Reply-To points to a free '@gmail.com' address for an IT department",
        "2-hour urgency trap to bypass critical thinking",
      ],
      hi: [
        "सबडोमेन धोखा: असली डोमेन 'session-check.info' है, 'microsoftonline.com' नहीं",
        "IT विभाग के लिए मुफ्त '@gmail.com' Reply-To पता",
        "जल्दबाजी में क्लिक कराने के लिए 2 घंटे की समय सीमा",
      ],
    },
    explanation: {
      en: "Always read a domain from right to left before the first single '/'. Here the real owner is 'session-check.info'.",
      hi: "हमेशा पहले '/' से पहले दाएं से बाएं डोमेन पढ़ें। यहाँ असली मालिक 'session-check.info' है।",
    },
  },
  {
    id: "phish-5",
    fromName: "GitHub Notifications",
    fromEmail: "notifications@github.com",
    replyTo: "noreply@github.com",
    subject: {
      en: "[Kavach] Dependabot alert review reminder",
      hi: "[Kavach] Dependabot सुरक्षा समीक्षा अनुस्मारक",
    },
    body: {
      en: "A weekly digest of dependency updates is ready in your repository security tab. Visit GitHub directly to inspect pull requests.",
      hi: "आपके रिपॉजिटरी सुरक्षा टैब में साप्ताहिक अपडेट सारांश उपलब्ध है। पुल रिक्वेस्ट देखने के लिए सीधे GitHub खोलें।",
    },
    linkText: "View Security Tab",
    actualUrl: "https://github.com/settings/security_analysis",
    attachment: null,
    isPhishing: false,
    redFlags: {
      en: [],
      hi: [],
    },
    explanation: {
      en: "Safe message: official '@github.com' sender, HTTPS link pointing directly to 'github.com', and no credential or urgent payment request.",
      hi: "सुरक्षित संदेश: आधिकारिक '@github.com' प्रेषक, सीधे 'github.com' का HTTPS लिंक, और कोई पासवर्ड या भुगतान मांग नहीं।",
    },
  },
];

export const scamBusterScenarios = [
  {
    id: "scam-1",
    channel: "UPI App",
    title: {
      en: "OLX Buyer Sends a QR Code",
      hi: "OLX खरीदार ने QR कोड भेजा",
    },
    prompt: {
      en: "You are selling a used study table for Rs. 3,000. The buyer says: 'I am sending Rs. 3,000 now—just scan this QR code and enter your UPI PIN to receive the money in your bank.'",
      hi: "आप ₹3,000 में एक पुरानी स्टडी टेबल बेच रहे हैं। खरीदार कहता है: 'मैं अभी ₹3,000 भेज रहा हूँ—बैंक में पैसे पाने के लिए बस यह QR कोड स्कैन करके अपना UPI PIN डालें।'",
    },
    options: {
      en: [
        "Scan the QR code and enter my UPI PIN so the transfer completes",
        "Refuse—receiving money NEVER requires scanning a QR code or entering a UPI PIN",
        "Test it first with Rs. 10 to see if money comes in",
      ],
      hi: [
        "ट्रांसफर पूरा करने के लिए QR कोड स्कैन करके UPI PIN डालें",
        "मना करें—पैसे प्राप्त करने के लिए कभी भी QR स्कैन या UPI PIN डालने की जरूरत नहीं होती",
        "पैसे आते हैं या नहीं यह देखने के लिए पहले ₹10 से जांच करें",
      ],
    },
    correctIndex: 1,
    feedback: {
      en: "Entering your UPI PIN ALWAYS authorizes money leaving your account—never money arriving. Decline and block the scammer.",
      hi: "UPI PIN डालने से हमेशा आपके खाते से पैसे कटते हैं, आते नहीं। धोखेबाज को तुरंत मना करें और ब्लॉक करें।",
    },
  },
  {
    id: "scam-2",
    channel: "Phone Call",
    title: {
      en: "Fake Bank KYC Suspension Call",
      hi: "नकली बैंक KYC बंद होने की कॉल",
    },
    prompt: {
      en: "A caller claiming to be from SBI KYC department says your net banking will close tonight unless you install 'QuickSupport' and read the 6-digit SMS OTP so they can verify your PAN.",
      hi: "SBI KYC विभाग से होने का दावा करने वाला कॉलर कहता है कि आज रात नेट बैंकिंग बंद हो जाएगी, जब तक आप 'QuickSupport' ऐप इंस्टॉल करके 6-अंकीय OTP न बताएं।",
    },
    options: {
      en: [
        "Install QuickSupport and share the OTP because they know my name",
        "Read only the first 3 digits of the OTP",
        "Hang up immediately, never install remote-access apps, and check status in the official bank app",
      ],
      hi: [
        "QuickSupport इंस्टॉल करें और OTP बता दें क्योंकि उन्हें मेरा नाम पता है",
        "OTP के केवल पहले 3 अंक बताएं",
        "तुरंत कॉल काटें, कोई रिमोट-एक्सेस ऐप इंस्टॉल न करें और आधिकारिक बैंक ऐप में जांचें",
      ],
    },
    correctIndex: 2,
    feedback: {
      en: "Remote-access apps (AnyDesk, TeamViewer, QuickSupport) let scammers watch your screen and drain accounts. Banks never ask for OTPs over calls.",
      hi: "रिमोट-एक्सेस ऐप (AnyDesk, TeamViewer, QuickSupport) से स्कैमर आपकी स्क्रीन देख सकते हैं। बैंक फोन पर कभी OTP नहीं मांगते।",
    },
  },
  {
    id: "scam-3",
    channel: "WhatsApp / UPI",
    title: {
      en: "Fake Payment Screenshot Trick",
      hi: "नकली पेमेंट स्क्रीनशॉट चाल",
    },
    prompt: {
      en: "A customer at your shop shows a WhatsApp screenshot saying 'Rs. 2,500 Paid Successfully', but your UPI app and bank SMS show no credit. They are rushing to leave.",
      hi: "आपकी दुकान पर एक ग्राहक '₹2,500 भुगतान सफल' का WhatsApp स्क्रीनशॉट दिखाता है, लेकिन आपके UPI ऐप या बैंक SMS में पैसे नहीं आए। वह जल्दी जाने की बात कर रहा है।",
    },
    options: {
      en: [
        "Trust the screenshot since the customer looks in a hurry",
        "Verify directly inside your own UPI app transaction history and bank statement before handing over goods",
        "Send them Rs. 1 to refresh the payment server",
      ],
      hi: [
        "ग्राहक जल्दी में है इसलिए स्क्रीनशॉट पर भरोसा कर लें",
        "सामान देने से पहले सीधे अपने UPI ऐप के लेनदेन इतिहास और बैंक बैलेंस में पुष्टि करें",
        "पेमेंट सर्वर रिफ्रेश करने के लिए उन्हें ₹1 भेजें",
      ],
    },
    correctIndex: 1,
    feedback: {
      en: "Fake UPI payment apps and edited screenshots are widely used in retail scams. Always confirm credit in your own app or soundbox.",
      hi: "नकली UPI ऐप और संपादित स्क्रीनशॉट आम हैं। हमेशा अपने खुद के ऐप या साउंडबॉक्स में पैसा आने की पुष्टि करें।",
    },
  },
  {
    id: "scam-4",
    channel: "SMS Alert",
    title: {
      en: "Unrequested OTP Notification",
      hi: "बिना अनुरोध किया गया OTP संदेश",
    },
    prompt: {
      en: "You receive an SMS OTP for a Rs. 18,000 online purchase you did not make, followed 30 seconds later by a call from someone claiming to cancel it if you tell them the OTP.",
      hi: "आपको ₹18,000 की ऐसी ऑनलाइन खरीदारी का OTP आता है जो आपने नहीं की, और 30 सेकंड बाद एक कॉल आती है कि इसे रद्द करने के लिए OTP बता दें।",
    },
    options: {
      en: [
        "Never share the OTP, hang up, check your card/account in the official app, and report to your bank & 1930",
        "Give them the OTP quickly so the Rs. 18,000 transaction is cancelled",
        "Reply 'CANCEL' to the SMS sender",
      ],
      hi: [
        "OTP कभी न बताएं, कॉल काटें, आधिकारिक ऐप में खाता जांचें और बैंक व 1930 पर रिपोर्ट करें",
        "₹18,000 का लेनदेन रद्द कराने के लिए जल्दी से OTP बता दें",
        "SMS भेजने वाले को 'CANCEL' लिखकर जवाब दें",
      ],
    },
    correctIndex: 0,
    feedback: {
      en: "The fraudster already has your card number and needs the OTP to complete the theft. Sharing it approves the charge instead of cancelling it.",
      hi: "धोखेबाज के पास पहले से कार्ड नंबर है और चोरी पूरी करने के लिए उसे सिर्फ OTP चाहिए। इसे बताने से लेनदेन रद्द नहीं, बल्कि पूरा हो जाएगा।",
    },
  },
  {
    id: "scam-5",
    channel: "Job Offer",
    title: {
      en: "Work-From-Home Registration Fee",
      hi: "वर्क-फ्रॉम-होम रजिस्ट्रेशन फीस",
    },
    prompt: {
      en: "A recruiter on Telegram offers Rs. 45,000/month for simple data-entry work and asks for a Rs. 1,500 refundable 'laptop security deposit' via UPI before sending the offer letter.",
      hi: "Telegram पर एक रिक्रूटर आसान डेटा-एंट्री काम के लिए ₹45,000/माह की नौकरी देता है और ऑफर लेटर भेजने से पहले UPI से ₹1,500 'लैपटॉप सुरक्षा जमा' मांगता है।",
    },
    options: {
      en: [
        "Pay Rs. 1,500 since it is refundable",
        "Decline—genuine employers do not demand upfront registration or deposit fees via UPI/Telegram",
        "Send my Aadhaar and bank passbook photo instead of money",
      ],
      hi: [
        "रिफंडेबल होने के कारण ₹1,500 जमा कर दें",
        "मना करें—असली कंपनियां Telegram या UPI पर नौकरी से पहले रजिस्ट्रेशन या जमा राशि नहीं मांगतीं",
        "पैसे के बजाय आधार और बैंक पासबुक की फोटो भेज दें",
      ],
    },
    correctIndex: 1,
    feedback: {
      en: "Upfront fees for interviews, training, or equipment are a classic job-scam indicator, and sharing ID documents risks identity theft.",
      hi: "इंटरव्यू, ट्रेनिंग या लैपटॉप के नाम पर अग्रिम शुल्क मांगना नौकरी धोखाधड़ी का पक्का संकेत है।",
    },
  },
];

export const mfaQuestions = [
  {
    id: "mfa-1",
    question: {
      en: "Which multi-factor authentication method is MOST resistant to phishing and SIM-swap attacks?",
      hi: "फ़िशिंग और SIM-स्वैप हमलों से सबसे अधिक सुरक्षित MFA तरीका कौन सा है?",
    },
    options: {
      en: [
        "SMS text message OTP",
        "FIDO2 Passkey / Hardware Security Key",
        "Security question (mother's maiden name)",
        "4-digit email PIN",
      ],
      hi: [
        "SMS टेक्स्ट संदेश OTP",
        "FIDO2 पासकी / हार्डवेयर सुरक्षा कुंजी",
        "सुरक्षा प्रश्न (माँ का नाम आदि)",
        "4-अंकीय ईमेल PIN",
      ],
    },
    correctIndex: 1,
    explanation: {
      en: "Passkeys and hardware keys bind cryptographically to the genuine website origin, blocking lookalike phishing domains and SIM swaps.",
      hi: "पासकी और हार्डवेयर कुंजी क्रिप्टोग्राफ़िक रूप से असली वेबसाइट डोमेन से जुड़ी होती हैं, जिससे फ़िशिंग और SIM-स्वैप रुक जाते हैं।",
    },
  },
  {
    id: "mfa-2",
    question: {
      en: "You receive an unexpected 'Approve Sign-in?' push notification on your phone while you are NOT logging in. What should you do?",
      hi: "जब आप लॉगिन नहीं कर रहे हैं, तब आपके फोन पर अचानक 'Approve Sign-in?' नोटिफिकेशन आता है। आपको क्या करना चाहिए?",
    },
    options: {
      en: [
        "Tap 'Approve' to make the notifications stop",
        "Deny the request, immediately change your password, and revoke active sessions",
        "Ignore it completely and keep the same password",
      ],
      hi: [
        "नोटिफिकेशन बंद करने के लिए 'Approve' दबा दें",
        "अनुरोध को अस्वीकार (Deny) करें, तुरंत पासवर्ड बदलें और सक्रिय सत्र समाप्त करें",
        "इसे पूरी तरह अनदेखा करें और वही पासवर्ड रखें",
      ],
    },
    correctIndex: 1,
    explanation: {
      en: "This is an MFA fatigue attack: an attacker already has your password and hopes you tap Approve by mistake.",
      hi: "यह MFA फ़टीग अटैक है: हमलावर के पास आपका पासवर्ड पहले से है और वह आपके गलती से Approve दबाने का इंतजार कर रहा है।",
    },
  },
  {
    id: "mfa-3",
    question: {
      en: "Where should you store your account 2FA backup/recovery codes?",
      hi: "अपने खाते के 2FA बैकअप/रिकवरी कोड कहाँ सुरक्षित रखने चाहिए?",
    },
    options: {
      en: [
        "In a secure password manager or locked offline safe",
        "In a public draft email or pinned WhatsApp chat",
        "As a screenshot posted in cloud photo albums shared with family",
      ],
      hi: [
        "सुरक्षित पासवर्ड मैनेजर या लॉक किए गए ऑफलाइन स्थान में",
        "ड्राफ्ट ईमेल या पिन की गई WhatsApp चैट में",
        "परिवार के साथ साझा फोटो एल्बम में स्क्रीनशॉट के रूप में",
      ],
    },
    correctIndex: 0,
    explanation: {
      en: "Anyone who obtains recovery codes can bypass 2FA, so protect them like your master password.",
      hi: "रिकवरी कोड मिलने पर कोई भी 2FA पार कर सकता है, इसलिए इन्हें मास्टर पासवर्ड की तरह सुरक्षित रखें।",
    },
  },
];

export const urlQrScenarios = [
  {
    id: "url-1",
    kind: "url",
    context: {
      en: "SMS Link: 'Update SBI KYC immediately'",
      hi: "SMS लिंक: 'तुरंत SBI KYC अपडेट करें'",
    },
    protocol: "https://",
    subdomain: "onlinesbi.sbi.co.in.",
    rootDomain: "kyc-portal-verify.xyz",
    path: "/auth/pan-update",
    isTrap: true,
    clue: {
      en: "Subdomain Spoofing: 'onlinesbi.sbi.co.in' is just a fake prefix—the real owner before '/' is 'kyc-portal-verify.xyz'!",
      hi: "सबडोमेन धोखा: 'onlinesbi.sbi.co.in' केवल एक नकली उपसर्ग है—'/' से पहले असली डोमेन 'kyc-portal-verify.xyz' है!",
    },
  },
  {
    id: "url-2",
    kind: "url",
    context: {
      en: "Browser Bookmark: 'Check Aadhaar Appointment'",
      hi: "ब्राउज़र बुकमार्क: 'आधार अपॉइंटमेंट जांचें'",
    },
    protocol: "https://",
    subdomain: "appointments.",
    rootDomain: "uidai.gov.in",
    path: "/bookappointment.aspx",
    isTrap: false,
    clue: {
      en: "Verified Official Domain: HTTPS + official Indian government root domain 'uidai.gov.in'.",
      hi: "सत्यापित आधिकारिक डोमेन: HTTPS और भारत सरकार का आधिकारिक '.gov.in' रूट डोमेन 'uidai.gov.in'।",
    },
  },
  {
    id: "url-3",
    kind: "qr",
    context: {
      en: "Parking Meter Payment Sticker",
      hi: "पार्किंग मीटर भुगतान QR स्टिकर",
    },
    qrMerchantName: "QUICK-CASH-991@ybl (Pasted sticker over original QR)",
    qrNote: {
      en: "A shiny new QR sticker is pasted unevenly over the faded metal sign, asking Rs. 500 'deposit'.",
      hi: "पुराने धातु बोर्ड के ऊपर एक नया चमकदार QR स्टिकर चिपका है और ₹500 'डिपॉजिट' मांग रहा है।",
    },
    isTrap: true,
    clue: {
      en: "Tampered Quishing Sticker: Scammers paste their own UPI QR sticker over public parking, EV charger, and café menus.",
      hi: "बदला हुआ QR स्टिकर (Quishing): ठग पब्लिक पार्किंग और दुकान के असली QR के ऊपर अपना स्टिकर चिपका देते हैं।",
    },
  },
  {
    id: "url-4",
    kind: "url",
    context: {
      en: "Email Button: 'Verify PayPal Billing'",
      hi: "ईमेल बटन: 'PayPal बिलिंग सत्यापित करें'",
    },
    protocol: "http://",
    subdomain: "secure.",
    rootDomain: "xn--pypal-4ve.com",
    path: "/billing/card",
    isTrap: true,
    clue: {
      en: "Punycode Homograph + HTTP: 'xn--' reveals hidden lookalike Unicode characters pretending to be PayPal over unencrypted HTTP.",
      hi: "Punycode होमोग्राफ़ + HTTP: 'xn--' छिपे हुए नकली अक्षरों को दर्शाता है जो असुरक्षित HTTP पर PayPal की नकल कर रहे हैं।",
    },
  },
  {
    id: "url-5",
    kind: "url",
    context: {
      en: "Direct Address: 'Check Cybercrime Portal'",
      hi: "सीधा पता: 'साइबर अपराध पोर्टल'",
    },
    protocol: "https://",
    subdomain: "",
    rootDomain: "cybercrime.gov.in",
    path: "/",
    isTrap: false,
    clue: {
      en: "Legitimate Portal: Official Government of India cybercrime reporting portal over HTTPS.",
      hi: "असली पोर्टल: भारत सरकार का आधिकारिक साइबर अपराध रिपोर्टिंग पोर्टल (HTTPS)।",
    },
  },
];

export const threatBlitzCards = [
  {
    id: "blitz-1",
    source: "SMS",
    text: {
      en: "Your electricity will be cut tonight at 9 PM. Call +91-88XXX and pay via APK link.",
      hi: "आज रात 9 बजे आपकी बिजली काट दी जाएगी। +91-88XXX पर कॉल करें और APK लिंक से भुगतान करें।",
    },
    isThreat: true,
    reason: {
      en: "Classic electricity-disconnection panic + malicious APK lure.",
      hi: "बिजली कटने की झूठी धमकी और खतरनाक APK फ़ाइल का जाल।",
    },
  },
  {
    id: "blitz-2",
    source: "Wi-Fi",
    text: {
      en: "Pop-up on 'Free_Airport_5G': Please sign in with your Gmail password to unlock free internet.",
      hi: "'Free_Airport_5G' पर पॉप-अप: मुफ्त इंटरनेट के लिए अपने Gmail पासवर्ड से लॉगिन करें।",
    },
    isThreat: true,
    reason: {
      en: "Evil Twin Wi-Fi credential harvester—never enter Google/bank passwords into Wi-Fi portals.",
      hi: "ईविल ट्विन Wi-Fi पासवर्ड चोरी—Wi-Fi पोर्टल पर कभी Gmail पासवर्ड न डालें।",
    },
  },
  {
    id: "blitz-3",
    source: "Authenticator App",
    text: {
      en: "You clicked 'Sign in' on your own laptop and entered your 6-digit TOTP code from Google Authenticator.",
      hi: "आपने अपने लैपटॉप पर स्वयं 'Sign in' किया और Google Authenticator का 6-अंकीय कोड डाला।",
    },
    isThreat: false,
    reason: {
      en: "Safe: self-initiated login using an authenticator app on the real website.",
      hi: "सुरक्षित: स्वयं द्वारा शुरू किया गया लॉगिन और ऑथेंटिकेटर ऐप का उपयोग।",
    },
  },
  {
    id: "blitz-4",
    source: "USB Drive",
    text: {
      en: "You found an unlabeled USB stick labeled 'Salary_Bonus_2026' in the office parking lot.",
      hi: "ऑफिस पार्किंग में 'Salary_Bonus_2026' लिखी हुई एक लावारिस USB ड्राइव मिली।",
    },
    isThreat: true,
    reason: {
      en: "USB Baiting / BadUSB trap—hand it to IT security, never plug it in.",
      hi: "USB बेटिंग / BadUSB जाल—इसे कभी कंप्यूटर में न लगाएं, IT सुरक्षा को दें।",
    },
  },
  {
    id: "blitz-5",
    source: "MFA Push",
    text: {
      en: "At 2:15 AM while sleeping, your phone buzzes 6 times with 'Approve Login Request?'.",
      hi: "रात 2:15 बजे सोते समय फोन पर 6 बार 'Approve Login Request?' पॉप-अप आता है।",
    },
    isThreat: true,
    reason: {
      en: "MFA Fatigue attack—someone already has your password. Deny and reset immediately!",
      hi: "MFA फ़टीग अटैक—किसी को आपका पासवर्ड मिल गया है। तुरंत Deny करें और पासवर्ड बदलें!",
    },
  },
  {
    id: "blitz-6",
    source: "Official Bank App",
    text: {
      en: "Inside your installed bank app, you check your own statement showing a Rs. 500 UPI debit you just made.",
      hi: "अपने आधिकारिक बैंक ऐप के अंदर आप अभी किए गए ₹500 UPI भुगतान का विवरण देखते हैं।",
    },
    isThreat: false,
    reason: {
      en: "Safe: verifying your own transactions inside the official bank app.",
      hi: "सुरक्षित: आधिकारिक बैंक ऐप में अपने स्वयं के लेनदेन की जांच।",
    },
  },
  {
    id: "blitz-7",
    source: "WhatsApp",
    text: {
      en: "Friend's hacked account messages: 'Bro urgent hospital need Rs. 8,000 on this new number right now!'",
      hi: "दोस्त के हैक खाते से मैसेज: 'भाई अस्पताल में बहुत जरूरी है, अभी इस नए नंबर पर ₹8,000 भेजो!'",
    },
    isThreat: true,
    reason: {
      en: "Account takeover impersonation—always call your friend's real number before sending money.",
      hi: "अकाउंट हैक धोखा—पैसे भेजने से पहले हमेशा दोस्त के असली नंबर पर कॉल करके आवाज से पुष्टि करें।",
    },
  },
  {
    id: "blitz-8",
    source: "OS Update",
    text: {
      en: "Official Windows Settings / Phone System Update prompts to install tonight's monthly security patch.",
      hi: "आधिकारिक Windows सेटिंग्स / फोन सिस्टम अपडेट मासिक सुरक्षा पैच इंस्टॉल करने को कहता है।",
    },
    isThreat: false,
    reason: {
      en: "Safe: keeping OS security patches updated closes known attacker exploits.",
      hi: "सुरक्षित: आधिकारिक सिस्टम अपडेट इंस्टॉल करने से ज्ञात सुरक्षा खामियां ठीक होती हैं।",
    },
  },
];

export const CHALLENGE_SIMULATORS_LIST = [
  { id: "phishing-inbox", en: "Phishing Inbox Lab", hi: "फ़िशिंग इनबॉक्स लैब" },
  { id: "scam-buster", en: "UPI & OTP Scam Lab", hi: "UPI व OTP स्कैम लैब" },
  { id: "url-detective", en: "URL & QR X-Ray Lab", hi: "URL व QR एक्स-रे लैब" },
  { id: "live-threat-radar", en: "45s Live Threat Blitz", hi: "45-सेकंड लाइव थ्रेट ब्लिट्ज़" },
  { id: "account-shield", en: "Password & MFA Lab", hi: "पासवर्ड व MFA लैब" },
];

