/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import "../panels/SuperAdminPage.css";
import RealTimeView from "../panels/RealTimeView";
import Stats from "../panels/Stats";
import ResultsPanel from "../panels/ExamsPanel";
import { dbGet, dbSave, dbDelete } from "../utils/storage";

export default function TeacherDashboard({ user, onLogout }) {
  const [currentTab, setCurrentTab] = useState("Exams");
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classArms, setClassArms] = useState([]);
  const [results, setResults] = useState([]);

  const [title, setTitle] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedArms, setSelectedArms] = useState([]);

  // ✅ Load from MySQL via PHP backend
  useEffect(() => {
    async function loadData() {
      try {
        const [examData, cls, arms, res] = await Promise.all([
          dbGet("exams"),
          dbGet("classes"),
          dbGet("class_arms"),
          dbGet("results"),
        ]);
        setExams(examData || []);
        setClasses(cls || []);
        setClassArms(arms || []);
        setResults(res || []);
      } catch (err) {
        console.error("Error loading data:", err);
      }
    }
    loadData();
  }, []);

  // ✅ Toggle selected arms
  const toggleArm = (arm) =>
    setSelectedArms((prev) =>
      prev.includes(arm) ? prev.filter((a) => a !== arm) : [...prev, arm]
    );

  // ✅ Generate unique exam code
  const generateExamCode = () => "EX-" + Math.floor(100000 + Math.random() * 900000);

  // ✅ Save new exam to MySQL
  const saveExam = async () => {
    if (!title || !selectedClass || selectedArms.length === 0) {
      alert("Please complete all fields before saving.");
      return;
    }

    const newExam = {
      title,
      exam_code: generateExamCode(),
      class_name: selectedClass,
      arms: JSON.stringify(selectedArms),
      teacher: user?.username || "Unknown",
      created_at: new Date().toISOString(),
    };

    try {
      const res = await dbSave("exams", newExam);
      if (res?.success) {
        setExams((prev) => [...prev, { ...newExam, id: res.insertId }]);
        setTitle("");
        setSelectedClass("");
        setSelectedArms([]);
        alert("Exam saved successfully!");
      } else {
        alert("Failed to save exam.");
      }
    } catch (err) {
      console.error("Save exam error:", err);
    }
  };

  // ✅ Delete exam from MySQL
  const deleteExam = async (id) => {
    if (!window.confirm("Are you sure you want to delete this exam?")) return;
    try {
      const res = await dbDelete("exams", id);
      if (res?.success) {
        setExams((prev) => prev.filter((e) => e.id !== id));
        alert("Exam deleted successfully!");
      } else {
        alert("Failed to delete exam.");
      }
    } catch (err) {
      console.error("Delete exam error:", err);
    }
  };

  return (
    <div className="container teacher-dashboard">
      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="brand">Exam Portal — Teacher</div>

          <div className="tab-bar">
            {["Exams", "Realtime", "Stats", "Results"].map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${currentTab === tab ? "active" : ""}`}
                onClick={() => setCurrentTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <button className="btn logout-btn" onClick={onLogout}>
            Logout
          </button>
        </aside>

        <main className="content">
          {currentTab === "Exams" && (
            <ExamManager
              title={title}
              setTitle={setTitle}
              selectedClass={selectedClass}
              setSelectedClass={setSelectedClass}
              selectedArms={selectedArms}
              toggleArm={toggleArm}
              classes={classes}
              classArms={classArms}
              saveExam={saveExam}
              exams={exams}
              deleteExam={deleteExam}
            />
          )}
          {currentTab === "Realtime" && <RealTimeView />}
          {currentTab === "Stats" && <Stats />}
          {currentTab === "Results" && <ResultsPanel results={results} />}
        </main>
      </div>
    </div>
  );
}

// ✅ Modularized ExamManager
function ExamManager({
  title,
  setTitle,
  selectedClass,
  setSelectedClass,
  selectedArms,
  toggleArm,
  classes,
  classArms,
  saveExam,
  exams,
  deleteExam,
}) {
  return (
    <div className="card">
      <h3>Create New Exam</h3>

      <div className="flex-wrap-gap mb8">
        <input
          placeholder="Exam Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w240"
        />

        <select
          value={selectedClass}
          onChange={(e) => {
            setSelectedClass(e.target.value);
            toggleArm([]); // Reset selected arms
          }}
          className="w140"
        >
          <option value="">Select Class</option>
          {classes.map((c) => (
            <option key={c.id || c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <button className="btn" onClick={saveExam}>
          Save Exam
        </button>
      </div>

      {selectedClass && (
        <div className="mb8">
          {classArms
            .filter((ca) => ca.class_name === selectedClass)
            .map((ca) => (
              <label key={ca.arm} className="mr10">
                <input
                  type="checkbox"
                  checked={selectedArms.includes(ca.arm)}
                  onChange={() => toggleArm(ca.arm)}
                />
                {ca.arm}
              </label>
            ))}
        </div>
      )}

      <h4>My Exams</h4>
      {exams.length === 0 ? (
        <p>No exams created yet.</p>
      ) : (
        <ul>
          {exams.map((exam) => (
            <li key={exam.id} className="exam-item">
              <div>
                <strong>{exam.title}</strong> — {exam.class_name} (
                {JSON.parse(exam.arms || "[]").join(", ")})
              </div>
              <button
                className="btn small danger mt6"
                onClick={() => deleteExam(exam.id)}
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
