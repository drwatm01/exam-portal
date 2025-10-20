import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { dbGet, dbSave } from "../utils/storage";
import ExamInterface from "../components/ExamInterface";

export default function StudentDashboard({ user, onLogout }) {
  const [exams, setExams] = useState([]);
  const [registeredExams, setRegisteredExams] = useState([]);
  const [activeExam, setActiveExam] = useState(null);
  const [results, setResults] = useState([]);
  const [now, setNow] = useState(new Date());

  // ✅ Fetch all necessary data from MySQL
  useEffect(() => {
    async function loadData() {
      if (!user) return;

      const [allExams, allRegs, allResults] = await Promise.all([
        dbGet("teacher_exams"),
        dbGet("student_exams"),
        dbGet("results"),
      ]);

      setExams(allExams || []);
      const myExams = allRegs.filter(r => r.studentId === user.id || r.studentCode === user.code);
      setRegisteredExams(myExams);

      const myResults = allResults.filter(
        r => r.studentId === user.id || r.studentCode === user.code
      );
      setResults(myResults);

      // Auto-activate exam if ongoing
      const ongoing = allExams.find(e => {
        const start = new Date(e.scheduledStart);
        const end = new Date(e.scheduledEnd);
        return now >= start && now <= end;
      });
      if (ongoing) setActiveExam(ongoing.examCode);
    }

    loadData();
  }, [user]);

  const openExam = (examCode) => setActiveExam(examCode);
  const closeExam = () => setActiveExam(null);

  const registerForExam = async (exam) => {
    const exists = registeredExams.find(r => r.examCode === exam.examCode);
    if (exists) return alert("Already registered");

    const newReg = {
      studentId: user.id,
      studentCode: user.code,
      examCode: exam.examCode,
      answers: {},
    };

    await dbSave("student_exams", newReg);
    setRegisteredExams(prev => [...prev, newReg]);
    alert("Registered successfully!");
  };

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(t);
  }, []);

  if (activeExam) {
    return <ExamInterface user={user} examCode={activeExam} onExit={closeExam} />;
  }

  const buildCsv = (rows) => {
    if (!rows || rows.length === 0) return "";
    const headers = Object.keys(rows[0]);
    const csv = [headers.join(",")]
      .concat(rows.map(r => headers.map(h => `"${String(r[h] ?? "")}"`).join(",")))
      .join("\n");
    return csv;
  };

  const doDownload = (rows, filenameSuffix) => {
    if (!rows.length) return alert("No results to download");
    const csv = buildCsv(rows);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my_results_${filenameSuffix}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container">
      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="brand">Exam Portal — Student</div>
        </aside>

        <main className="content">
          <div className="card">
            <h3>Available Exams</h3>
            {exams.length === 0 ? (
              <p>No exams found.</p>
            ) : (
              exams.map(ex => {
                const registered = registeredExams.find(r => r.examCode === ex.examCode);
                const start = new Date(ex.scheduledStart);
                const end = new Date(ex.scheduledEnd);
                const open = now >= start && now <= end;

                return (
                  <div key={ex.examCode} className="card-compact mb12">
                    <strong>{ex.title}</strong> — {ex.class}/{ex.arm} | Code: {ex.examCode}
                    <div>Scheduled: {ex.scheduledStart} → {ex.scheduledEnd}</div>
                    {registered ? (
                      <div>
                        <p className="small-muted">Registered ✓ {open ? "— Open" : "— Not yet"}</p>
                        {open && (
                          <div className="flex-row" style={{ gap: 8, marginTop: 6 }}>
                            <button className="btn" onClick={() => openExam(ex.examCode)}>Take Exam</button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex-row" style={{ gap: 8, marginTop: 6 }}>
                        {open ? (
                          <button className="btn" onClick={() => { registerForExam(ex); openExam(ex.examCode); }}>Take Exam</button>
                        ) : (
                          <button className="btn" onClick={() => registerForExam(ex)}>Register</button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="card mt12">
            <h3>My Results</h3>
            {results.length === 0 ? (
              <p>You have no submitted results yet.</p>
            ) : (
              <div>
                <ul>
                  {results.map((r, i) => (
                    <li key={i} className="mb8">
                      <strong>{r.examTitle || r.examCode}</strong>
                      <div className="small-muted">Score: {r.score ?? "N/A"}</div>
                      <div className="small-muted">Answers: {JSON.stringify(r.answers || {})}</div>
                      <div className="mt6">
                        <button
                          className="btn small"
                          onClick={() => doDownload([r], `${r.examCode}_${user.id || user.code || "me"}`)}
                        >
                          Download
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="btn-row">
                  <button className="btn" onClick={() => doDownload(results, user.id || user.code || "me")}>
                    Download All Results (CSV)
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

StudentDashboard.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    code: PropTypes.string,
    role: PropTypes.string,
    examCode: PropTypes.string,
    class: PropTypes.string,
    arm: PropTypes.string,
  }).isRequired,
  onLogout: PropTypes.func,
};
