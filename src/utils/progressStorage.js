const GUEST_STORAGE_KEY = "kavach_progress_v1";
const USER_STORAGE_PREFIX = "kavach_progress_user_";
const ACTIVE_USER_KEY = "kavach_active_user_v1";
const LEGACY_VIDEOS_KEY = "completedVideos";
export const PROGRESS_EVENT = "kavach-progress-updated";

const DEFAULT_PROGRESS = {
  completedVideos: [],
  assessments: {},
  challenges: {},
};

const hasStorage = () =>
  typeof window !== "undefined" && Boolean(window.localStorage);

const getActiveStorageKey = (explicitUserId = undefined) => {
  if (explicitUserId) return `${USER_STORAGE_PREFIX}${explicitUserId}`;
  if (explicitUserId === null) return GUEST_STORAGE_KEY;
  if (!hasStorage()) return GUEST_STORAGE_KEY;
  try {
    const activeId = window.localStorage.getItem(ACTIVE_USER_KEY);
    return activeId ? `${USER_STORAGE_PREFIX}${activeId}` : GUEST_STORAGE_KEY;
  } catch {
    return GUEST_STORAGE_KEY;
  }
};

const hasAnyProgress = (prog) =>
  prog.completedVideos.length > 0 ||
  Object.keys(prog.assessments).length > 0 ||
  Object.keys(prog.challenges).length > 0;

export const readProgress = (explicitUserId = undefined) => {
  if (!hasStorage()) {
    return { ...DEFAULT_PROGRESS };
  }

  const key = getActiveStorageKey(explicitUserId);

  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        completedVideos: Array.isArray(parsed.completedVideos)
          ? parsed.completedVideos
          : [],
        assessments:
          parsed.assessments && typeof parsed.assessments === "object"
            ? parsed.assessments
            : {},
        challenges:
          parsed.challenges && typeof parsed.challenges === "object"
            ? parsed.challenges
            : {},
      };
    }

    // If newly logged-in user has no saved profile progress yet, inherit guest progress
    if (key !== GUEST_STORAGE_KEY) {
      const guestRaw = window.localStorage.getItem(GUEST_STORAGE_KEY);
      if (guestRaw) {
        const guestParsed = JSON.parse(guestRaw);
        const inherited = {
          completedVideos: Array.isArray(guestParsed.completedVideos)
            ? guestParsed.completedVideos
            : [],
          assessments:
            guestParsed.assessments && typeof guestParsed.assessments === "object"
              ? guestParsed.assessments
              : {},
          challenges:
            guestParsed.challenges && typeof guestParsed.challenges === "object"
              ? guestParsed.challenges
              : {},
        };
        if (hasAnyProgress(inherited)) {
          window.localStorage.setItem(key, JSON.stringify(inherited));
          return inherited;
        }
      }
    }

    // Migrate legacy completedVideos key if present
    const legacyRaw = window.localStorage.getItem(LEGACY_VIDEOS_KEY);
    const legacyVideos = legacyRaw ? JSON.parse(legacyRaw) : [];
    const migrated = {
      ...DEFAULT_PROGRESS,
      completedVideos: Array.isArray(legacyVideos) ? legacyVideos : [],
    };
    if (migrated.completedVideos.length > 0) {
      writeProgress(migrated);
    }
    return migrated;
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
};

export const syncProgressAfterAuthChange = () => {
  const current = readProgress();
  if (hasStorage()) {
    try {
      window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: current }));
    } catch {
      // Ignore dispatch error
    }
  }
  return current;
};

export const writeProgress = (nextProgress) => {
  if (!hasStorage()) return;
  const key = getActiveStorageKey();
  try {
    window.localStorage.setItem(key, JSON.stringify(nextProgress));
    window.localStorage.setItem(
      LEGACY_VIDEOS_KEY,
      JSON.stringify(nextProgress.completedVideos || [])
    );
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: nextProgress }));
  } catch {
    // Ignore storage errors in restricted environments.
  }
};

