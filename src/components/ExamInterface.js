import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

export default function ExamInterface({ user, examCode, onExit }) {
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState(""); // "notStarted", "open", "ended", "notFound"
  const [index, setIndex] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(null);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  useEffect(() => {
    const exams = JSON.parse(localStorage.getItem("ep_teacherExams") || "[]");
    const myExam = exams.find((e) => e.examCode === examCode);
    if (!myExam) return setStatus("notFound");
    setExam(myExam);

    const now = new Date();
    const start = new Date(myExam.scheduledStart);
    const end = new Date(myExam.scheduledEnd);

    if (now < start) setStatus("notStarted");
    else if (now > end) setStatus("ended");
    else setStatus("open");

    try {
      const endTime = new Date(myExam.scheduledEnd).getTime();
      if (!isNaN(endTime)) {
        setTimeLeftMs(Math.max(0, endTime - Date.now()));
      }
    } catch (err) {
      console.warn("Exam time parse error:", err);
    }
  }, [examCode]);

  useEffect(() => {
    if (timeLeftMs === null) return;
    if (timeLeftMs <= 0) {
      if (!autoSubmitted) {
        setAutoSubmitted(true);
        saveResults();
        alert("Time's up — submitting your answers.");
        onExit();
      }
      return;
    }
    const t = setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev === null) return null;
        const next = prev - 1000;
        if (next <= 0) {
          if (!autoSubmitted) {
            setAutoSubmitted(true);
            saveResults();
            alert("Time's up — submitting your answers.");
            onExit();
          }
          clearInterval(t);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timeLeftMs, autoSubmitted]);

  const selectOption = (qId, value) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const goNext = () => {
    if (exam && index < exam.questions.length - 1) setIndex((i) => i + 1);
  };
  const goPrev = () => {
    if (exam && index > 0) setIndex((i) => i - 1);
  };
  const skipQ = () => {
    goNext();
  };

  const saveResults = () => {
    const results = JSON.parse(localStorage.getItem("ep_results") || "[]");
    const idx = results.findIndex(
      (r) => r.examCode === examCode && (r.studentCode === user.code || r.studentId === user.id)
    );

    if (idx !== -1) {
      results[idx].answers = answers;
    } else {
      results.push({ examCode, studentCode: user.code, studentId: user.id, answers, score: null });
    }
    localStorage.setItem("ep_results", JSON.stringify(results));
  };

  const handleSubmit = () => {
    saveResults();
    alert("Exam submitted successfully!");
    onExit();
  };

  const formatTimeLeft = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  if (status === "notFound") return <p>Exam not found.</p>;
  if (status === "notStarted")
    return <p>Exam not started yet. Starts at: {exam?.scheduledStart || "No exam time scheduled"}</p>;
  if (status === "ended")
    return <p>Exam has ended at: {exam?.scheduledEnd || "No exam time scheduled"}</p>;

  const q = exam.questions && exam.questions[index];

  if (showSummary) {
    return (
      <div className="exam-summary card">
        <h2>Summary</h2>
        <ul>
          {exam.questions.map((ques, i) => (
            <li key={ques.id} className="mb8">
              <strong>Q{i + 1}:</strong> {ques.text}
              <div>Your answer: {answers[ques.id] ?? "—"}</div>
            </li>
          ))}
        </ul>
        <div className="btn-row">
          <button className="btn" onClick={() => setShowSummary(false)}>
            Back
          </button>
          <button className="btn" onClick={handleSubmit}>
            Submit Exam
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="exam-interface card">
      <div className="exam-header">
        <h2>{exam.title}</h2>
        <div className="exam-meta">
          {exam.class} — {exam.arm} | {exam.examCode}
        </div>
        {typeof timeLeftMs === "number" && exam.scheduledEnd ? (
          <div className={`exam-timer ${timeLeftMs > 0 ? "running" : ""}`}>
            {formatTimeLeft(timeLeftMs)}
          </div>
        ) : (
          <div className="exam-timer no-time">No exam time scheduled</div>
        )}
      </div>

      {/* Time progress bar */}
      <div className="progress-bar-container">
        <div className="progress-bar">
          <div
            className="progress-bar-fill"
            style={{
              width: `${
                (timeLeftMs /
                  (new Date(exam.scheduledEnd).getTime() -
                    new Date(exam.scheduledStart).getTime())) *
                100
              }%`,
            }}
          ></div>
        </div>
      </div>

      {/* Question Progress */}
      <div className="question-progress">
        <div className="small-muted">
          Question {index + 1} / {exam.questions.length}
        </div>
        <div className="progress-bar">
          <div
            className="progress-bar-fill"
            style={{ width: `${(index / exam.questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Question Section */}
      <div className="exam-question">
        <div className="question-text">{q?.text}</div>
        <div className="question-options">
          {q?.options.map((opt, i) => (
            <button
              key={i}
              className={`btn option-btn ${answers[q.id] === opt ? "selected" : ""}`}
              onClick={() => selectOption(q.id, opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="exam-controls">
        <button className="btn" onClick={goPrev} disabled={index === 0}>
          Previous
        </button>
        <button className="btn" onClick={skipQ}>
          Skip
        </button>
        {index === exam.questions.length - 1 ? (
          <button
            className="btn"
            onClick={() => {
              saveResults();
              setShowSummary(true);
            }}
          >
            Finish (View Summary)
          </button>
        ) : (
          <button className="btn" onClick={goNext}>
            Next
          </button>
        )}
        <button className="btn" onClick={() => setShowSummary(true)}>
          View Summary
        </button>
        <button className="btn" onClick={onExit}>
          Exit
        </button>
      </div>
    </div>
  );
}

ExamInterface.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    code: PropTypes.string,
  }).isRequired,
  examCode: PropTypes.string.isRequired,
  onExit: PropTypes.func.isRequired,
};
