// src/panels/ExamPanel.js
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types"; // ✅ Added for prop validation
import { safeGet, safeSet } from "../utils/storage";

export default function ExamPanel({
  teacherExams = [],
  scheduledExams = [],
  classes = [],
  classArms = [],
  setScheduledExams,
}) {
  const [selectedExamCode, setSelectedExamCode] = useState("");
  const [selectedClassArm, setSelectedClassArm] = useState(null);
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");
  const [examStartTime, setExamStartTime] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");

  // ✅ Load saved scheduled exams on mount
  useEffect(() => {
    const saved = safeGet("ep_scheduledExams", []);
    if (saved.length && !scheduledExams.length) setScheduledExams(saved);
  }, []);

  // ✅ Auto-save scheduled exams whenever updated
  useEffect(() => {
    safeSet("ep_scheduledExams", scheduledExams);
  }, [scheduledExams]);

  // ✅ Schedule Exam Function
  const scheduleExam = () => {
    if (!selectedExamCode) return alert("Select an exam to schedule.");
    if (!selectedClassArm) return alert("Select class + arm.");
    if (!examStart) return alert("Choose a start date.");

    const examToSchedule = teacherExams.find(
      (e) => e.examCode === selectedExamCode
    );
    if (!examToSchedule) return alert("Invalid exam selected.");

    let startIso = examStart;
    if (examStartTime) startIso += `T${examStartTime}:00`;

    let endIso = examEnd;
    if (durationMinutes && !isNaN(Number(durationMinutes))) {
      const startMs = new Date(startIso).getTime();
      const endMs = startMs + Number(durationMinutes) * 60 * 1000;
      endIso = new Date(endMs).toISOString();
    }

    if (!endIso) return alert("Provide either an end date or a duration.");

    // Prevent duplicate scheduling
    const duplicate = scheduledExams.some(
      (se) =>
        se.examCode === selectedExamCode &&
        se.class === selectedClassArm.class &&
        se.arm === selectedClassArm.arm
    );
    if (duplicate)
      return alert("This exam is already scheduled for this class and arm.");

    const newSchedule = {
      ...examToSchedule,
      class: selectedClassArm.class,
      arm: selectedClassArm.arm,
      scheduledStart: startIso,
      scheduledEnd: endIso,
      id: Date.now(),
    };

    const updated = [...scheduledExams, newSchedule];
    setScheduledExams(updated);
    safeSet("ep_scheduledExams", updated);

    // Reset fields
    setSelectedExamCode("");
    setSelectedClassArm(null);
    setExamStart("");
    setExamEnd("");
    setExamStartTime("");
    setDurationMinutes("");

    alert(
      `✅ Exam "${newSchedule.title}" scheduled for ${newSchedule.class} ${newSchedule.arm}`
    );
  };

  // ✅ Delete scheduled exam
  const deleteScheduledExam = (id) => {
    if (!window.confirm("Delete this scheduled exam?")) return;
    const updated = scheduledExams.filter((e) => e.id !== id);
    setScheduledExams(updated);
    safeSet("ep_scheduledExams", updated);
  };

  return (
    <div className="card">
      <h3>Schedule Teacher Exams</h3>

      <div className="form-row">
        {/* Select Exam */}
        <select
          value={selectedExamCode}
          onChange={(e) => setSelectedExamCode(e.target.value)}
        >
          <option value="">Select Exam</option>
          {teacherExams.map((ex) => (
            <option key={ex.examCode} value={ex.examCode}>
              {ex.title} | {ex.examCode}
            </option>
          ))}
        </select>

        {/* Select Class + Arm */}
        <select
          value={selectedClassArm ? JSON.stringify(selectedClassArm) : ""}
          onChange={(e) => {
            if (!e.target.value) return setSelectedClassArm(null);
            try {
              setSelectedClassArm(JSON.parse(e.target.value));
            } catch {
              setSelectedClassArm(null);
            }
          }}
        >
          <option value="">Select Class + Arm</option>
          {classArms.map((ca) => (
            <option key={`${ca.class}-${ca.arm}`} value={JSON.stringify(ca)}>
              {ca.class} — {ca.arm}
            </option>
          ))}
        </select>

        {/* Date + Time + Duration */}
        <input
          type="date"
          value={examStart}
          onChange={(e) => setExamStart(e.target.value)}
        />
        <input
          type="time"
          value={examStartTime}
          onChange={(e) => setExamStartTime(e.target.value)}
        />
        <input
          type="date"
          value={examEnd}
          onChange={(e) => setExamEnd(e.target.value)}
          placeholder="Optional end date"
        />
        <input
          type="number"
          min="1"
          placeholder="Duration (minutes)"
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(e.target.value)}
        />
        <button className="btn" onClick={scheduleExam}>
          Schedule Exam
        </button>
      </div>

      <h4>Scheduled Exams</h4>
      {scheduledExams.length === 0 ? (
        <p>No exams scheduled</p>
      ) : (
        <ul>
          {scheduledExams.map((e) => (
            <li key={e.id}>
              <strong>{e.title}</strong> | {e.class} — {e.arm} <br />
              ⏰ {e.scheduledStart} → {e.scheduledEnd}
              <button
                className="btn small danger"
                onClick={() => deleteScheduledExam(e.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ✅ Add PropTypes for validation to remove ESLint warnings
ExamPanel.propTypes = {
  teacherExams: PropTypes.array.isRequired,
  scheduledExams: PropTypes.array.isRequired,
  classes: PropTypes.array.isRequired,
  classArms: PropTypes.array.isRequired,
  setScheduledExams: PropTypes.func.isRequired,
};
