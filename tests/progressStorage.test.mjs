import test from "node:test";
import assert from "node:assert/strict";
import {
  readProgress,
  toggleVideoCompletion,
  recordAssessmentResult,
  recordChallengeResult,
  computeReadinessSummary,
  resetAllProgress,
} from "../src/utils/progressStorage.js";

function setupMockWindow() {
  const store = new Map();
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  };
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    dispatchEvent: () => {},
  };
  return store;
}

test("progressStorage migrates legacy completedVideos and tracks unified readiness", () => {
  const store = setupMockWindow();
  store.set("completedVideos", JSON.stringify([1, 2, 3]));

  const initial = readProgress();
  assert.deepEqual(initial.completedVideos, [1, 2, 3]);

  toggleVideoCompletion(4, true);
  toggleVideoCompletion(2, false);
  const afterVideos = readProgress();
  assert.deepEqual(afterVideos.completedVideos, [1, 3, 4]);

  recordAssessmentResult("phishing", 9, 10);
  recordAssessmentResult("phishing", 6, 10);
  const afterQuiz = readProgress();
  assert.equal(afterQuiz.assessments.phishing.bestScore, 9);
  assert.equal(afterQuiz.assessments.phishing.lastScore, 6);
  assert.equal(afterQuiz.assessments.phishing.attempts, 2);

  recordChallengeResult("phishing-inbox", 4, 5);
  const summary = computeReadinessSummary(readProgress(), {
    totalVideos: 12,
    totalCategories: 11,
    totalChallenges: 3,
  });

  assert.equal(summary.videosDone, 3);
  assert.equal(summary.assessmentsPassed, 1);
  assert.equal(summary.challengesCompleted, 1);
  assert.ok(summary.readinessScore > 0);
  assert.ok(summary.badges.includes("first-lesson"));
  assert.ok(summary.badges.includes("quiz-starter"));
  assert.ok(summary.badges.includes("cyber-defender"));

  resetAllProgress();
  assert.deepEqual(readProgress().completedVideos, []);
});
