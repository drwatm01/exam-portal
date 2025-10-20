// src/panels/SuperAdminPage.js
import React, { useEffect, useState } from "react";
import { dbGet, dbSave, dbDelete } from "../utils/storage";
import UsersPanel from "./UsersPanel"; // Keep file as UserPanel.jsx
import ClassArmsPanel from "./ClassArmsPanel";
import RealTimeView from "./RealTimeView";
import SiteSettings from "./SiteSettings";
import Stats from "./Stats";
import "./SuperAdminPage.css"; // Make sure file name matches exactly

export default function SuperAdminPage() {
  const [currentTab, setCurrentTab] = useState("Users");
  const [superAdmin, setSuperAdmin] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [guests, setGuests] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classArms, setClassArms] = useState([]);
  const [teacherExams, setTeacherExams] = useState([]);
  const [scheduledExams, setScheduledExams] = useState([]);
  const [selectedExamCode, setSelectedExamCode] = useState("");
  const [selectedClassArm, setSelectedClassArm] = useState(null);
  const [examStart, setExamStart] = useState("");
  const [examEnd, setExamEnd] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      try {
        setLoading(true);
        const currentUser = await dbGet("current_user");
        if (!active) return;
        setSuperAdmin(currentUser || null);

        const [users, cls, arms, exams, scheduled] = await Promise.all([
          dbGet("users"),
          dbGet("classes"),
          dbGet("class_arms"),
          dbGet("exams"),
          dbGet("scheduled_exams"),
        ]);
        if (!active) return;

        setAdmins(users?.filter(u => u.role === "Admin") || []);
        setTeachers(users?.filter(u => u.role === "Teacher") || []);
        setStudents(users?.filter(u => u.role === "Student") || []);
        setGuests(users?.filter(u => u.role === "Guest") || []);

        setClasses(cls || []);
        setClassArms(arms || []);
        setTeacherExams(exams || []);
        setScheduledExams(scheduled || []);
      } catch (err) {
        console.error("❌ Error loading admin data:", err);
        alert("Failed to load data from server. Check backend connection.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAll();
    return () => (active = false);
  }, []);

  const addClass = async (name) => {
    const trimmed = name.trim();
    if (!trimmed) return alert("Enter a valid class name.");
    if (classes.some(c => c.class_name.toLowerCase() === trimmed.toLowerCase()))
      return alert("Class already exists.");

    try {
      await dbSave("classes", { class_name: trimmed });
      const refreshed = await dbGet("classes");
      setClasses(refreshed || []);
    } catch (err) {
      console.error("❌ addClass error:", err);
      alert("Failed to add class.");
    }
  };

  const deleteClass = async (id) => {
    if (!window.confirm("Delete this class?")) return;
    try {
      await dbDelete("classes", id);
      const refreshed = await dbGet("classes");
      setClasses(refreshed || []);
    } catch (err) {
      console.error("❌ deleteClass error:", err);
      alert("Failed to delete class.");
    }
  };

  const scheduleExam = async () => {
    if (!selectedExamCode) return alert("Choose an exam to schedule.");
    if (!selectedClassArm) return alert("Choose class + arm.");
    if (!examStart) return alert("Choose a start date.");
    if (examEnd && new Date(examStart) > new Date(examEnd))
      return alert("Start date cannot be after end date.");

    const duplicate = scheduledExams.some(se =>
      se.examCode === selectedExamCode &&
      se.class_name === selectedClassArm.class_name &&
      se.arm_name === selectedClassArm.arm_name
    );
    if (duplicate) return alert("Exam already scheduled for this class and arm.");

    try {
      await dbSave("scheduled_exams", {
        examCode: selectedExamCode,
        class_name: selectedClassArm.class_name,
        arm_name: selectedClassArm.arm_name,
        scheduledStart: examStart,
        scheduledEnd: examEnd || null,
      });
      const refreshed = await dbGet("scheduled_exams");
      setScheduledExams(refreshed || []);
      setSelectedExamCode("");
      setSelectedClassArm(null);
      setExamStart("");
      setExamEnd("");
      alert("Exam scheduled successfully.");
    } catch (err) {
      console.error("❌ scheduleExam error:", err);
      alert("Failed to schedule exam.");
    }
  };

  const deleteScheduledExam = async (id) => {
    if (!window.confirm("Delete this scheduled exam?")) return;
    try {
      await dbDelete("scheduled_exams", id);
      const refreshed = await dbGet("scheduled_exams");
      setScheduledExams(refreshed || []);
    } catch (err) {
      console.error("❌ deleteScheduledExam error:", err);
      alert("Failed to delete scheduled exam.");
    }
  };

  if (loading) return (
    <div className="superadmin-page">
      <div className="loading">Loading Super Admin Panel...</div>
    </div>
  );

  return (
    <div className="superadmin-page">
      <aside className="sidebar">
        <div className="brand">
          <h2>Exam Portal — SuperAdmin</h2>
          {superAdmin && <div className="logged-name">Hi, {superAdmin.name}</div>}
        </div>
        <div className="tab-bar">
          {["Users", "Classes", "Class Arms", "Exams", "Stats", "Realtime", "Site Settings"].map(tab => (
            <button
              key={tab}
              className={`tab-btn ${currentTab === tab ? "active" : ""}`}
              onClick={() => setCurrentTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </aside>

      <main className="content">
        {currentTab === "Users" && (
          <UsersPanel
            admins={admins} setAdmins={setAdmins}
            teachers={teachers} setTeachers={setTeachers}
            students={students} setStudents={setStudents}
            guests={guests} setGuests={setGuests}
          />
        )}
        {currentTab === "Classes" && (
          <div>
            <h3>Manage Classes</h3>
            <div className="form-row">
              <input
                className="input"
                placeholder="New Class Name"
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    addClass(e.target.value);
                    e.target.value = "";
                  }
                }}
              />
            </div>
            <ul>
              {classes.length === 0 ? <li>No classes yet</li> :
                classes.map(c => (
                  <li key={c.id}>
                    {c.class_name}
                    <button className="btn small danger" onClick={() => deleteClass(c.id)}>Remove</button>
                  </li>
                ))
              }
            </ul>
          </div>
        )}
        {currentTab === "Class Arms" && (
          <ClassArmsPanel
            classes={classes}
            classArms={classArms}
            setClassArms={setClassArms}
            students={students}
            setStudents={setStudents}
          />
        )}
        {currentTab === "Exams" && (
          <div>
            <h3>Schedule Teacher Exams</h3>
            <div className="form-row">
              <select value={selectedExamCode} onChange={e => setSelectedExamCode(e.target.value)}>
                <option value="">Select Exam</option>
                {teacherExams.map(ex => <option key={ex.id} value={ex.examCode}>{ex.title} | {ex.examCode}</option>)}
              </select>
              <select value={selectedClassArm ? JSON.stringify(selectedClassArm) : ""} onChange={e => setSelectedClassArm(JSON.parse(e.target.value))}>
                <option value="">Select Class + Arm</option>
                {classArms.map(ca => <option key={`${ca.class_name}-${ca.arm_name}`} value={JSON.stringify(ca)}>{ca.class_name} — {ca.arm_name}</option>)}
              </select>
              <input type="date" value={examStart} onChange={e => setExamStart(e.target.value)} />
              <input type="date" value={examEnd} onChange={e => setExamEnd(e.target.value)} />
              <button className="btn" onClick={scheduleExam}>Schedule</button>
            </div>

            <h4>Scheduled Exams</h4>
            <ul>
              {scheduledExams.length === 0 ? <li>No scheduled exams</li> :
                scheduledExams.map(se => (
                  <li key={se.id}>
                    {se.examCode} | {se.class_name} — {se.arm_name} | {se.scheduledStart} → {se.scheduledEnd || "—"}
                    <button className="btn small danger" onClick={() => deleteScheduledExam(se.id)}>Delete</button>
                  </li>
                ))
              }
            </ul>
          </div>
        )}
        {currentTab === "Stats" && <Stats />}
        {currentTab === "Realtime" && <RealTimeView />}
        {currentTab === "Site Settings" && <SiteSettings />}
      </main>
    </div>
  );
}
