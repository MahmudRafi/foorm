"use client";

import { useState, FormEvent, useMemo } from "react";

interface Submission {
  date: string;
  name: string;
  email: string;
  choice: string;
  message: string;
  aiSummary: string;
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchSubmissions(authToken: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/submissions", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(res.status === 401 ? "Invalid password." : data.error || "Failed to load.");
        setToken(null);
        return;
      }
      setToken(authToken);
      setSubmissions(data.submissions || []);
    } catch {
      setError("Network error while loading submissions.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!password.trim()) {
      setError("Please enter the admin password.");
      return;
    }
    await fetchSubmissions(password.trim());
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter((row) =>
      [row.date, row.name, row.email, row.choice, row.message, row.aiSummary]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [submissions, search]);

  if (!token) {
    return (
      <div className="card login-box">
        <h1>Admin Login</h1>
        <p className="subtitle">Enter the admin password to view submissions.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Checking..." : "Unlock Admin Panel"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="admin-header">
        <div>
          <h1>Admin Panel</h1>
          <p className="subtitle" style={{ marginBottom: 0 }}>
            All submissions and AI summaries from Google Sheets.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span className="stat-badge">Total responses: {submissions.length}</span>
          <button type="button" onClick={() => fetchSubmissions(token)} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      <div className="field">
        <label htmlFor="search">Search responses</label>
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, choice, message, or AI summary..."
        />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Name</th>
              <th>Email</th>
              <th>Choice</th>
              <th>Message</th>
              <th>AI Summary</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "#5a6978" }}>
                  No matching responses found.
                </td>
              </tr>
            ) : (
              filtered.map((row, idx) => (
                <tr key={`${row.email}-${row.date}-${idx}`}>
                  <td>{row.date}</td>
                  <td>{row.name}</td>
                  <td>{row.email}</td>
                  <td>{row.choice}</td>
                  <td>{row.message}</td>
                  <td>{row.aiSummary}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
