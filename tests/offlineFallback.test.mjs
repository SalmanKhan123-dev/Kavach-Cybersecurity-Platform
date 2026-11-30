import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzePhishingClientFallback,
  answerOfflineFallback,
} from "../src/utils/offlineFallback.js";

test("analyzePhishingClientFallback flags critical phishing lures and lookalikes", () => {
  const report = analyzePhishingClientFallback(
    "From: billing@paypa1-support.xyz Urgent! Account suspended in 24 hours. Enter OTP at http://192.168.0.10/login and open verify.zip",
    "en"
  );
  assert.ok(report.score >= 70);
  assert.ok(report.flag_count >= 4);
  assert.equal(report.extracted_urls.length, 1);
  assert.equal(report.offline_fallback, true);
});

test("analyzePhishingClientFallback returns Hindi verdict for Hindi mode", () => {
  const report = analyzePhishingClientFallback("अपना OTP दर्ज करें वरना खाता बंद होगा", "hi");
  assert.match(report.verdict, /[\u0900-\u097F]/);
  assert.ok(report.score >= 40);
});

test("answerOfflineFallback handles emergency and UPI queries bilingually", () => {
  const panicResp = answerOfflineFallback("I clicked a link and shared my password", "en");
  assert.match(panicResp, /1930/);

  const upiHiResp = answerOfflineFallback("UPI PIN नियम बताएं", "hi");
  assert.match(upiHiResp, /UPI PIN/);
  assert.match(upiHiResp, /[\u0900-\u097F]/);
});
