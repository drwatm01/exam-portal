import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

export default function Login({ onLogin }) {
  const [codeOrExam, setCodeOrExam] = useState("");
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [studentArm, setStudentArm] = useState("");
  const [needsStudentFields, setNeedsStudentFields] = useState(false);
  const [detectedRole, setDetectedRole] = useState("");

  // 🔍 Detect code type automatically when user types
  useEffect(() => {
    if (!codeOrExam.trim()) {
      setNeedsStudentFields(false);
      setDetectedRole("");
      return;
    }

    const trimmed = codeOrExam.trim();

    // Check backend for role type
    async function detectRole() {
      try {
        const res = await fetch(`https://examtime.gt.tc/backend/getData.php?detect=${trimmed}`);
        const data = await res.json();

        if (data.success) {
          if (data.role === "Exam") {
            setNeedsStudentFields(true);
            setDetectedRole("Detected: Exam Code — Register as Student");
          } else {
            setNeedsStudentFields(false);
            setDetectedRole(`Detected: ${data.role} Code`);
          }
        } else {
          setNeedsStudentFields(false);
          setDetectedRole("Code not recognized");
        }
      } catch (err) {
        console.error("Detection error:", err);
        setDetectedRole("Connection error");
      }
    }

    detectRole();
  }, [codeOrExam]);

  // 🧠 Attempt login or registration
  const attemptLogin = async () => {
    const trimmed = codeOrExam.trim();
    if (!trimmed) return alert("Enter your code or exam code");

    try {
      // Step 1: Try logging in existing users
      const res = await fetch("https://examtime.gt.tc/backend/getData.php?table=users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });

      const data = await res.json();

      if (data.success && data.user) {
        return onLogin(data.user);
      }

      // Step 2: Handle new student registration via exam code
      const examCheck = await fetch("https://examtime.gt.tc/backend/getData.php?table=exams");
      const examData = await examCheck.json();
      const exam = examData.data?.find((e) => e.examCode === trimmed);

      if (!exam) return alert("Code not recognized");

      if (!name.trim() || !studentClass.trim() || !studentArm.trim()) {
        return alert("Provide Name, Class, and Arm to register");
      }

      // Step 3: Register student in DB
      const regRes = await fetch("https://examtime.gt.tc/backend/saveData.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: "students",
          name,
          class: studentClass,
          arm: studentArm,
          examCode: trimmed,
        }),
      });

      const regData = await regRes.json();

      if (regData.success && regData.user) {
        onLogin({ ...regData.user, role: "Student", loggedViaExamCode: true });
      } else {
        alert(regData.message || "Registration failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Server connection error");
    }
  };

  return (
    <div className="login-page">
      <h2>Login</h2>

      <input
        placeholder="Enter Login Code or Exam Code"
        value={codeOrExam}
        onChange={(e) => setCodeOrExam(e.target.value)}
      />

      {detectedRole && <p className="detected-role">{detectedRole}</p>}

      {needsStudentFields && (
        <>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="Class"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
          />
          <input
            placeholder="Arm"
            value={studentArm}
            onChange={(e) => setStudentArm(e.target.value)}
          />
        </>
      )}

      <button onClick={attemptLogin}>Login</button>
    </div>
  );
}

Login.propTypes = {
  onLogin: PropTypes.func.isRequired,
};
