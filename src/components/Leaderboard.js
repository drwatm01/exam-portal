import React from "react";

export default function Leaderboard({ results }) {
  const top3 = Object.entries(results.reduce((map, r) => {
    map[r.studentName] = (map[r.studentName] || 0) + (r.score || 0);
    return map;
  }, {}))
    .map(([name, score]) => ({ name, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div>
      <h4>Top Students</h4>
      <ul className="list">
        {top3.map((t, i) => (
          <li key={i}>{t.name} — {t.score} pts</li>
        ))}
      </ul>
    </div>
  );
}
