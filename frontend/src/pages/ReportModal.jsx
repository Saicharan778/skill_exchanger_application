import { useState } from "react";
import { X, Flag } from "lucide-react";
import { reportApi } from "../services/api";

const reportCategories = [
  { value: "HARASSMENT", label: "Harassment" },
  { value: "ABUSIVE_BEHAVIOUR", label: "Abusive Behaviour" },
  { value: "SPAM", label: "Spam" },
  { value: "FAKE_PROFILE", label: "Fake Profile" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate Content" },
  { value: "FRAUD", label: "Fraud" },
  { value: "SESSION_MISCONDUCT", label: "Session Misconduct" },
  { value: "OTHER", label: "Other" },
];

export default function ReportModal({ targetType, targetId, onClose, onSuccess }) {
  const [category, setCategory] = useState("OTHER");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const targetLabel =
    targetType === "USER"
      ? "user"
      : targetType === "REVIEW"
        ? "review"
        : "session";

  const submit = async (event) => {
    event.preventDefault();
    if (!targetId || submitting) return;

    setSubmitting(true);
    setError("");
    try {
      await reportApi.create({
        targetType,
        targetId,
        category,
        description: description.trim(),
      });
      onSuccess?.("Report submitted successfully.");
      onClose?.();
    } catch (err) {
      setError(err?.message || "Unable to submit your report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose?.();
      }}
    >
      <form
        className="modal-card stack-form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        onSubmit={submit}
      >
        <div className="panel-heading">
          <h2 id="report-modal-title">
            <Flag size={18} /> Report {targetLabel}
          </h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close report dialog"
          >
            <X size={17} />
          </button>
        </div>

        <p>
          Tell us why you are reporting this {targetLabel}. Reports are reviewed
          by the moderation team.
        </p>

        <label>
          Reason
          <select
            required
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {reportCategories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Additional details
          <textarea
            required
            minLength={5}
            maxLength={1000}
            placeholder="Describe what happened (at least 5 characters)…"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        {error && <div className="alert error">{error}</div>}

        <div className="button-row">
          <button
            type="button"
            className="button ghost"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button primary"
            disabled={submitting || !targetId || description.trim().length < 5}
          >
            <Flag size={15} />
            {submitting ? "Submitting…" : "Submit report"}
          </button>
        </div>
      </form>
    </div>
  );
}
