// src/panels/RealTimeView.js
import React, { useState, useEffect } from "react";
import ProgressBar from "./ProgressBar";
import { safeGet } from "../utils/storage";

export default function RealTimeView() {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    const load = () => setExams(safeGet("ep_scheduledExams", []));
    load();
    const interval = setInterval(load, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      {exams.length === 0 && <div className="small-muted">No exams found</div>}
      {exams.map(e => (
        <div key={`${e.examCode}-${e.class}-${e.arm}-${e.scheduledStart}`} className="card-compact mb8">
          <strong>{e.title}</strong>
          <div className="small-muted">Class: {e.class} — {e.arm}</div>
          <ul className="list">
            {(e.students || []).map(s => {
              const answered = Object.keys(s.answers || {}).length;
              const total = e.questions?.length || 0;
              const pct = total ? Math.round((answered / total) * 100) : 0;
              return (
                <li key={s.id}>
                  <div>{s.name}</div>
                  <div className="progress-wrap"><ProgressBar percent={pct} /></div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
