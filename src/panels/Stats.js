// src/panels/Stats.js
import React, { useEffect, useState } from "react";
import { safeGet } from "../utils/storage";

export default function Stats() {
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classArms, setClassArms] = useState([]);

  useEffect(() => {
    setStudents(safeGet("ep_students", []));
    setExams(safeGet("ep_scheduledExams", []));
    setResults(safeGet("ep_results", []));
    setClasses(safeGet("ep_classes", []));
    setClassArms(safeGet("ep_classArms", []));
  }, []);

  const classStats = classes.map(cls => {
    const arms = classArms.filter(ca => ca.class === cls).map(ca => ca.arm);
    const studentsInClass = students.filter(s => s.class === cls);
    const armsData = arms.map(arm => {
      const studentsInArm = studentsInClass.filter(s => s.arm === arm);
      const scores = studentsInArm.map(s => {
        const studentResults = results.filter(r => r.studentId === s.id);
        const total = studentResults.reduce((sum, r) => sum + (r.score || 0), 0);
        const avg = studentResults.length ? Math.round(total / studentResults.length) : 0;
        return avg;
      });
      const armAvg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      return { arm, studentCount: studentsInArm.length, avgScore: armAvg };
    });
    return { cls, studentCount: studentsInClass.length, arms: armsData };
  });

  return (
    <div className="card">
      <h3>Statistics Panel</h3>

      {classes.length === 0 ? (
        <p>No classes found</p>
      ) : (
        <div>
          {classStats.map(c => (
            <div key={c.cls} className="card-compact mb12">
              <strong>Class: {c.cls}</strong> — Total Students: {c.studentCount}
              {c.arms.length > 0 ? (
                <ul>
                  {c.arms.map(a => (
                    <li key={a.arm}>
                      Arm: {a.arm} | Students: {a.studentCount} | Avg Score: {a.avgScore}
                    </li>
                  ))}
                </ul>
              ) : <p>No arms defined</p>}
            </div>
          ))}
        </div>
      )}

      <h4>Exams Overview</h4>
      {exams.length === 0 ? <p>No scheduled exams</p> : (
        <ul>
          {exams.map(ex => (
            <li key={ex.id}>
              {ex.title} | {ex.class}/{ex.arm} | {ex.scheduledStart} → {ex.scheduledEnd}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
