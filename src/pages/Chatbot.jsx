import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bot,
  Sparkles,
  Send,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  MessageSquare,
  Copy,
  Check,
  AlertCircle,
  ShieldAlert,
  Link2,
  PhoneCall,
} from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import { renderSecurityMarkdown } from "../utils/securityMarkdown";
import {
  analyzePhishingClientFallback,
  answerOfflineFallback,
} from "../utils/offlineFallback";

const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
const SESSION_KEY = "kavach_chat_session_id";
const MESSAGES_STORAGE_KEY = "kavach_chat_history_v1";

function getOrCreateSessionId() {
  if (typeof window === "undefined") return "kavach_web_user";
  try {
    let existing = window.sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `kavach_${crypto.randomUUID()}`
          : `kavach_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return "kavach_web_user";
  }
}

function getFormattedTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildGreeting(isHindi) {
  return isHindi
    ? "नमस्ते! मैं आपका कवच 1M-पैरामीटर AI सुरक्षा सहायक हूँ। फ़िशिंग, OTP, UPI स्कैम, पासवर्ड सुरक्षा या आपातकालीन साइबर घटना के बारे में कुछ भी पूछें।"
    : "Hello! I am your Kavach 1M-Parameter AI Security Assistant. Ask me about phishing emails, UPI fraud, OTP scams, password safety, or incident response.";
}

const Chatbot = () => {
  const { language } = useLanguage();
  const isHindi = language === "hi";
  const t = translations[language]?.chatbot || translations.en.chatbot;

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab =
    searchParams.get("tab") === "analyzer" ? "analyzer" : "chat";
  const isEmergencyPrompt = searchParams.get("prompt") === "emergency";

  const switchTab = (nextTab) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextTab === "analyzer") {
      nextParams.set("tab", "analyzer");
    } else {
      nextParams.delete("tab");
    }
    setSearchParams(nextParams, { replace: true });
  };

  const [serverOnline, setServerOnline] = useState(false);
  const [checkingServer, setCheckingServer] = useState(true);
  const [sessionId] = useState(() => getOrCreateSessionId());
  const msgCounterRef = useRef(0);

  const nextId = (prefix) => {
    msgCounterRef.current += 1;
    return `${prefix}-${msgCounterRef.current}`;
  };

  const [messages, setMessages] = useState(() => {
    if (typeof window !== "undefined" && window.sessionStorage) {
      try {
        const saved = window.sessionStorage.getItem(MESSAGES_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }
    return [
      {
        id: "init",
        sender: "bot",
        text: buildGreeting(isHindi),
        timestamp: getFormattedTime(),
      },
    ];
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  // Analyzer State
  const [analyzerText, setAnalyzerText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzerReport, setAnalyzerReport] = useState(null);
  const [analyzerNotice, setAnalyzerNotice] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.sessionStorage) return;
    try {
      window.sessionStorage.setItem(
        MESSAGES_STORAGE_KEY,
        JSON.stringify(messages.slice(-40))
      );
    } catch {
      // Ignore storage write errors
    }
  }, [messages]);

  const pingBackend = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/status`, {
        signal: AbortSignal.timeout(3000),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const checkStatus = async () => {
    setCheckingServer(true);
    const ok = await pingBackend();
    setServerOnline(ok);
    setCheckingServer(false);
  };

  useEffect(() => {
    let active = true;

    const runCheck = async () => {
      const ok = await pingBackend();
      if (!active) return;
      setServerOnline(ok);
      setCheckingServer(false);
    };

    runCheck();
    const interval = setInterval(runCheck, 20000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (activeTab === "chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, activeTab]);

  const handleSend = async (messageText = null) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const userMessage = {
      id: nextId("user"),
      sender: "user",
      text: textToSend,
      timestamp: getFormattedTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!messageText) setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          language,
          session_id: sessionId,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed response");
      }

      const meta = data.meta || {};
      const quizMeta = meta.quiz || {};
      const isQuizActive =
        typeof quizMeta.active === "boolean"
          ? quizMeta.active
          : data.response.includes("Reply with") ||
            data.response.includes("विकल्प के लिए");

      setMessages((prev) => [
        ...prev,
        {
          id: nextId("bot"),
          sender: "bot",
          text: data.response,
          isQuiz: isQuizActive,
          quizOptions: quizMeta.options || ["A", "B", "C", "D"],
          isEmergency: Boolean(meta.is_emergency),
          intent: meta.intent || null,
          confidence:
            typeof meta.confidence === "number" ? meta.confidence : null,
          timestamp: getFormattedTime(),
        },
      ]);
      setServerOnline(true);
    } catch {
      const fallbackText = answerOfflineFallback(textToSend, language);
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("offline"),
          sender: "bot",
          isError: true,
          text: fallbackText,
          timestamp: getFormattedTime(),
        },
      ]);
      setServerOnline(false);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const resetChat = async () => {
    setMessages([
      {
        id: nextId("reset"),
        sender: "bot",
        text: buildGreeting(isHindi),
        timestamp: getFormattedTime(),
      },
    ]);
    try {
      await fetch(`${API_BASE}/api/session/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      });
    } catch {
      // Safe to ignore if backend is offline
    }
  };

  const handleInspect = async () => {
    if (!analyzerText.trim() || analyzing) return;
    setAnalyzing(true);
    setAnalyzerReport(null);
    setAnalyzerNotice(null);

    try {
      const res = await fetch(`${API_BASE}/api/analyze/phishing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: analyzerText, language }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Analysis failed");
      }
      setAnalyzerReport(data.report);
      setServerOnline(true);
    } catch {
      setServerOnline(false);
      setAnalyzerReport(analyzePhishingClientFallback(analyzerText, language));
      setAnalyzerNotice(
        isHindi
          ? "स्थानीय Python AI सर्वर ऑफ़लाइन है — ब्राउज़र-आधारित ऑफ़लाइन ह्यूरिस्टिक विश्लेषण दिखाया जा रहा है।"
          : "Local Python AI server is offline — showing instant in-browser heuristic inspection."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-73px)] overflow-hidden bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute right-1/4 top-1/3 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
      </div>

      <div className="mx-auto flex h-[calc(100vh-73px)] max-w-6xl flex-col p-4 sm:p-6">
        {/* HEADER / CONTROL BAR */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-500 dark:text-cyan-400">
              <Bot size={26} strokeWidth={1.7} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-black sm:text-lg">
                  Kav<span className="text-cyan-500">aCh</span>{" "}
                  <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                    AI Assistant
                  </span>
                </h1>
                <span className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-500 dark:text-cyan-400">
                  {t.onlineBadge}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span
                  className={`h-2 w-2 rounded-full ${
                    serverOnline
                      ? "bg-emerald-500 shadow-sm shadow-emerald-500/50"
                      : "animate-pulse bg-amber-500"
                  }`}
                />
                <span>{serverOnline ? t.engineActive : t.engineOffline}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                onClick={() => switchTab("chat")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "chat"
                    ? "bg-white text-cyan-600 shadow-sm dark:bg-slate-800 dark:text-cyan-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <MessageSquare size={14} />
                <span>{t.chatTab}</span>
              </button>

              <button
                onClick={() => switchTab("analyzer")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "analyzer"
                    ? "bg-white text-cyan-600 shadow-sm dark:bg-slate-800 dark:text-cyan-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <FileSearch size={14} />
                <span>{t.analyzerTab}</span>
              </button>
            </div>

            {activeTab === "chat" && (
              <button
                onClick={resetChat}
                title={t.newChat}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400"
              >
                <RotateCcw size={14} />
                <span className="hidden sm:inline">{t.newChat}</span>
              </button>
            )}
          </div>
        </div>

        {/* OFFLINE HELPER BANNER */}
        {!serverOnline && !checkingServer && (
          <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0 text-amber-500" />
              <span>
                {isHindi
                  ? "स्थानीय AI इंजन डिस्कनेक्ट है (ऑफ़लाइन फ़ॉलबैक सक्रिय)। पूर्ण AI के लिए CyberBot-main में 'python app.py' चलाएं।"
                  : "Local AI engine disconnected (browser fallback active). Run 'python app.py' in CyberBot-main for full neural inference."}
              </span>
            </div>
            <button
              onClick={checkStatus}
              className="ml-3 shrink-0 rounded-lg border border-amber-500/30 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-500/30 dark:text-amber-200"
            >
              {isHindi ? "पुनः प्रयास करें" : "Retry"}
            </button>
          </div>
        )}

        {/* EMERGENCY ACTION BANNER WHEN DEEP-LINKED */}
        {isEmergencyPrompt && activeTab === "chat" && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
            <div className="flex items-start gap-2.5">
              <PhoneCall size={17} className="mt-0.5 shrink-0 text-rose-500" />
              <div>
                <p className="font-bold">
                  {isHindi
                    ? "आपातकालीन कदम: Wi-Fi बंद करें, सुरक्षित डिवाइस से पासवर्ड बदलें, बैंक को कॉल करें और 1930 (cybercrime.gov.in) पर रिपोर्ट करें।"
                    : "Immediate steps: Disconnect Wi-Fi, reset passwords from a trusted device, call your bank, and report at 1930 / cybercrime.gov.in."}
                </p>
              </div>
            </div>
            <button
              onClick={() =>
                handleSend(
                  isHindi
                    ? "मैंने संदिग्ध लिंक खोला और पासवर्ड डाल दिया अब क्या करूँ?"
                    : "I clicked a suspicious link and typed my password what do I do?"
                )
              }
              className="shrink-0 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-600"
            >
              {isHindi ? "विस्तृत कदम पाएं" : "Get Full Steps"}
            </button>
          </div>
        )}

        {/* MODE 1: INTERACTIVE CONVERSATIONAL AI CHAT */}
        {activeTab === "chat" && (
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/70 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-3 ${
                    m.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {m.sender === "bot" && (
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                        m.isEmergency
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-500"
                          : "border-cyan-500/30 bg-cyan-500/10 text-cyan-500 dark:text-cyan-400"
                      }`}
                    >
                      {m.isEmergency ? (
                        <ShieldAlert size={17} />
                      ) : (
                        <Bot size={17} />
                      )}
                    </div>
                  )}

                  <div
                    className={`group relative max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[78%] ${
                      m.sender === "user"
                        ? "rounded-br-none bg-gradient-to-r from-cyan-500 to-blue-600 text-white"
                        : m.isEmergency
                        ? "rounded-bl-none border border-rose-500/40 bg-rose-500/5"
                        : m.isError
                        ? "rounded-bl-none border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                        : "rounded-bl-none border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/90"
                    }`}
                  >
                    {m.sender === "bot" ? (
                      renderSecurityMarkdown(m.text)
                    ) : (
                      <div className="whitespace-pre-wrap">{m.text}</div>
                    )}

                    {/* Interactive Quiz Response Buttons */}
                    {m.isQuiz && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/60 pt-2 dark:border-slate-800/60">
                        {(m.quizOptions || ["A", "B", "C", "D"]).map((letter) => (
                          <button
                            key={letter}
                            onClick={() => handleSend(letter)}
                            disabled={loading}
                            className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-600 transition hover:bg-cyan-500 hover:text-white disabled:opacity-50 dark:text-cyan-400 dark:hover:bg-cyan-500 dark:hover:text-white"
                          >
                            {isHindi ? `विकल्प ${letter}` : `Option ${letter}`}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span>{m.timestamp}</span>
                        {m.intent && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            {m.intent}
                            {m.confidence !== null
                              ? ` • ${Math.round(m.confidence * 100)}%`
                              : ""}
                          </span>
                        )}
                      </div>

                      {m.sender === "bot" && (
                        <button
                          onClick={() => handleCopy(m.id, m.text)}
                          className="flex items-center gap-1 opacity-0 transition hover:text-cyan-500 group-hover:opacity-100"
                          title={t.copy}
                        >
                          {copiedId === m.id ? (
                            <>
                              <Check size={11} className="text-emerald-500" />
                              <span className="text-emerald-500">
                                {t.copied}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy size={11} />
                              <span>{t.copy}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-3 py-2 text-xs text-slate-400">
                  <div className="flex h-8 w-8 animate-pulse items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
                    <Sparkles size={16} />
                  </div>
                  <span className="animate-pulse">
                    {isHindi
                      ? "कवच न्यूरल मॉडल (1.34M Params) विश्लेषण कर रहा है..."
                      : "Kavach 1M-Parameter Neural Engine evaluating query..."}
                  </span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* QUICK SUGGESTION CHIPS */}
            <div className="border-t border-slate-200/70 bg-white/40 px-4 py-2.5 backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/40">
              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:inline">
                  {isHindi ? "सुझाव:" : "Suggested:"}
                </span>
                {t.quickPrompts.map((qp, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(qp.text)}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 shadow-2xs transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-400"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* INPUT BAR */}
            <div className="border-t border-slate-200 bg-white/70 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.inputPlaceholder}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-2xs focus:border-cyan-400 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 text-white shadow-md shadow-cyan-500/20 transition hover:opacity-90 disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODE 2: DEDICATED PHISHING & SCAM INSPECTOR */}
        {activeTab === "analyzer" && (
          <div className="flex flex-1 flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white/70 p-4 shadow-sm backdrop-blur sm:p-6 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="mb-4">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <FileSearch className="text-cyan-500" size={22} />
                <span>{t.analyzerTab}</span>
              </h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                {isHindi
                  ? "किसी भी ईमेल का विषय, बॉडी या एसएमएस टेक्स्ट यहाँ पेस्ट करें। AI खतरे के संकेतों (तात्कालिकता, जाली डोमेन, संदिग्ध लिंक) का विश्लेषण करेगा।"
                  : "Paste any suspicious email header, message body, or SMS snippet below. The inspector checks urgency tactics, domain lookalikes, URLs, and credential harvesting lures."}
              </p>
            </div>

            <div className="space-y-3">
              <textarea
                rows={5}
                value={analyzerText}
                onChange={(e) => setAnalyzerText(e.target.value)}
                placeholder={t.inspectorPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed shadow-2xs focus:border-cyan-400 focus:outline-none dark:border-slate-800 dark:bg-slate-950"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {isHindi ? "नमूने:" : "Try sample:"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAnalyzerText(
                        "From: billing@paypa1-security.xyz\nSubject: URGENT: Your account has been suspended within 24 hours!\nPlease download identity-verification.zip or open http://paypa1-security.xyz/verify immediately."
                      )
                    }
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400"
                  >
                    {isHindi ? "फ़िशिंग ईमेल" : "Phishing Email"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAnalyzerText(
                        "Dear customer, your KYC is expired. Download QuickSupport or enter OTP at https://bit.ly/3xBankKYC immediately or account will be blocked."
                      )
                    }
                    className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 transition hover:bg-amber-500/20 dark:text-amber-400"
                  >
                    {isHindi ? "नकली KYC SMS" : "Fake KYC SMS"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAnalyzerText(
                        "Security alert from GitHub: Dependabot weekly digest is ready in your repository security tab. No password or payment action required."
                      )
                    }
                    className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
                  >
                    {isHindi ? "सुरक्षित अलर्ट" : "Safe Alert"}
                  </button>
                </div>

                <button
                  onClick={handleInspect}
                  disabled={analyzing || !analyzerText.trim()}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:opacity-90 disabled:opacity-50"
                >
                  <Sparkles size={16} />
                  <span>
                    {analyzing
                      ? isHindi
                        ? "विश्लेषण जारी..."
                        : "Analyzing..."
                      : t.analyzeBtn}
                  </span>
                </button>
              </div>
            </div>

            {analyzerNotice && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
                {analyzerNotice}
              </div>
            )}

            {analyzerReport && (
              <div className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800/80">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {t.riskScore}
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {analyzerReport.score}/100
                      </span>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-xs font-bold uppercase ${
                          analyzerReport.score >= 70
                            ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                            : analyzerReport.score >= 40
                            ? "border-amber-500/20 bg-amber-500/10 text-amber-500"
                            : "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                        }`}
                      >
                        {analyzerReport.risk_level}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400">
                      {isHindi ? "पहचाने गए संकेत" : "Flags Triggered"}
                    </span>
                    <p className="text-lg font-bold">
                      {analyzerReport.flag_count}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                    {t.detectedRedFlags}
                  </h4>
                  {analyzerReport.red_flags.length > 0 ? (
                    <ul className="space-y-2">
                      {analyzerReport.red_flags.map((flag, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 text-xs text-rose-700 sm:text-sm dark:text-rose-300"
                        >
                          <AlertTriangle
                            size={16}
                            className="mt-0.5 shrink-0 text-rose-500"
                          />
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-700 sm:text-sm dark:text-emerald-300">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <span>{t.noFlags}</span>
                    </div>
                  )}
                </div>

                {analyzerReport.extracted_urls &&
                  analyzerReport.extracted_urls.length > 0 && (
                    <div>
                      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                        <Link2 size={13} />
                        {isHindi ? "निकाले गए URL" : "Extracted URLs"}
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analyzerReport.extracted_urls.map((url, idx) => (
                          <code
                            key={idx}
                            className="break-all rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                          >
                            {url}
                          </code>
                        ))}
                      </div>
                    </div>
                  )}

                <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4 text-xs sm:text-sm">
                  <h5 className="mb-1 font-bold text-cyan-600 dark:text-cyan-400">
                    {t.verdict}
                  </h5>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                    {analyzerReport.verdict}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Chatbot;
