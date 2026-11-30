import test from "node:test";
import assert from "node:assert/strict";
import {
  registerUser,
  loginUser,
  loginDemoUser,
  updateUserProfile,
  getActiveUser,
  logoutUser,
} from "../src/utils/authStorage.js";
import {
  readProgress,
  toggleVideoCompletion,
  syncProgressAfterAuthChange,
} from "../src/utils/progressStorage.js";

function setupMockBrowser() {
  const store = new Map();
  globalThis.CustomEvent = class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  };
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    dispatchEvent: () => {},
  };
  return store;
}

test("authStorage registers, hashes credentials, logs in/out, and inherits guest progress", async () => {
  const store = setupMockBrowser();

  // Guest watches video 1 before signing up
  toggleVideoCompletion(1, true);
  assert.deepEqual(readProgress().completedVideos, [1]);

  // Invalid signup validation
  const bad = await registerUser({
    name: "A",
    email: "invalid",
    password: "123",
  });
  assert.equal(bad.ok, false);

  // Valid signup
  const reg = await registerUser({
    name: "Riya Verma",
    email: "riya@example.com",
    password: "secure-password",
    role: "Student",
    goal: "Stay safe on UPI",
  });
  assert.equal(reg.ok, true);
  assert.equal(reg.user.name, "Riya Verma");
  assert.equal(reg.user.passwordHash, undefined);

  // Stored user record does not contain plaintext password
  const savedRaw = store.get("kavach_users_v1");
  assert.ok(!savedRaw.includes("secure-password"));

  // Guest progress inherited into user scope
  assert.deepEqual(readProgress().completedVideos, [1]);

  // Duplicate signup rejected
  const dup = await registerUser({
    name: "Riya",
    email: "riya@example.com",
    password: "another-password",
  });
  assert.equal(dup.ok, false);
  assert.equal(dup.errorCode, "email_exists");

  // Logout & wrong password check
  logoutUser();
  syncProgressAfterAuthChange();
  assert.equal(getActiveUser(), null);

  const wrong = await loginUser({
    email: "riya@example.com",
    password: "wrong-password",
  });
  assert.equal(wrong.ok, false);
  assert.equal(wrong.errorCode, "invalid_credentials");

  // Valid login & profile edit
  const okLogin = await loginUser({
    email: "riya@example.com",
    password: "secure-password",
  });
  assert.equal(okLogin.ok, true);

  const updated = updateUserProfile({
    name: "Riya S. Verma",
    role: "Professional",
    goal: "MFA mastery",
  });
  assert.equal(updated.ok, true);
  assert.equal(getActiveUser().name, "Riya S. Verma");

  // Demo login works
  const demo = loginDemoUser();
  assert.equal(demo.ok, true);
  assert.equal(demo.user.isDemo, true);
});
