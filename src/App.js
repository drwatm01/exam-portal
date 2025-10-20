// src/App.js
import React, { useEffect, useState } from "react";
import TopBar from "./components/TopBar";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import SuperAdminPage from "./panels/SuperAdminPage";
import AdminDashboard from "./Dashboards/AdminDashboard";
import TeacherDashboard from "./Dashboards/TeacherDashboard";
import StudentDashboard from "./Dashboards/StudentDashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [site, setSite] = useState({
    title: "Exam Portal",
    textColor: "#fff",
    bgColor: "#333",
    bgOpacity: 0.5,
  });
  const [loading, setLoading] = useState(true);

  // ✅ Fetch site settings from backend (MySQL)
  useEffect(() => {
    async function fetchSiteSettings() {
      try {
        const res = await fetch("https://examtime.gt.tc/backend/getData.php?table=site");
        const data = await res.json();

        if (data.success && data.data && data.data.length > 0) {
          setSite({
            title: data.data[0].title || "Exam Portal",
            textColor: data.data[0].textColor || "#fff",
            bgColor: data.data[0].bgColor || "#333",
            bgOpacity: parseFloat(data.data[0].bgOpacity) || 0.5,
          });
        }
      } catch (err) {
        console.error("Site settings fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchSiteSettings();
  }, []);

  // ✅ Login handler (verifies user from MySQL instead of localStorage)
  const handleLogin = async (credentials) => {
    try {
      const res = await fetch("https://examtime.gt.tc/backend/getData.php?table=users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
        localStorage.setItem("ep_session", JSON.stringify(data.user)); // still store session locally
      } else {
        alert(data.message || "Invalid login credentials");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Server connection error");
    }
  };

  // ✅ Auto-login from session
  useEffect(() => {
    const session = localStorage.getItem("ep_session");
    if (session) {
      setUser(JSON.parse(session));
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("ep_session");
  };

  // ✅ Choose dashboard by role
  const renderByRole = () => {
    if (!user) return <Login onLogin={handleLogin} />;

    switch (user.role) {
      case "SuperAdmin":
        return <SuperAdminPage user={user} onLogout={handleLogout} />;
      case "Admin":
        return <AdminDashboard user={user} onLogout={handleLogout} />;
      case "Teacher":
        return <TeacherDashboard user={user} onLogout={handleLogout} />;
      case "Student":
        return <StudentDashboard user={user} onLogout={handleLogout} />;
      default:
        return <Dashboard user={user} onLogout={handleLogout} />;
    }
  };

  if (loading) {
    return <div className="loading">Loading site data...</div>;
  }

  return (
    <div className="app-root">
      <TopBar user={user} onLogout={handleLogout} site={site} />
      <main className="main-container">{renderByRole()}</main>
    </div>
  );
}
