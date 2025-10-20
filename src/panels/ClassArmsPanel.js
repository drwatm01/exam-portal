// src/panels/ClassArmsPanel.js
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { dbGet, dbSave, dbDelete } from "../utils/storage";

export default function ClassArmsPanel({
  classes = [],
  classArms = [],
  setClassArms,
  students = [],
  setStudents,
}) {
  const [selectedClass, setSelectedClass] = useState("");
  const [armInput, setArmInput] = useState("");

  // ✅ Load class arms from MySQL when mounted
  useEffect(() => {
    async function loadArms() {
      try {
        const data = await dbGet("class_arms");
        if (Array.isArray(data) && data.length > 0) {
          setClassArms(data);
        }
      } catch (err) {
        console.error("Error loading class arms:", err);
      }
    }
    loadArms();
  }, [setClassArms]);

  // ✅ Add new arm to MySQL
  const addArm = async () => {
    if (!selectedClass) return alert("Select a class first.");
    if (!armInput.trim()) return alert("Enter an arm name.");

    const newArm = { class_name: selectedClass, arm: armInput.trim() };

    // Check duplicates
    if (
      classArms.some(
        (ca) =>
          ca.class_name === newArm.class_name &&
          ca.arm.toLowerCase() === newArm.arm.toLowerCase()
      )
    ) {
      return alert("This class arm already exists!");
    }

    try {
      const res = await dbSave("class_arms", newArm);
      if (res?.success) {
        setClassArms((prev) => [...prev, { ...newArm, id: res.insertId }]);
        setArmInput("");
        alert("✅ Class arm added successfully!");
      } else {
        alert("❌ Failed to add class arm.");
      }
    } catch (err) {
      console.error("Add arm error:", err);
    }
  };

  // ✅ Remove class arm from MySQL
  const removeArm = async (armObj) => {
    if (!window.confirm(`Are you sure you want to remove ${armObj.arm}?`))
      return;

    try {
      const res = await dbDelete("class_arms", armObj.id);
      if (res?.success) {
        // Update UI
        const updated = classArms.filter((ca) => ca.id !== armObj.id);
        setClassArms(updated);

        // Reset students in that arm
        const updatedStudents = students.map((s) =>
          s.class_name === armObj.class_name && s.arm === armObj.arm
            ? { ...s, arm: "" }
            : s
        );
        setStudents(updatedStudents);

        alert("✅ Class arm removed successfully!");
      } else {
        alert("❌ Failed to remove class arm.");
      }
    } catch (err) {
      console.error("Remove arm error:", err);
    }
  };

  return (
    <div className="card">
      <h3>Class + Arms</h3>

      <div className="form-row">
        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
        >
          <option value="">Select Class</option>
          {classes.map((c) => (
            <option key={c.id || c.class_name || c.name} value={c.class_name || c.name || c}>
              {c.class_name || c.name || c}
            </option>
          ))}
        </select>

        <input
          className="input"
          placeholder="Enter Arm Name"
          value={armInput}
          onChange={(e) => setArmInput(e.target.value)}
        />
        <button className="btn" onClick={addArm}>
          Add
        </button>
      </div>

      <ul className="list">
        {classArms.length === 0 ? (
          <li>No class arms found.</li>
        ) : (
          classArms.map((ca) => (
            <li key={ca.id}>
              {ca.class_name} — {ca.arm}
              <button
                className="btn small danger"
                onClick={() => removeArm(ca)}
              >
                Remove
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

// ✅ Prop validation to fix ESLint warnings
ClassArmsPanel.propTypes = {
  classes: PropTypes.array.isRequired,
  classArms: PropTypes.array.isRequired,
  setClassArms: PropTypes.func.isRequired,
  students: PropTypes.array.isRequired,
  setStudents: PropTypes.func.isRequired,
};
