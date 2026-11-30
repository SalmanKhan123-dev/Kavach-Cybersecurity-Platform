import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import assessmentCategories from "../data/questions";
import { categoryDescriptions } from "../data/homeContent";
import { useLanguage } from "../hooks/useLanguage";
import translations from "../data/translations";
import {
  PROGRESS_EVENT,
  readProgress,
  recordAssessmentResult,
} from "../utils/progressStorage";

const shuffleItems = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const buildMixedCategory = (difficultyFilter) => {
  const pool = assessmentCategories.flatMap((cat) =>
    cat.questions
      .filter((q) => difficultyFilter === "All" || q.difficulty === difficultyFilter)
      .map((q) => ({ ...q, categoryName: cat.name }))
  );
  return {
    id: "full-mixed",
    name: {
      en: "Mixed Cybersecurity Assessment",
      hi: "मिश्रित साइबर सुरक्षा मूल्यांकन",
    },
    questions: shuffleItems(pool).slice(0, Math.min(20, pool.length)),
  };
};

const Assessment = () => {
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const t = translations[language].assessment;

  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const mode = searchParams.get("mode");
    if (mode === "full") {
      return buildMixedCategory("All");
    }
    const catParam = searchParams.get("category");
    if (catParam) {
      return assessmentCategories.find((c) => c.id === catParam) || null;
    }
    return null;
  });

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answersHistory, setAnswersHistory] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [savedAssessments, setSavedAssessments] = useState(
    () => readProgress().assessments
  );

  useEffect(() => {
    const sync = () => setSavedAssessments(readProgress().assessments);
    window.addEventListener("storage", sync);
    window.addEventListener(PROGRESS_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(PROGRESS_EVENT, sync);
    };
  }, []);

  const questions = useMemo(() => {
    if (!selectedCategory) return [];
    if (selectedCategory.id === "full-mixed") {
      return selectedCategory.questions;
    }
    if (difficultyFilter === "All") {
      return selectedCategory.questions;
    }
    const filtered = selectedCategory.questions.filter(
      (q) => q.difficulty === difficultyFilter
    );
    return filtered.length > 0 ? filtered : selectedCategory.questions;
  }, [selectedCategory, difficultyFilter]);

  const question = questions[currentQuestion];
  const questionText = question?.question[language];
  const options = question?.options[language];
  const explanation = question?.explanation[language];

  const startCategory = useCallback(
    (categoryObj, isMixed = false) => {
      const target = isMixed ? buildMixedCategory(difficultyFilter) : categoryObj;
      setSelectedCategory(target);
      setCurrentQuestion(0);
      setSelectedAnswer(null);
      setSubmitted(false);
      setScore(0);
      setFinished(false);
      setAnswersHistory([]);
      setShowReview(false);
      if (isMixed) {
        setSearchParams({ mode: "full" }, { replace: true });
      } else if (categoryObj) {
        setSearchParams({ category: categoryObj.id }, { replace: true });
      }
    },
    [difficultyFilter, setSearchParams]
  );

  const backToCategories = useCallback(() => {
    setSelectedCategory(null);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setSubmitted(false);
    setScore(0);
    setFinished(false);
    setAnswersHistory([]);
    setShowReview(false);
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const handleSubmit = useCallback(() => {
    if (selectedAnswer === null || !question || submitted) return;

    const isCorrect = selectedAnswer === question.answer;
    const nextScore = isCorrect ? score + 1 : score;

    setSubmitted(true);
    setScore(nextScore);
    setAnswersHistory((prev) => [
      ...prev,
      {
        question,
        chosenIndex: selectedAnswer,
        isCorrect,
      },
    ]);

    if (currentQuestion === questions.length - 1 && selectedCategory) {
      const nextProgress = recordAssessmentResult(
        selectedCategory.id,
        nextScore,
        questions.length
      );
      setSavedAssessments(nextProgress.assessments);
    }
  }, [
    selectedAnswer,
    question,
    submitted,
    score,
    currentQuestion,
    questions.length,
    selectedCategory,
  ]);

  const handleNext = useCallback(() => {
    if (currentQuestion >= questions.length - 1) {
      setFinished(true);
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
    setSelectedAnswer(null);
    setSubmitted(false);
  }, [currentQuestion, questions.length]);

  useEffect(() => {
    if (!selectedCategory || finished || !question) return;

    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const key = event.key.toUpperCase();
      if (!submitted) {
        const letterIdx = ["A", "B", "C", "D"].indexOf(key);
        const numIdx = ["1", "2", "3", "4"].indexOf(key);
        const idx = letterIdx !== -1 ? letterIdx : numIdx;
        if (idx !== -1 && idx < (options?.length ?? 0)) {
          setSelectedAnswer(idx);
          return;
        }
      }

      if (event.key === "Enter") {
        if (!submitted && selectedAnswer !== null) {
          event.preventDefault();
          handleSubmit();
        } else if (submitted) {
          event.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedCategory,
    finished,
    question,
    submitted,
    options,
    selectedAnswer,
    handleSubmit,
    handleNext,
  ]);

  const percentage = Math.round((score / (questions.length || 1)) * 100);

  const getPerformance = () => {
    if (percentage >= 80) {
      return {
        title: t.excellent,
        message:
          language === "hi"
            ? "आपको सामान्य साइबर खतरों और धोखाधड़ी की अच्छी समझ है।"
            : "You have a strong understanding of common cyber threats and fraud techniques.",
      };
    }

    if (percentage >= 60) {
      return {
        title: t.good,
        message:
          language === "hi"
            ? "आपको कई सामान्य खतरों की जानकारी है, लेकिन कुछ क्षेत्रों में सुधार की आवश्यकता है।"
            : "You understand many common threats, but there are still some areas you should improve.",
      };
    }

    return {
      title: t.improve,
      message:
        language === "hi"
          ? "आपको सामान्य साइबर धोखाधड़ी तकनीकों के बारे में और सीखना चाहिए।"
          : "Your score shows that you should spend more time learning about common cyber fraud techniques.",
    };
  };

  /* ================= CATEGORY SELECTION ================= */

  if (!selectedCategory) {
    const mixedStats = savedAssessments["full-mixed"];

    return (
      <div className="min-h-screen px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">
              {t.badge}
            </p>
            <h1 className="mt-3 text-3xl font-black sm:text-4xl">
              {t.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-slate-500 dark:text-slate-400">
              {t.chooseCategory}
            </p>

            {/* Difficulty Filter */}
            <div className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.difficultyFilter}:
              </span>
              {[
                { id: "All", label: t.allDifficulties },
                { id: "Easy", label: t.easy },
                { id: "Medium", label: t.medium },
                { id: "Hard", label: t.hard },
              ].map((diff) => (
                <button
                  key={diff.id}
                  onClick={() => setDifficultyFilter(diff.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    difficultyFilter === diff.id
                      ? "bg-cyan-500 text-slate-950"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {diff.label}
                </button>
              ))}
            </div>
          </div>

          {/* MIXED ASSESSMENT BANNER */}
          <div className="mb-8 rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-cyan-500/10 via-indigo-500/10 to-violet-500/10 p-6 shadow-md sm:p-7">
            <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  <Sparkles size={13} />
                  {t.mixedBadge}
                </span>
                <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                  {t.mixedTitle}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                  {t.mixedDescription}
                </p>
                {mixedStats && (
                  <p className="mt-2 text-xs font-semibold text-emerald-500">
                    {t.bestScore}: {mixedStats.bestScore}/{mixedStats.total} (
                    {mixedStats.bestPercentage}%) • {t.attempts}:{" "}
                    {mixedStats.attempts}
                  </p>
                )}
              </div>

              <button
                onClick={() => startCategory(null, true)}
                className="kavach-btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition"
              >
                {t.startMixed}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          {/* 11 TOPIC CARDS */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {assessmentCategories.map((category) => {
              const catStats = savedAssessments[category.id];
              const countForDiff =
                difficultyFilter === "All"
                  ? category.questions.length
                  : category.questions.filter(
                      (q) => q.difficulty === difficultyFilter
                    ).length || category.questions.length;

              return (
                <button
                  key={category.id}
                  onClick={() => startCategory(category, false)}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-cyan-400 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                      <ShieldCheck size={23} />
                    </span>

                    {catStats && (
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          catStats.bestPercentage >= 80
                            ? "bg-emerald-500/10 text-emerald-500"
                            : catStats.bestPercentage >= 60
                            ? "bg-cyan-500/10 text-cyan-500"
                            : "bg-amber-500/10 text-amber-500"
                        }`}
                      >
                        {t.bestScore}: {catStats.bestPercentage}%
                      </span>
                    )}
                  </div>

                  <h2 className="mt-5 text-lg font-bold transition group-hover:text-cyan-500">
                    {category.name[language]}
                  </h2>
                  {categoryDescriptions[category.id] && (
                    <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                      {categoryDescriptions[category.id][language]}
                    </p>
                  )}
                  <p className="mt-3 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                    {countForDiff} {t.questions} →
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ================= RESULT SCREEN ================= */

  if (finished) {
    const performance = getPerformance();

    return (
      <div className="min-h-screen px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-cyan-500/10">
              <Trophy size={42} className="text-cyan-400" />
            </div>

            <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">
              {t.complete}
            </p>

            <h1 className="mt-3 text-4xl font-black sm:text-5xl">
              {performance.title}
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-slate-500 dark:text-slate-400">
              {performance.message}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900/60">
            <div className="text-7xl font-black text-cyan-500">
              {score}/{questions.length}
            </div>

            <p className="mt-2 text-lg text-slate-500">
              {percentage}% {t.score}
            </p>

            <div className="mx-auto mt-8 h-3 max-w-md overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-500 transition-all"
                style={{ width: `${percentage}%` }}
              />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800/70">
                <p className="text-2xl font-bold text-green-500">{score}</p>
                <p className="text-sm text-slate-500">{t.correctLabel}</p>
              </div>

              <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800/70">
                <p className="text-2xl font-bold text-red-500">
                  {questions.length - score}
                </p>
                <p className="text-sm text-slate-500">{t.incorrectLabel}</p>
              </div>

              <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800/70">
                <p className="text-2xl font-bold text-cyan-500">
                  {questions.length}
                </p>
                <p className="text-sm text-slate-500">{t.questions}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                onClick={() =>
                  startCategory(
                    selectedCategory,
                    selectedCategory.id === "full-mixed"
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                <RotateCcw size={18} />
                {t.retakeSame}
              </button>

              <button
                onClick={backToCategories}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-semibold transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-700"
              >
                <ArrowLeft size={18} />
                {t.tryAgain}
              </button>
            </div>
          </div>

          {/* QUESTION REVIEW ACCORDION */}
          {answersHistory.length > 0 && (
            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
              <button
                onClick={() => setShowReview((prev) => !prev)}
                className="flex w-full items-center justify-between text-left font-bold"
              >
                <span>
                  {t.reviewTitle} ({answersHistory.length})
                </span>
                {showReview ? (
                  <ChevronUp size={20} />
                ) : (
                  <ChevronDown size={20} />
                )}
              </button>

              {showReview && (
                <div className="mt-5 space-y-4">
                  {answersHistory.map((entry, idx) => (
                    <div
                      key={entry.question.id || idx}
                      className={`rounded-2xl border p-4 text-sm ${
                        entry.isCorrect
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-rose-500/30 bg-rose-500/5"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {entry.isCorrect ? (
                          <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-emerald-500"
                          />
                        ) : (
                          <XCircle
                            size={18}
                            className="mt-0.5 shrink-0 text-rose-500"
                          />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {idx + 1}. {entry.question.question[language]}
                          </p>
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold">
                              {t.yourAnswer}:
                            </span>{" "}
                            {entry.question.options[language][entry.chosenIndex]}
                          </p>
                          {!entry.isCorrect && (
                            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                              <span className="font-semibold">
                                {t.correctAnswer}:
                              </span>{" "}
                              {
                                entry.question.options[language][
                                  entry.question.answer
                                ]
                              }
                            </p>
                          )}
                          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                            {entry.question.explanation[language]}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ================= ACTIVE QUESTION ================= */

  if (!question) {
    return null;
  }

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-4xl">
        {/* HEADER */}
        <div className="mb-8">
          <div className="mb-4">
            <button
              onClick={backToCategories}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-cyan-500 dark:text-slate-400"
            >
              <ArrowLeft size={14} />
              {t.backToTopics}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">
                {t.badge}
              </p>
              <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                {t.title}
              </h1>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ShieldCheck size={18} className="text-cyan-400" />
              {currentQuestion + 1} / {questions.length}
            </div>
          </div>

          <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-500 transition-all duration-300"
              style={{
                width: `${((currentQuestion + 1) / questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* QUESTION CARD */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900/60 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-500">
              {question.categoryName
                ? question.categoryName[language]
                : selectedCategory.name[language]}
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                question.difficulty === "Easy"
                  ? "bg-green-500/10 text-green-500"
                  : question.difficulty === "Medium"
                  ? "bg-yellow-500/10 text-yellow-500"
                  : "bg-red-500/10 text-red-500"
              }`}
            >
              {question.difficulty === "Easy"
                ? t.easy
                : question.difficulty === "Medium"
                ? t.medium
                : t.hard}
            </span>
          </div>

          <h2 className="mt-7 text-xl font-bold leading-8 sm:text-2xl">
            {questionText}
          </h2>

          <div className="mt-8 space-y-3">
            {options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = index === question.answer;
              const isWrong =
                submitted && isSelected && index !== question.answer;

              let optionStyle =
                "border-slate-200 hover:border-cyan-400 dark:border-slate-700 dark:hover:border-cyan-500";

              if (!submitted && isSelected) {
                optionStyle =
                  "border-cyan-500 bg-cyan-500/10 ring-1 ring-cyan-500";
              }

              if (submitted && isCorrect) {
                optionStyle = "border-green-500 bg-green-500/10";
              }

              if (isWrong) {
                optionStyle = "border-red-500 bg-red-500/10";
              }

              return (
                <button
                  key={index}
                  disabled={submitted}
                  onClick={() => setSelectedAnswer(index)}
                  className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition ${optionStyle}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                      submitted && isCorrect
                        ? "bg-green-500 text-white"
                        : isWrong
                        ? "bg-red-500 text-white"
                        : isSelected
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="flex-1 pt-1 text-sm leading-6">
                    {option}
                  </span>

                  {submitted && isCorrect && (
                    <CheckCircle2
                      size={20}
                      className="mt-1 shrink-0 text-green-500"
                    />
                  )}

                  {isWrong && (
                    <XCircle
                      size={20}
                      className="mt-1 shrink-0 text-red-500"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {submitted && (
            <div
              className={`mt-6 rounded-2xl border p-5 ${
                selectedAnswer === question.answer
                  ? "border-green-500/30 bg-green-500/5"
                  : "border-red-500/30 bg-red-500/5"
              }`}
            >
              <div className="flex items-start gap-3">
                {selectedAnswer === question.answer ? (
                  <CheckCircle2
                    className="mt-0.5 shrink-0 text-green-500"
                    size={21}
                  />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 shrink-0 text-red-500"
                    size={21}
                  />
                )}

                <div>
                  <h3
                    className={`font-bold ${
                      selectedAnswer === question.answer
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {selectedAnswer === question.answer
                      ? t.correct
                      : t.incorrect}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {explanation}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-slate-400">{t.keyboardHint}</span>

            {!submitted ? (
              <button
                disabled={selectedAnswer === null}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.submit}
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                {currentQuestion === questions.length - 1
                  ? t.result
                  : t.next}
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assessment;
