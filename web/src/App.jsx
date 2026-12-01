import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    maxWidth: "1000px",
    margin: "auto",
    padding: "24px",
    color: "#243247"
  },
  header: {
    background: "#174A83",
    color: "white",
    padding: "22px",
    borderRadius: "12px",
    marginBottom: "24px"
  },
  card: {
    border: "1px solid #dce3eb",
    borderRadius: "10px",
    padding: "18px",
    marginBottom: "14px"
  },
  input: {
    display: "block",
    width: "100%",
    padding: "12px",
    margin: "10px 0",
    boxSizing: "border-box",
    border: "1px solid #cbd5e1",
    borderRadius: "6px"
  },
  button: {
    background: "#174A83",
    color: "white",
    border: "none",
    padding: "11px 18px",
    borderRadius: "6px",
    cursor: "pointer",
    margin: "4px"
  }
};

function App() {
  const [page, setPage] = useState("login");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [vacancies, setVacancies] = useState([]);
  const [summary, setSummary] = useState(null);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  async function api(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const res = await fetch(`${API}${path}`, {
      ...options,
      headers
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  async function register(e) {
    e.preventDefault();
    setMessage("");

    try {
      await api("/api/register", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setMessage("Registration successful. Please log in.");
      setPage("login");
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function login(e) {
    e.preventDefault();
    setMessage("");

    try {
      const data = await api("/api/login", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setToken(data.token);
      setUser(data.user);
      setForm({ name: "", email: "", password: "" });

      if (data.user.role === "admin") {
        setPage("admin");
      } else {
        setPage("vacancies");
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function loadVacancies() {
    try {
      const data = await api("/api/vacancies");
      setVacancies(data);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function apply(vacancyId) {
    try {
      await api("/api/apply", {
        method: "POST",
        headers: { "X-Client-Channel": "WEB" },
        body: JSON.stringify({ vacancy_id: vacancyId })
      });

      setMessage("Application submitted successfully!");
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function loadAdmin() {
    try {
      const [s, a] = await Promise.all([
        api("/api/admin/summary"),
        api("/api/admin/applications")
      ]);

      setSummary(s);
      setApplications(a);
    } catch (err) {
      setMessage(err.message);
    }
  }

  function logout() {
    setUser(null);
    setToken("");
    setSummary(null);
    setApplications([]);
    setPage("login");
    setMessage("You have logged out.");
  }

  useEffect(() => {
    if (page === "vacancies") loadVacancies();
    if (page === "admin") loadAdmin();
  }, [page, token]);

  const field = (name, placeholder, type = "text") => (
    <input
      style={styles.input}
      type={type}
      placeholder={placeholder}
      value={form[name]}
      onChange={e =>
        setForm({ ...form, [name]: e.target.value })
      }
      required
    />
  );

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <h1>MultiRecruit</h1>
        <p>Multi-Channel Recruitment Management System</p>
        {user && (
          <div>
            Welcome, {user.name} ({user.role})
            <button onClick={logout} style={styles.button}>
              Logout
            </button>
          </div>
        )}
      </header>

      {message && (
        <div style={styles.card} role="status">
          {message}
        </div>
      )}

      {!user && (
        <section style={styles.card}>
          <h2>
            {page === "register" ? "Create Account" : "Login"}
          </h2>

          <form onSubmit={page === "register" ? register : login}>
            {page === "register" &&
              field("name", "Full name")}

            {field("email", "Email address", "email")}
            {field("password", "Password", "password")}

            <button style={styles.button} type="submit">
              {page === "register" ? "Register" : "Login"}
            </button>
          </form>

          <button
            style={styles.button}
            onClick={() => {
              setMessage("");
              setPage(page === "register" ? "login" : "register");
            }}
          >
            {page === "register"
              ? "Already registered? Login"
              : "Create an account"}
          </button>
        </section>
      )}

      {user?.role === "applicant" && page === "vacancies" && (
        <section>
          <h2>Available Vacancies</h2>
          <p>Select a position to submit your application.</p>

          {vacancies.map(v => (
            <article key={v.id} style={styles.card}>
              <h3>{v.position}</h3>
              <p>Status: {v.status}</p>
              <button
                style={styles.button}
                disabled={v.status !== "Open"}
                onClick={() => apply(v.id)}
              >
                Apply
              </button>
            </article>
          ))}
        </section>
      )}

      {user?.role === "admin" && page === "admin" && (
        <section>
          <h2>Recruitment Dashboard</h2>

          {summary && (
            <>
              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px"
              }}>
                {[
                  ["Applicants", summary.total_users],
                  ["Applications", summary.total_applications],
                  ["Vacancies", summary.total_vacancies]
                ].map(([label, value]) => (
                  <div key={label} style={{
                    ...styles.card,
                    flex: "1 1 150px"
                  }}>
                    <h3>{value}</h3>
                    <p>{label}</p>
                  </div>
                ))}
              </div>

              <h3>Applications by Vacancy</h3>
              {summary.by_vacancy.map(v => (
                <p key={v.position}>
                  {v.position}: <strong>{v.total}</strong>
                </p>
              ))}

              <h3>Applications by Channel</h3>
              <p>Website: {summary.by_channel.WEB}</p>
              <p>Mobile: {summary.by_channel.MOBILE}</p>
            </>
          )}

          <h3>Application Records</h3>

          <div style={{ overflowX: "auto" }}>
            <table width="100%" cellPadding="10">
              <thead>
                <tr>
                  <th align="left">Applicant</th>
                  <th align="left">Email</th>
                  <th align="left">Position</th>
                  <th align="left">Source</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(a => (
                  <tr key={a.id}>
                    <td>{a.applicant_name}</td>
                    <td>{a.applicant_email}</td>
                    <td>{a.position}</td>
                    <td>{a.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button style={styles.button} onClick={loadAdmin}>
            Refresh Dashboard
          </button>
        </section>
      )}

      <footer style={{ marginTop: "40px", color: "#64748b" }}>
        <hr />
        <p>MultiRecruit © 2026</p>
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
