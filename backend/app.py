import os
import secrets
from datetime import datetime, timezone
from functools import wraps

from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

app = Flask(__name__)

CORS(app, origins="*")

# --------------------------------------------------
# 1. IN-MEMORY DATA STORE
# --------------------------------------------------

users = []
applications = []
sessions = {}

vacancies = [
    {"id": 1, "position": "IT Auditor", "status": "Open"},
    {"id": 2, "position": "Data Analyst", "status": "Open"},
    {"id": 3, "position": "Web Developer", "status": "Open"}
]

next_user_id = 1
next_application_id = 1

# Administrator credentials are configured
# through environment variables.
ADMIN_EMAIL = os.getenv(
    "ADMIN_EMAIL", "admin@multirecruit.com"
)

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")

if not ADMIN_PASSWORD:
    raise RuntimeError("ADMIN_PASSWORD environment variable is required")

admin = {
    "id": 0,
    "name": "Administrator",
    "email": ADMIN_EMAIL,
    "password_hash": generate_password_hash(ADMIN_PASSWORD),
    "role": "admin"
}

# --------------------------------------------------
# 2. HELPER FUNCTIONS
# --------------------------------------------------

def response(message, status=200, **data):
    return jsonify({
        "message": message,
        **data
    }), status


def get_token():
    return request.headers.get("Authorization", "").replace(
        "Bearer ", "", 1
    )


def current_user():
    token = get_token()
    return sessions.get(token)


def login_required(role=None):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            user = current_user()

            if not user:
                return response("Authentication required", 401)

            if role and user["role"] != role:
                return response("Access denied", 403)

            return func(*args, **kwargs)

        return wrapper
    return decorator


def public_user(user):
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"]
    }


# --------------------------------------------------
# 3. HEALTH CHECK
# --------------------------------------------------

@app.route("/", methods=["GET"])
def home():
    return response(
        "MultiRecruit API is running",
        application="MultiRecruit",
        vacancies=len(vacancies)
    )


# --------------------------------------------------
# 4. REGISTRATION
# --------------------------------------------------

@app.route("/api/register", methods=["POST"])
def register():

    global next_user_id

    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return response("All fields are required", 400)

    if len(name) > 100 or len(email) > 254:
        return response("Input is too long", 400)

    if len(password) < 8:
        return response(
            "Password must contain at least 8 characters", 400
        )

    if "@" not in email:
        return response("Invalid email address", 400)

    if email == ADMIN_EMAIL.lower():
        return response("Email is reserved", 409)

    if any(u["email"] == email for u in users):
        return response("Email already registered", 409)

    user = {
        "id": next_user_id,
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "role": "applicant"
    }

    users.append(user)
    next_user_id += 1

    return response(
        "Registration successful",
        201,
        user=public_user(user)
    )


# --------------------------------------------------
# 5. LOGIN
# --------------------------------------------------

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return response("Email and password are required", 400)

    user = None

    if email == ADMIN_EMAIL.lower():
        candidate = admin
    else:
        candidate = next(
            (u for u in users if u["email"] == email),
            None
        )

    if candidate and check_password_hash(
        candidate["password_hash"], password
    ):
        user = candidate

    if not user:
        return response("Invalid email or password", 401)

    token = secrets.token_urlsafe(32)

    sessions[token] = public_user(user)

    return response(
        "Login successful",
        token=token,
        user=public_user(user)
    )


# --------------------------------------------------
# 6. VACANCY LISTING
# --------------------------------------------------

@app.route("/api/vacancies", methods=["GET"])
def get_vacancies():

    return jsonify(vacancies)


# --------------------------------------------------
# 7. APPLICATION SUBMISSION
# --------------------------------------------------

@app.route("/api/apply", methods=["POST"])
@login_required("applicant")
def apply():

    global next_application_id

    data = request.get_json(silent=True) or {}

    try:
        vacancy_id = int(data.get("vacancy_id"))
    except (TypeError, ValueError):
        return response("Invalid vacancy ID", 400)

    vacancy = next(
        (v for v in vacancies if v["id"] == vacancy_id),
        None
    )

    if not vacancy or vacancy["status"] != "Open":
        return response("Vacancy is not available", 404)

    user = current_user()

    duplicate = any(
        a["user_id"] == user["id"]
        and a["vacancy_id"] == vacancy_id
        for a in applications
    )

    if duplicate:
        return response(
            "You have already applied for this position", 409
        )

    source = request.headers.get(
        "X-Client-Channel", ""
    ).upper()

    if source not in ("WEB", "MOBILE"):
        return response("Invalid application channel", 400)

    application = {
        "id": next_application_id,
        "user_id": user["id"],
        "applicant_name": user["name"],
        "applicant_email": user["email"],
        "vacancy_id": vacancy_id,
        "position": vacancy["position"],
        "source": source,
        "application_date": datetime.now(
            timezone.utc
        ).isoformat()
    }

    applications.append(application)
    next_application_id += 1

    return response(
        "Application submitted successfully",
        201,
        application=application
    )


# --------------------------------------------------
# 8. ADMIN APPLICATION LIST
# --------------------------------------------------

@app.route("/api/admin/applications", methods=["GET"])
@login_required("admin")
def admin_applications():

    return jsonify(applications)


# --------------------------------------------------
# 9. ADMIN DASHBOARD SUMMARY
# --------------------------------------------------

@app.route("/api/admin/summary", methods=["GET"])
@login_required("admin")
def admin_summary():

    by_vacancy = []

    for vacancy in vacancies:
        count = sum(
            1 for a in applications
            if a["vacancy_id"] == vacancy["id"]
        )

        by_vacancy.append({
            "position": vacancy["position"],
            "total": count
        })

    by_channel = {
        "WEB": sum(
            1 for a in applications if a["source"] == "WEB"
        ),
        "MOBILE": sum(
            1 for a in applications if a["source"] == "MOBILE"
        )
    }

    return jsonify({
        "total_users": len(users),
        "total_applications": len(applications),
        "total_vacancies": len(vacancies),
        "by_vacancy": by_vacancy,
        "by_channel": by_channel
    })


# --------------------------------------------------
# 10. RUN APPLICATION
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=True
    )
