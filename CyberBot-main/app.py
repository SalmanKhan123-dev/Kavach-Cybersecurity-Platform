import os
import time
import secrets
from collections import defaultdict, deque
from flask import Flask, jsonify, render_template, request

from ML.mlScript import Model

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", secrets.token_hex(16))

MAX_MESSAGE_LEN = 2000
MAX_ANALYZE_LEN = 10000
RATE_LIMIT_WINDOW_SEC = 60
RATE_LIMIT_MAX_REQUESTS = 60

DEFAULT_ORIGINS = {"http://localhost:5173", "http://127.0.0.1:5173"}
env_origins = os.environ.get("CORS_ORIGINS", "")
ALLOWED_ORIGINS = (
    {o.strip() for o in env_origins.split(",") if o.strip()}
    if env_origins.strip()
    else DEFAULT_ORIGINS
)

_rate_buckets = defaultdict(deque)


def _is_rate_limited(client_ip):
    if app.config.get("TESTING"):
        return False
    now = time.monotonic()
    bucket = _rate_buckets[client_ip]
    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX_REQUESTS:
        return True
    bucket.append(now)
    return False


@app.after_request
def add_cors_headers(response):
    origin = request.headers.get("Origin")
    if "*" in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = "*"
    elif origin and origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.route("/", methods=["GET"])
@app.route("/chat", methods=["GET", "POST"])
def chat():
    return render_template("index.html")


@app.route("/api/chat", methods=["POST", "OPTIONS"])
def api_chat():
    """JSON POST endpoint for conversational AI with structured metadata."""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200

    if _is_rate_limited(request.remote_addr or "local"):
        return jsonify({"success": False, "error": "Rate limit exceeded. Please wait a moment."}), 429

    data = request.get_json(silent=True) or {}
    message = data.get("message", "")
    if not isinstance(message, str) or not message.strip():
        return jsonify({"success": False, "error": "Message must be a non-empty string."}), 400
    if len(message) > MAX_MESSAGE_LEN:
        return jsonify({"success": False, "error": f"Message exceeds {MAX_MESSAGE_LEN} characters."}), 400

    session_id = str(data.get("session_id", "default"))[:64]
    language = data.get("language", None)
    if language not in (None, "en", "hi"):
        language = "en"

    result = Model.respond_with_meta(message, session_id=session_id, language=language)
    return jsonify(
        {
            "success": True,
            "response": result["response"],
            "meta": result["meta"],
            "session_id": session_id,
            "model": "KavachNet1M (1.34M Parameters)",
        }
    )


@app.route("/api/analyze/phishing", methods=["POST", "OPTIONS"])
def api_analyze_phishing():
    """Dedicated endpoint for inspecting suspicious email, URL, or SMS text."""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200

    if _is_rate_limited(request.remote_addr or "local"):
        return jsonify({"success": False, "error": "Rate limit exceeded. Please wait a moment."}), 429

    data = request.get_json(silent=True) or {}
    text = data.get("text", "")
    if not isinstance(text, str) or not text.strip():
        return jsonify({"success": False, "error": "No text provided for inspection."}), 400
    if len(text) > MAX_ANALYZE_LEN:
        return jsonify({"success": False, "error": f"Text exceeds {MAX_ANALYZE_LEN} characters."}), 400

    language = data.get("language", "en")
    if language not in ("en", "hi"):
        language = "en"

    report = Model.analyze_phishing_message(text, language=language)
    return jsonify({"success": True, "report": report})


@app.route("/api/quiz", methods=["POST", "GET", "OPTIONS"])
def api_quiz():
    """Dedicated endpoint to interact with the randomized bilingual quiz engine."""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200

    body = request.get_json(silent=True) or {}
    session_id = str(request.args.get("session_id") or body.get("session_id", "default"))[:64]
    answer = request.args.get("answer") or body.get("answer", "")
    language = request.args.get("language") or body.get("language", "en")
    topic = request.args.get("topic") or body.get("topic", "")
    if language not in ("en", "hi"):
        language = "en"

    session = Model.get_session(session_id)

    if request.method == "GET" and not answer:
        session["quiz_active"] = False
        quiz_res = Model.handle_quiz_with_meta(session, language=language, topic_hint=topic)
    else:
        quiz_res = Model.handle_quiz_with_meta(session, answer, language=language, topic_hint=topic)

    return jsonify(
        {
            "success": True,
            "response": quiz_res["response"],
            "quiz": quiz_res["quiz"],
            "session_id": session_id,
        }
    )


@app.route("/api/session/reset", methods=["POST", "OPTIONS"])
def api_session_reset():
    """Resets an active chat/quiz session."""
    if request.method == "OPTIONS":
        return jsonify({"success": True}), 200

    data = request.get_json(silent=True) or {}
    session_id = str(data.get("session_id", "default"))[:64]
    Model.reset_session(session_id)
    return jsonify({"success": True, "session_id": session_id})


@app.route("/api/kavach/assessments", methods=["GET"])
def api_kavach_assessments():
    """Exposes the full Kavach 11-category curriculum and questions."""
    return jsonify(
        {
            "success": True,
            "categories_count": len(Model.kavach_assessments),
            "categories": Model.kavach_assessments,
        }
    )


@app.route("/api/telemetry", methods=["GET"])
def api_telemetry():
    """Exposes aggregated CTDAPD cybersecurity threat telemetry statistics."""
    return jsonify({"success": True, "telemetry": Model.telemetry_stats})


@app.route("/api/status", methods=["GET"])
def api_status():
    """Returns local AI health, model parameters, and offline capability status."""
    param_count = (
        Model.engine.model.count_parameters()[0]
        if Model.engine.loaded and Model.engine.model is not None
        else 0
    )
    return jsonify(
        {
            "status": "online",
            "model_name": "Kavach-Net-1M",
            "model_type": "Dedicated ~1.34M Parameter Deep Learning Neural Core",
            "parameters": param_count,
            "offline_only": True,
            "bilingual_support": ["English (en)", "Hindi (hi)"],
            "total_intents": len(Model.intents),
            "total_patterns": len(Model.patterns),
            "quiz_scenarios": len(Model.quiz_questions),
        }
    )


# Legacy endpoint for backward compatibility
@app.route("/bot/response/")
def bot_response():
    user_input = request.args.get("msg", "", type=str)[:MAX_MESSAGE_LEN]
    session_id = request.args.get("session_id", "default", type=str)[:64]
    return jsonify(response=Model.respond(user_input, session_id=session_id))


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=debug_mode)
