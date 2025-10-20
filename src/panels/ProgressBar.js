// src/panels/ProgressBar.js
/* eslint-disable react/prop-types */
import React from "react";

export default function ProgressBar({ percent }) {
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${percent}%` }}></div>
    </div>
  );
}
