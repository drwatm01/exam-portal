// src/utils/Storage.js
// ✅ Centralized database interface for MySQL (via PHP backend)

const API_BASE = "https://examtime.gt.tc/backend"; // ✅ LIVE InfinityFree API base

export async function dbGet(table, query = "") {
  try {
    const res = await fetch(`${API_BASE}/getData.php?table=${table}${query}`);
    if (!res.ok) throw new Error("Failed to fetch data");
    return await res.json();
  } catch (err) {
    console.error("dbGet error:", err);
    return [];
  }
}

export async function dbSave(table, data) {
  try {
    const res = await fetch(`${API_BASE}/saveData.php?table=${table}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to save data");
    return await res.json();
  } catch (err) {
    console.error("dbSave error:", err);
    return null;
  }
}

export async function dbDelete(table, id) {
  try {
    const res = await fetch(`${API_BASE}/deleteData.php?table=${table}&id=${id}`);
    if (!res.ok) throw new Error("Failed to delete data");
    return await res.json();
  } catch (err) {
    console.error("dbDelete error:", err);
    return null;
  }
}

// ✅ Backward compatibility aliases
export const safeGet = dbGet;
export const safeSet = dbSave;
export const safeDelete = dbDelete;
