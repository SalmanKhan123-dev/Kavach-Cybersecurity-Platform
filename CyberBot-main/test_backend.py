import json
import unittest
from app import app


class KavachBackendTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app.config["TESTING"] = True
        cls.client = app.test_client()

    def test_01_status(self):
        r = self.client.get("/api/status")
        self.assertEqual(r.status_code, 200)
        data = r.get_json()
        self.assertEqual(data["status"], "online")
        self.assertEqual(data["total_intents"], 41)
        self.assertEqual(data["quiz_scenarios"], 110)

    def test_02_chat_web_template(self):
        r = self.client.get("/chat")
        self.assertEqual(r.status_code, 200)
        self.assertGreater(len(r.data), 500)

    def test_03_chat_english_query(self):
        r = self.client.post(
            "/api/chat",
            json={"message": "What is phishing?", "session_id": "test_en", "language": "en"},
        )
        self.assertEqual(r.status_code, 200)
        data = r.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(data["meta"]["intent"], "phishing_basics")
        self.assertFalse(data["meta"]["is_emergency"])
        self.assertIn("Phishing", data["response"])

    def test_04_chat_hindi_query(self):
        r = self.client.post(
            "/api/chat",
            json={
                "message": "रैनसमवेयर क्या है?",
                "session_id": "test_hi",
                "language": "hi",
            },
        )
        self.assertEqual(r.status_code, 200)
        data = r.get_json()
        self.assertTrue(data["success"])
        # Verify Devanagari Hindi response rather than English fallback
        self.assertRegex(data["response"], r"[\u0900-\u097F]")

    def test_05_emergency_panic_triage(self):
        r = self.client.post(
            "/api/chat",
            json={
                "message": "I clicked a suspicious link and typed my password what do I do?",
                "session_id": "panic_test",
                "language": "en",
            },
        )
        self.assertEqual(r.status_code, 200)
        data = r.get_json()
        self.assertTrue(data["meta"]["is_emergency"])
        self.assertIn("CRITICAL INCIDENT ALERT", data["response"])

    def test_06_phishing_analyzer_forensics_en_and_hi(self):
        sample = (
            "From: billing@paypa1-security.xyz\n"
            "Reply-To: hacker@mail.top\n"
            "Subject: Urgent! Your account is suspended within 24 hours.\n"
            "Open http://192.168.1.55/login and download verification.zip immediately."
        )
        r_en = self.client.post("/api/analyze/phishing", json={"text": sample, "language": "en"})
        self.assertEqual(r_en.status_code, 200)
        rep_en = r_en.get_json()["report"]
        self.assertGreaterEqual(rep_en["score"], 70)
        self.assertGreaterEqual(rep_en["flag_count"], 4)
        self.assertTrue(any("192.168.1.55" in u for u in rep_en["extracted_urls"]))

        r_hi = self.client.post("/api/analyze/phishing", json={"text": sample, "language": "hi"})
        self.assertEqual(r_hi.status_code, 200)
        rep_hi = r_hi.get_json()["report"]
        self.assertRegex(rep_hi["verdict"], r"[\u0900-\u097F]")

    def test_07_interactive_quiz_flow_bilingual(self):
        sid = "quiz_hi_session"
        r1 = self.client.post(
            "/api/chat", json={"message": "quiz", "session_id": sid, "language": "hi"}
        )
        self.assertEqual(r1.status_code, 200)
        d1 = r1.get_json()
        self.assertTrue(d1["meta"]["quiz"]["active"])
        self.assertEqual(d1["meta"]["quiz"]["question_index"], 1)

        r2 = self.client.post(
            "/api/chat", json={"message": "C", "session_id": sid, "language": "hi"}
        )
        self.assertEqual(r2.status_code, 200)
        d2 = r2.get_json()
        self.assertTrue(d2["meta"]["quiz"]["active"])
        self.assertEqual(d2["meta"]["quiz"]["question_index"], 2)

        r_reset = self.client.post("/api/session/reset", json={"session_id": sid})
        self.assertEqual(r_reset.status_code, 200)

    def test_08_assessments_telemetry_and_validation(self):
        r_assess = self.client.get("/api/kavach/assessments")
        self.assertEqual(r_assess.status_code, 200)
        self.assertEqual(r_assess.get_json()["categories_count"], 11)

        r_tel = self.client.get("/api/telemetry")
        self.assertEqual(r_tel.status_code, 200)
        self.assertEqual(r_tel.get_json()["telemetry"]["total_records"], 10000)

        r_bad = self.client.post("/api/chat", json={"message": "   "})
        self.assertEqual(r_bad.status_code, 400)

        r_too_long = self.client.post("/api/chat", json={"message": "a" * 2500})
        self.assertEqual(r_too_long.status_code, 400)


if __name__ == "__main__":
    unittest.main(verbosity=2)
