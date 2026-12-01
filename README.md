# MultiRecruit — Multi-Channel Recruitment Management System

![MultiRecruit](multirecruit1.png)

**MultiRecruit** is a practical software development workshop project demonstrating how to build a recruitment management application accessible through multiple platforms: web and mobile.

The central architectural concept is simple:

**Multiple frontend platforms. One shared backend. One consistent set of business rules.**

The workshop guides participants through business requirement analysis, backend development, REST API implementation, web development, mobile development, integration testing, and deployment.

**Business Requirements Document (BRD):** [MultiRecruit BRD](https://priandoyo.wordpress.com/2026/12/01/multirecruit/)

**GitHub Repository:** [https://github.com/priandoyo/multirecruit](https://github.com/priandoyo/multirecruit)

---

## 1. Workshop Objectives

By completing this workshop, participants will understand how to:

1. Translate business requirements into an application design.
2. Understand frontend, backend, API, and database concepts.
3. Develop a backend application using Python Flask.
4. Expose application functionality through REST APIs.
5. Build a web frontend using React.
6. Build a mobile frontend using React Native and Expo.
7. Connect different frontend platforms to one shared backend.
8. Implement application channel identification (WEB and MOBILE).
9. Use GitHub and GitHub Codespaces for development and version control.
10. Understand the difference between a working prototype and a production-ready application.

## 2. Business Scenario

MultiRecruit is a simplified recruitment management system.

The demonstration application provides:

- Three sample vacancies: IT Auditor, Data Analyst, and Web Developer.
- Applicant registration and login.
- Vacancy listing.
- Job application submission.
- Duplicate application prevention.
- Administrator authentication.
- Recruitment dashboard.
- Application records and channel reporting.

The system supports two applicant channels:

- **WEB:** Applicants use a web browser.
- **MOBILE:** Applicants use a mobile application.

Administrators can view applications from both channels through a single dashboard.

The initial implementation is deliberately lightweight for workshop purposes. Advanced features such as CV parsing, interview scheduling, assessment management, notifications, and full recruitment lifecycle management are outside the current prototype scope.

## 3. Solution Architecture

The main architectural principle is **multiple frontends connected to one shared backend**.

The web and mobile applications provide different user interfaces, but both use the same backend services, REST API endpoints, business rules, and data store.

### High-Level Architecture

```mermaid
flowchart TB
    subgraph CLIENT["Presentation Layer"]
        WEB["Web Application<br/>React + Vite"]
        MOBILE["Mobile Application<br/>React Native + Expo"]
        ADMIN["Administrator<br/>Web Browser"]
    end

    subgraph API_LAYER["Application Layer"]
        API["Python Flask Backend<br/>REST API"]
        AUTH["Authentication"]
        VAC["Vacancy Management"]
        APP["Application Management"]
        DASH["Admin Dashboard"]
    end

    DATA[("Shared Data Store<br/>In-Memory Python Collections")]

    WEB -->|"HTTPS / REST"| API
    MOBILE -->|"HTTPS / REST"| API
    ADMIN --> WEB

    API --> AUTH
    API --> VAC
    API --> APP
    API --> DASH

    AUTH --> DATA
    VAC --> DATA
    APP --> DATA
    DASH --> DATA
```

### Architecture Components

| Layer | Technology | Responsibility |
|---|---|---|
| Web presentation | React | Applicant and administrator web interface |
| Mobile presentation | React Native | Mobile applicant interface |
| Mobile development | Expo | Mobile development and testing |
| Backend/API | Python Flask | Authentication, validation, business logic, REST API |
| Data storage | Python in-memory collections | Users, vacancies, applications, and sessions |
| Development environment | GitHub Codespaces | Cloud-based development |
| Source control | GitHub | Code, documentation, and project history |

### How Multi-Channel Recruitment Works

1. An applicant opens the web or mobile application.
2. The frontend sends an HTTP request to the Flask backend.
3. The backend receives and validates the request.
4. Business rules are executed by the backend.
5. The backend reads or updates the shared data store.
6. The backend returns a JSON response.
7. The frontend displays the result to the applicant.
8. The application source channel is recorded as WEB or MOBILE.
9. The administrator views the combined records through the web dashboard.

The two frontend applications do not need separate databases or separate recruitment business logic.

### Application Channel Identification

The application uses an HTTP request header:

```http
X-Client-Channel: WEB
```

For mobile:

```http
X-Client-Channel: MOBILE
```

The Flask backend uses this value to record the source channel of each application.

This is demonstration-level channel attribution. Since the header is supplied by the client, it is not tamper-proof evidence of the actual device or channel in a production environment.

## 4. Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| Backend language | Python | Backend programming |
| Backend framework | Flask | REST API and business logic |
| CORS | Flask-CORS | Cross-origin browser communication |
| Password security | Werkzeug | Password hashing and verification |
| Application server | Gunicorn | Production Flask application server |
| Web frontend | React 19 | Web user interface |
| Web development tool | Vite 6 | Development server and production build |
| Mobile framework | React Native | Mobile user interface |
| Mobile tooling | Expo / Expo Go | Mobile development and testing |
| Version control | Git | Source code versioning |
| Code repository | GitHub | Code and documentation storage |
| Cloud IDE | GitHub Codespaces | Browser-based development environment |
| Planned backend hosting | Render | Flask API hosting |
| Planned web hosting | Vercel | React web hosting |

**Note:** React and Flask are application frameworks. Expo is the mobile development platform and tooling. Render and Vercel are hosting services.

## 5. Repository Structure

The current committed GitHub repository contains:

```text
multirecruit/
│
├── README.md
├── multirecruit1.png
├── multirecruit2-ngrok.png
│
├── backend/
│   ├── app.py
│   └── requirements.txt
│
└── web/
    ├── index.html
    ├── package.json
    └── src/
        └── App.jsx
```

The mobile application has been started in the Codespaces workspace under `mobile/`, but the mobile source code has not yet been committed to the GitHub `main` branch.

The intended structure after committing the mobile application is:

```text
multirecruit/
│
├── README.md
├── multirecruit1.png
├── multirecruit2-ngrok.png
│
├── backend/
│   ├── app.py
│   └── requirements.txt
│
├── web/
│   ├── index.html
│   ├── package.json
│   └── src/
│       └── App.jsx
│
└── mobile/
    ├── App.js
    ├── app.json
    ├── package.json
    └── ...
```

The exact Expo files depend on the template used. Retain the generated configuration files and package lockfile.

## 6. Application Functions and REST API

The current Flask backend implements the following endpoints:

| Method | Endpoint | Function | Access |
|---|---|---|---|
| GET | `/` | API health check | Public |
| POST | `/api/register` | Register applicant | Public |
| POST | `/api/login` | Authenticate applicant or administrator | Public |
| GET | `/api/vacancies` | Retrieve vacancies | Public |
| POST | `/api/apply` | Submit application | Authenticated applicant |
| GET | `/api/admin/applications` | Retrieve application records | Administrator |
| GET | `/api/admin/summary` | Retrieve recruitment summary | Administrator |

### Implemented Business Rules

- Name, email, and password are required for registration.
- Password must contain at least eight characters.
- Email addresses are normalized to lowercase.
- Duplicate email registration is rejected.
- Administrator email is reserved.
- Passwords are stored as hashes.
- Only authenticated applicants can apply.
- Applications can only be submitted for open vacancies.
- Duplicate applications for the same vacancy are rejected.
- Application channel must be WEB or MOBILE.
- Only administrators can access the administration endpoints.

### Sample Vacancies

| ID | Position | Status |
|---:|---|---|
| 1 | IT Auditor | Open |
| 2 | Data Analyst | Open |
| 3 | Web Developer | Open |

## 7. Step-by-Step Workshop Development

The workshop is designed as a progressive exercise. Participants should complete and test each component before moving to the next.

### Step 1 — Understand the Business Requirements

Read the [MultiRecruit Business Requirements Document](https://priandoyo.wordpress.com/2026/12/01/multirecruit/).

Identify:

- Business objectives.
- Applicant requirements.
- Administrator requirements.
- Recruitment processes.
- Application data.
- Business rules.

The main actors are:

| Actor | Main Functions |
|---|---|
| Applicant | Register, login, view vacancies, submit applications |
| Administrator | Login, view applicants, monitor applications, review dashboard |
| System | Authenticate users, validate requests, enforce business rules, record channel |

**Learning outcome:** understand how business requirements translate into application functionality.

### Step 2 — Open GitHub Codespaces

1. Open the [MultiRecruit GitHub repository](https://github.com/priandoyo/multirecruit).
2. Select **Code → Codespaces**.
3. Open the existing Codespace or create a new one from the `main` branch.
4. Use the integrated terminal.

GitHub Codespaces provides a cloud development environment. Participants can write, run, and test applications using a browser without installing the full development toolchain locally.

### Step 3 — Develop and Run the Backend

Open the terminal:

```bash
cd backend
pip install -r requirements.txt

export ADMIN_EMAIL="admin@multirecruit.com"
export ADMIN_PASSWORD="ChooseYourOwnPassword123!"

python app.py
```

The Flask backend runs on port `5000` by default.

Open the **Ports** panel in Codespaces and forward port `5000`.

Open the forwarded backend URL in a browser. The root endpoint should return a JSON health-check response indicating that the MultiRecruit API is running and that three vacancies are available.

Keep the backend terminal running.

### Step 4 — Develop and Run the Web Application

Open another terminal:

```bash
cd web
npm install

export VITE_API_URL="https://YOUR-CODESPACE-5000.app.github.dev"

npm run dev
```

Replace the example API URL with the actual forwarded URL for backend port `5000`.

Forward port `5173` and open the web application in a browser.

The React frontend uses `VITE_API_URL` to communicate with the Flask backend.

### Step 5 — Test Applicant Registration and Login

Test the following:

1. Open the web application.
2. Create an applicant account.
3. Log in with the registered email and password.
4. Verify that the available vacancies are displayed.
5. Log out.

### Step 6 — Test Job Application Submission

1. Log in as an applicant.
2. Select IT Auditor.
3. Submit an application.
4. Verify that the application is successful.
5. Try applying for the same vacancy again.
6. Verify that the backend rejects the duplicate application.

### Step 7 — Test the Administrator Dashboard

Log in using the administrator email and password configured in the backend environment variables.

Verify that the dashboard displays:

- Total applicants.
- Total applications.
- Total vacancies.
- Applications by vacancy.
- Applications by channel.
- Individual application records.

A web-submitted application should appear with source `WEB`.

### Step 8 — Develop the Mobile Application

The mobile application is developed separately using React Native and Expo.

The Codespaces workspace contains an Expo project under `mobile/`.

From the repository root:

```bash
cd mobile
npm install
npx expo start
```

Follow the Expo instructions to open the mobile application in Expo Go or the supported development environment.

Expo's Metro development server commonly uses port `8081`.

Configure the mobile application's backend URL using an Expo environment variable:

```bash
export EXPO_PUBLIC_API_URL="https://YOUR-CODESPACE-5000.app.github.dev"
```

The mobile source code should read this variable as its API base URL.

When testing from a physical mobile device, ensure the backend URL is reachable from the device. A private Codespaces port may require authentication that a native mobile application cannot automatically provide. For a workshop, use a suitable temporary public forwarding or secure tunnel, and only with synthetic test data.

When submitting an application from mobile, send:

```http
X-Client-Channel: MOBILE
```

The backend should record the application channel as `MOBILE`.

### Step 9 — Verify the Multi-Channel Architecture

Test both platforms:

**Web:**
1. Register or log in.
2. View vacancies.
3. Submit an application.

**Mobile:**
1. Register or log in.
2. View vacancies.
3. Submit an application.

**Administrator:**
1. Log in to the web dashboard.
2. View all applications.
3. Compare the WEB and MOBILE application counts.

The expected outcome is that applications submitted from both platforms appear in the same administrator dashboard.

**Learning outcome:** multiple frontend applications can use one shared backend and one consistent set of business rules.

### Step 10 — Commit and Push the Code to GitHub

GitHub is the permanent source of truth for the project. Changes in Codespaces must be committed and pushed to the repository.

From the repository root:

```bash
cd /workspaces/multirecruit

git status
```

Review the files that have changed.

Stage the completed work:

```bash
git add README.md backend web mobile
git status
```

Review the staged files before committing.

Commit:

```bash
git commit -m "Add MultiRecruit workshop implementation"
```

Push to GitHub:

```bash
git push origin main
```

If the mobile folder is not ready, commit the backend and web work first and commit the mobile folder separately when it is ready.

After pushing, refresh the GitHub repository and verify that the files appear in the correct folders.

If you need to inspect the repository connection:

```bash
git remote -v
git branch --show-current
```

If you need to inspect the mobile folder:

```bash
ls
ls mobile
```

## 8. Development Ports and Network Traffic

During development, several ports may appear in the Codespaces Ports panel.

| Port | Service | Purpose |
|---:|---|---|
| 5000 | Flask | Backend REST API |
| 5173 | Vite | React web development server |
| 8081 | Expo / Metro | Mobile JavaScript bundler |
| 4040 | ngrok inspector, when enabled | Network traffic inspection |

Port `4040` is a development inspection interface, not part of the MultiRecruit application architecture.

Expo may use a tunnel to make the development server reachable from a mobile device.

The ngrok inspector can display HTTP and WebSocket traffic:

- `101 Switching Protocols`: commonly indicates a WebSocket connection.
- `200 OK`: indicates a successful HTTP response.

![Expo and ngrok development traffic inspector](multirecruit2-ngrok.png)

Only expose ports that need to be reachable. Keep inspection interfaces private and never publish credentials, access tokens, or sensitive request data in screenshots.

## 9. Deployment Roadmap

The intended deployment architecture is:

| Component | Technology | Hosting Platform |
|---|---|---|
| Backend API | Python Flask | Render |
| Web frontend | React + Vite | Vercel |
| Mobile application | React Native + Expo | Expo development/testing |
| Shared backend API | REST API | Render |
| Source code | Git | GitHub |

### Planned Deployment Steps

1. Deploy the Flask backend to Render.
2. Configure administrator credentials as environment variables.
3. Verify the deployed backend health-check endpoint.
4. Deploy the React web application to Vercel.
5. Configure the Vercel environment variable `VITE_API_URL` to point to the Render backend.
6. Configure the mobile application to use the same deployed backend URL.
7. Test both channels against the hosted backend.

The current deployment status is planned, not yet completed.

## 10. Prototype Limitations and Production Considerations

MultiRecruit is a workshop prototype. It demonstrates architecture and application development, not a complete production-grade recruitment platform.

### In-Memory Data Storage

The current backend stores users, sessions, vacancies, and applications in Python memory.

This means:

- Data disappears when the backend process restarts.
- Multiple backend workers would have separate copies of the data.
- The application is not suitable for persistent recruitment records.

A production implementation should use a persistent database such as PostgreSQL.

### Authentication

The prototype uses in-memory bearer tokens. A production system should implement a robust authentication lifecycle, including token expiry, revocation, and secure transport.

### Cross-Origin Resource Sharing

The current backend permits all origins for development convenience. Production deployment should restrict CORS to approved frontend origins.

### Application Channel

The client-supplied channel header is useful for workshop reporting, but it can be modified by a client. Production audit evidence requires stronger attribution controls.

### Data Protection

Use synthetic applicant data during the workshop. Do not put real candidate personal information in a public repository.

### Secrets Management

Never commit administrator passwords, API keys, access tokens, or environment files containing secrets.

## 11. Suggested Workshop Extensions

After completing the initial application, participants can extend MultiRecruit with:

1. Additional vacancies.
2. Applicant profile management.
3. CV upload and file validation.
4. Recruitment application status tracking.
5. Screening and interview management.
6. Search and filtering.
7. Persistent database integration.
8. Recruitment activity and audit logs.
9. Enhanced authentication and role-based access control.
10. Automated API testing.
11. Application notifications.
12. Deployment and monitoring.

## 12. Key Takeaway

MultiRecruit demonstrates how to build a multi-channel application using a shared backend architecture.

**One recruitment process. Multiple client platforms. One shared backend. One consistent set of business rules.**

The web and mobile applications may have different user interfaces, but they should not create separate versions of the recruitment process.

Both platforms communicate with the same backend API, allowing the organization to maintain a consistent recruitment process and a consolidated view of all applications.

---

*MultiRecruit is a learning and workshop prototype. Refer to the Business Requirements Document for the business requirement baseline and this repository for the current source code.*
