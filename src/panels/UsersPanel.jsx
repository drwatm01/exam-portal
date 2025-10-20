// src/panels/UsersPanel.jsx
import React, { useState } from "react";
import PropTypes from "prop-types";
import { safeGet, safeSet } from "../utils/storage";

export default function UsersPanel({ 
  admins, setAdmins,
  teachers, setTeachers,
  students, setStudents,
  guests, setGuests
}) {
  const [openSections, setOpenSections] = useState({
    admins: true,
    teachers: true,
    students: true,
    guests: true,
  });

  const [newUserInputs, setNewUserInputs] = useState({
    admins: { name: "" },
    teachers: { name: "" },
    students: { name: "", class: "", arm: "" },
    guests: { name: "" },
  });

  const [editingUser, setEditingUser] = useState({ type: null, id: null });

  const toggleSection = (section) => 
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));

  const generateShortCode = (type) => {
    const prefixMap = { students: "STU", teachers: "TEA", admins: "ADM" };
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let suffix = "";
    for (let i = 0; i < 3; i++) suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    return `${prefixMap[type]}-${suffix}`;
  };

  const addUser = (type) => {
    const input = newUserInputs[type];
    if (!input.name.trim()) return alert("Fill all required fields");

    let newUser;
    if (type === "students") {
      if (!input.class.trim() || !input.arm.trim()) return alert("Student must have Class and Arm");
      const classArms = safeGet("ep_classArms", []);
      if (!classArms.some(ca => ca.class===input.class && ca.arm===input.arm))
        return alert(`Class "${input.class}" with Arm "${input.arm}" does not exist`);
      newUser = { ...input, code: generateShortCode(type), id: Date.now() };
    } else {
      newUser = { ...input, code: generateShortCode(type), id: Date.now() };
    }

    const setterMap = { admins:setAdmins, teachers:setTeachers, students:setStudents, guests:setGuests };
    setterMap[type](prev => {
      const updated = [...prev, newUser];
      safeSet(`ep_${type}`, updated);
      return updated;
    });

    setNewUserInputs(prev => ({ ...prev, [type]: Object.fromEntries(Object.keys(prev[type]).map(k => [k,""])) }));
  };

  const deleteUser = (type, id) => {
    const setterMap = { admins:setAdmins, teachers:setTeachers, students:setStudents, guests:setGuests };
    setterMap[type](prev => {
      const updated = prev.filter(u => u.id!==id);
      safeSet(`ep_${type}`, updated);
      return updated;
    });
  };

  const resetLoginCode = (type, id) => {
    const setterMap = { teachers:setTeachers, students:setStudents };
    setterMap[type](prev => {
      const updated = prev.map(u => u.id===id ? { ...u, code: generateShortCode(type) } : u);
      safeSet(`ep_${type}`, updated);
      return updated;
    });
    alert("Login code reset successfully!");
  };

  const startEdit = (type, id) => {
    setEditingUser({ type, id });
    if (type === "teachers") {
      const user = teachers.find(t => t.id === id);
      if (user) setNewUserInputs(prev => ({ ...prev, teachers:{ name: user.name } }));
    }
  };

  const saveEdit = () => {
    const { type, id } = editingUser;
    if(!type || !id) return;
    setTeachers(prev => {
      const updated = prev.map(t => t.id===id ? { ...t, name: newUserInputs.teachers.name } : t);
      safeSet("ep_teachers", updated);
      return updated;
    });
    setEditingUser({ type:null, id:null });
    setNewUserInputs(prev=>({...prev, teachers:{ name:"" }}));
  };

  const renderTable = (data, type) => {
    if (!data || data.length === 0) return <p className="small-muted">No entries</p>;
    const columns = Object.keys(newUserInputs[type]).map(f => f.charAt(0).toUpperCase()+f.slice(1)).concat(["Code"]);
    return (
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(c => <th key={c}>{c}</th>)}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(item => (
            <tr key={item.id}>
              {columns.map(c => {
                const key = c.toLowerCase();
                return <td key={c}>{item[key] || (key==="code"?item.code:"")}</td>
              })}
              <td>
                {["teachers","students"].includes(type) && (
                  <button className="btn small warning" onClick={() => resetLoginCode(type, item.id)}>Reset Code</button>
                )}
                {type==="teachers" && <button className="btn small info" onClick={() => startEdit(type, item.id)}>Edit</button>}
                <button className="btn small danger" onClick={() => deleteUser(type, item.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const sections = { admins, teachers, students, guests };

  return (
    <div className="users-panel">
      {Object.entries(sections).map(([type, data]) => (
        <div key={type} className="user-section">
          <h3 onClick={()=>toggleSection(type)} className="clickable">
            {type.charAt(0).toUpperCase()+type.slice(1)} ({data.length}) {openSections[type] ? "▼":"▶"}
          </h3>
          {openSections[type] && <>
            <div className="form-row">
              {Object.keys(newUserInputs[type]).map(field => (
                <input 
                  key={field} 
                  placeholder={field.charAt(0).toUpperCase()+field.slice(1)} 
                  value={newUserInputs[type][field]} 
                  onChange={e => setNewUserInputs(prev => ({
                    ...prev,
                    [type]: { ...prev[type], [field]: e.target.value }
                  }))} 
                />
              ))}
              {editingUser.type===type ? <button className="btn" onClick={saveEdit}>Save</button> : <button className="btn" onClick={()=>addUser(type)}>Add</button>}
            </div>
            {renderTable(data, type)}
          </>}
        </div>
      ))}
    </div>
  );
}

UsersPanel.propTypes = {
  admins: PropTypes.array.isRequired,
  setAdmins: PropTypes.func.isRequired,
  teachers: PropTypes.array.isRequired,
  setTeachers: PropTypes.func.isRequired,
  students: PropTypes.array.isRequired,
  setStudents: PropTypes.func.isRequired,
  guests: PropTypes.array.isRequired,
  setGuests: PropTypes.func.isRequired,
};
