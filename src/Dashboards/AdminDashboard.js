// src/Dashboards/AdminDashboard.js
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import { dbGet, dbSave, dbDelete } from "../utils/storage";
import RealtimeView from "../panels/RealTimeView";
import Stats from "../panels/Stats";
import ExamsPanel from "../panels/ExamsPanel";
import "../panels/SuperAdminPage.css";

// ✅ move helper here (outside component)
const dbUpdate = async (table, id, data) => {
  try {
    const all = (await dbGet(table)) || [];
    const updated = all.map(item =>
      item.id === id ? { ...item, ...data } : item
    );
    await dbSave(table, updated);
    return true;
  } catch (err) {
    console.error("dbUpdate error:", err);
    return false;
  }
};

export default function AdminDashboard({ user, onLogout }) {
  const [currentTab, setCurrentTab] = useState("Students");

  // Users
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);

  // Classes & Arms
  const [classes, setClasses] = useState([]);
  const [classArms, setClassArms] = useState([]);

  // Exams
  const [teacherExams, setTeacherExams] = useState([]);
  const [scheduledExams, setScheduledExams] = useState([]);

  // Load from mock DB
  useEffect(() => {
    async function loadData() {
      setTeachers((await dbGet("teachers")) || []);
      setStudents((await dbGet("students")) || []);
      setClasses((await dbGet("classes")) || []);
      setClassArms((await dbGet("class_arms")) || []);
      setTeacherExams((await dbGet("teacher_exams")) || []);
      setScheduledExams((await dbGet("scheduled_exams")) || []);
    }
    loadData();
  }, []);

  // Student actions
  const deleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    await dbDelete("students", id);
    setStudents(students.filter((s) => s.id !== id));
  };

  const updateStudentName = async (id, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return alert("Name cannot be empty");
    await dbUpdate("students", id, { name: trimmed });
    setStudents(
      students.map((s) => (s.id === id ? { ...s, name: trimmed } : s))
    );
  };

  const addStudent = async (newStudent) => {
    const saved = await dbSave("students", newStudent);
    setStudents([...students, saved]);
  };

  const tabs = ["Students", "Teachers", "Exams", "Stats", "Realtime"];

  return (
    <div className="container">
      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="brand">Exam Portal — Admin</div>
          <div className="tab-bar">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${currentTab === tab ? "active" : ""}`}
                onClick={() => setCurrentTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <button className="btn logout" onClick={onLogout}>
            Logout
          </button>
        </aside>

        <main className="content">
          <div className="tab-content">
            {/* Students */}
            {currentTab === "Students" && (
              <div className="card">
                <h3>Students</h3>
                {students.length === 0 ? (
                  <p>No students registered.</p>
                ) : (
                  <ul className="list">
                    {students.map((s) => (
                      <EditableStudent
                        key={s.id}
                        student={s}
                        deleteStudent={deleteStudent}
                        updateStudentName={updateStudentName}
                      />
                    ))}
                  </ul>
                )}
                <AddStudentForm
                  classes={classes}
                  classArms={classArms}
                  addStudent={addStudent}
                />
              </div>
            )}

            {/* Teachers */}
            {currentTab === "Teachers" && (
              <div className="card">
                <h3>Teachers</h3>
                {teachers.length === 0 ? (
                  <p>No teachers registered.</p>
                ) : (
                  <ul className="list">
                    {teachers.map((t) => (
                      <li key={t.id}>{t.name}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Exams */}
            {currentTab === "Exams" && (
              <div className="card">
                <h3>Schedule Exams</h3>
                <ExamsPanel
                  teacherExams={teacherExams}
                  scheduledExams={scheduledExams}
                  classes={classes}
                  classArms={classArms}
                  setScheduledExams={setScheduledExams}
                />
              </div>
            )}

            {/* Stats */}
            {currentTab === "Stats" && <Stats />}

            {/* Realtime */}
            {currentTab === "Realtime" && <RealtimeView />}
          </div>
        </main>
      </div>
    </div>
  );
}

// Editable student
function EditableStudent({ student, deleteStudent, updateStudentName }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(student.name);

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      updateStudentName(student.id, name);
      setIsEditing(false);
    }
  };

  return (
    <li>
      {isEditing ? (
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyPress}
          onBlur={() => setIsEditing(false)}
          autoFocus
        />
      ) : (
        <>
          {student.name} — {student.class} {student.arm}
          <button
            className="btn small"
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
        </>
      )}
      <button
        className="btn small danger"
        onClick={() => deleteStudent(student.id)}
      >
        Delete
      </button>
    </li>
  );
}

// Add student form
function AddStudentForm({ classes, classArms, addStudent }) {
  const [name, setName] = useState("");
  const [cls, setCls] = useState("");
  const [arm, setArm] = useState("");

  const handleAdd = () => {
    if (!name || !cls || !arm) return alert("Fill all fields");
    const newStudent = {
      id: Date.now(),
      name: name.trim(),
      class: cls,
      arm,
      code: "STU-" + Date.now(),
    };
    addStudent(newStudent);
    setName("");
    setCls("");
    setArm("");
  };

  return (
    <div className="form-row">
      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <select value={cls} onChange={(e) => setCls(e.target.value)}>
        <option value="">Select Class</option>
        {classes.map((c) => (
          <option key={c.class_name || c} value={c.class_name || c}>
            {c.class_name || c}
          </option>
        ))}
      </select>
      <select value={arm} onChange={(e) => setArm(e.target.value)}>
        <option value="">Select Arm</option>
        {classArms.map((ca) => (
          <option
            key={`${ca.class_name || ca.class}-${ca.arm_name || ca.arm}`}
            value={ca.arm_name || ca.arm}
          >
            {ca.arm_name || ca.arm}
          </option>
        ))}
      </select>
      <button className="btn" onClick={handleAdd}>
        Add Student
      </button>
    </div>
  );
}
