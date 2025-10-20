// src/components/Dashboard.js
import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import StudentDashboard from "../Dashboards/StudentDashboard";
import TeacherDashboard from "../Dashboards/TeacherDashboard";
import AdminDashboard from "../Dashboards/AdminDashboard";

export default function Dashboard({ user, onLogout }) {
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !user.id) {
      setError("No logged-in user found.");
      setLoading(false);
      return;
    }

    // Fetch user data from MySQL via backend
    const fetchUser = async () => {
      try {
        const res = await fetch(`/backend/getData.php?type=user&id=${user.id}`);
        const data = await res.json();

        if (data.success && data.user) {
          setDbUser(data.user);
        } else {
          setError("Failed to fetch user data from MySQL.");
        }
      } catch (err) {
        console.error("Error fetching user:", err);
        setError("Database connection or server error.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [user]);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!dbUser) return <div>No user data found.</div>;

  // Display dashboard based on role from MySQL
  switch (dbUser.role) {
    case "Student":
      return <StudentDashboard user={dbUser} onLogout={onLogout} />;
    case "Teacher":
      return <TeacherDashboard user={dbUser} onLogout={onLogout} />;
    case "Admin":
    case "SuperAdmin":
      return <AdminDashboard user={dbUser} onLogout={onLogout} />;
    default:
      return (
        <div>
          <h3>Welcome, {dbUser.name}</h3>
          <p>Your role: {dbUser.role}</p>
        </div>
      );
  }
}

Dashboard.propTypes = {
  user: PropTypes.object.isRequired,
  onLogout: PropTypes.func.isRequired,
};
