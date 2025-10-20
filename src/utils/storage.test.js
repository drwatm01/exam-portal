/**
 * src/utils/Storage.test.js
 * ✅ Integration tests for MySQL backend (via PHP API)
 *
 * Prerequisites:
 * - Run PHP server at http://localhost/exam-portal/backend
 * - Database: exam_portal
 * - Table: users (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), role VARCHAR(50), email VARCHAR(100))
 */

import { dbGet, dbSave, dbDelete } from "./storage";

const TEST_EMAIL = "integration_test_user@example.com";
const BASE_TABLE = "users";

jest.setTimeout(20000); // allow 20s for real network operations

describe("MySQL Backend Integration (dbGet, dbSave, dbDelete)", () => {
  test("should insert, retrieve, and delete a user cleanly", async () => {
    // 🧪 STEP 1 — Save a new test user
    const newUser = {
      name: "Integration Test User",
      role: "Student",
      email: TEST_EMAIL,
    };

    const saveRes = await dbSave(BASE_TABLE, newUser);
    expect(saveRes).toBeDefined();
    expect(saveRes).toHaveProperty("success", true);

    // 🧠 STEP 2 — Fetch all users and confirm existence
    const usersAfterSave = await dbGet(BASE_TABLE);
    expect(Array.isArray(usersAfterSave)).toBe(true);

    const createdUser = usersAfterSave.find((u) => u.email === TEST_EMAIL);
    expect(createdUser).toBeTruthy();
    expect(createdUser.name).toBe("Integration Test User");

    // 🧹 STEP 3 — Delete the created user
    const deleteRes = await dbDelete(BASE_TABLE, createdUser.id);
    expect(deleteRes).toBeDefined();
    expect(deleteRes).toHaveProperty("success", true);

    // 🔁 STEP 4 — Confirm deletion
    const usersAfterDelete = await dbGet(BASE_TABLE);
    const stillExists = usersAfterDelete.some((u) => u.email === TEST_EMAIL);
    expect(stillExists).toBe(false);
  });
});