export const toggleVideoCompletion = (videoId, forceCompleted = null) => {
  const current = readProgress();
  const exists = current.completedVideos.includes(videoId);
  const shouldComplete = forceCompleted === null ? !exists : forceCompleted;

  const updatedVideos = shouldComplete
    ? exists
      ? current.completedVideos
      : [...current.completedVideos, videoId]
    : current.completedVideos.filter((id) => id !== videoId);

  const next = { ...current, completedVideos: updatedVideos };
  writeProgress(next);
  return next;
};

export const recordAssessmentResult = (categoryId, score, total) => {
  const current = readProgress();
  const safeTotal = Math.max(total || 1, 1);
  const percentage = Math.round((score / safeTotal) * 100);
  const existing = current.assessments[categoryId];

  const nextEntry = {
    bestScore: existing ? Math.max(existing.bestScore, score) : score,
    lastScore: score,
    total: safeTotal,
    bestPercentage: existing
      ? Math.max(existing.bestPercentage, percentage)
      : percentage,
    lastPercentage: percentage,
    attempts: existing ? existing.attempts + 1 : 1,
    updatedAt: new Date().toISOString(),
  };

  const next = {
    ...current,
    assessments: {
      ...current.assessments,
      [categoryId]: nextEntry,
    },
  };
  writeProgress(next);
  return next;
};

export const recordChallengeResult = (challengeId, score, total) => {
  const current = readProgress();
  const safeTotal = Math.max(total || 1, 1);
  const percentage = Math.round((score / safeTotal) * 100);
  const existing = current.challenges[challengeId];

  const nextEntry = {
    completed: percentage >= 60 || Boolean(existing?.completed),
    bestScore: existing ? Math.max(existing.bestScore, score) : score,
    total: safeTotal,
    bestPercentage: existing
      ? Math.max(existing.bestPercentage, percentage)
      : percentage,
    attempts: existing ? existing.attempts + 1 : 1,
    updatedAt: new Date().toISOString(),
  };

  const next = {
    ...current,
    challenges: {
      ...current.challenges,
      [challengeId]: nextEntry,
    },
  };
  writeProgress(next);
  return next;
};

export const resetAllProgress = () => {
  const empty = { ...DEFAULT_PROGRESS };
  writeProgress(empty);
  return empty;
};

export const computeReadinessSummary = (
  progress,
  { totalVideos = 12, totalCategories = 11, totalChallenges = 5 } = {}
) => {
  const videosDone = progress.completedVideos.length;
  const videoRatio = totalVideos > 0 ? Math.min(videosDone / totalVideos, 1) : 0;

  const categoryEntries = Object.entries(progress.assessments).filter(
    ([id]) => id !== "full-mixed"
  );
  const assessmentsPassed = categoryEntries.filter(
    ([, item]) => item.bestPercentage >= 60
  ).length;
  const assessmentRatio =
    totalCategories > 0 ? Math.min(assessmentsPassed / totalCategories, 1) : 0;

  const challengesCompleted = Object.values(progress.challenges).filter(
    (item) => item.completed
  ).length;
  const challengeRatio =
    totalChallenges > 0 ? Math.min(challengesCompleted / totalChallenges, 1) : 0;

  const readinessScore = Math.round(
    (videoRatio * 0.35 + assessmentRatio * 0.4 + challengeRatio * 0.25) * 100
  );

  const badges = [];
  if (videosDone >= 1) badges.push("first-lesson");
  if (videosDone >= totalVideos && totalVideos > 0) badges.push("video-master");
  if (assessmentsPassed >= 1) badges.push("quiz-starter");
  if (
    categoryEntries.some(([, item]) => item.bestPercentage >= 80) ||
    (progress.assessments["full-mixed"]?.bestPercentage ?? 0) >= 80
  ) {
    badges.push("cyber-defender");
  }
  if (challengesCompleted >= totalChallenges && totalChallenges > 0) {
    badges.push("scam-buster");
  }

  return {
    videosDone,
    assessmentsPassed,
    challengesCompleted,
    readinessScore,
    badges,
  };
};
