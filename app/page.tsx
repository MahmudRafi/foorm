"use client";

import { useState, FormEvent } from "react";

const EVENT_CHOICES = [
  "Annual Science Fair",
  "Inter-School Debate",
  "Coding Hackathon",
  "Cultural Night",
  "Volunteer Setup Team",
];

export default function HomePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [choice, setChoice] = useState(EVENT_CHOICES[0]);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    if (!name.trim() || !email.trim() || !choice.trim() || !message.trim()) {
      setError("Please fill out all required fields before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          choice: choice.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit your response.");
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setChoice(EVENT_CHOICES[0]);
      setMessage("");
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <h1>School Event Registration</h1>
      <p className="subtitle">
        Fill out the form below. Your response is saved to Google Sheets and summarized by AI.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {submitted && (
        <div className="alert alert-success">
          Thank you! Your registration has been recorded.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Full Name *</label>
          <input
            id="name"
            type="text"
            required
            placeholder="e.g., Alex Rivera"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="email">Email Address *</label>
          <input
            id="email"
            type="email"
            required
            placeholder="alex@school.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="choice">Event Track / Choice *</label>
          <select
            id="choice"
            value={choice}
            onChange={(e) => setChoice(e.target.value)}
          >
            {EVENT_CHOICES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="message">Message / Notes *</label>
          <textarea
            id="message"
            rows={5}
            required
            placeholder="Share any questions, dietary notes, or team details..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Registration"}
        </button>
      </form>
    </div>
  );
}
