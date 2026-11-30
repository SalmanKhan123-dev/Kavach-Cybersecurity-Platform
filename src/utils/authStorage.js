const USERS_KEY = "kavach_users_v1";
const ACTIVE_USER_KEY = "kavach_active_user_v1";
export const AUTH_EVENT = "kavach-auth-updated";

const hasStorage = () =>
  typeof window !== "undefined" && Boolean(window.localStorage);

function createSalt() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return Math.random().toString(36).slice(2, 14);
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (
    typeof crypto !== "undefined" &&
    crypto.subtle &&
    typeof TextEncoder !== "undefined"
  ) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, "0")
    ).join("");
  }

  // Deterministic fallback for restricted non-WebCrypto test runtimes
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

function readUsers() {
  if (!hasStorage()) return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role || "Learner",
    goal: user.goal || "",
    isDemo: Boolean(user.isDemo),
    createdAt: user.createdAt,
  };
}

export function getActiveUser() {
  if (!hasStorage()) return null;
  try {
    const activeId = window.localStorage.getItem(ACTIVE_USER_KEY);
    if (!activeId) return null;
    const users = readUsers();
    const match = users.find((u) => u.id === activeId);
    return sanitizeUser(match);
  } catch {
    return null;
  }
}

function setActiveUserId(userId) {
  if (!hasStorage()) return;
  try {
    if (userId) {
      window.localStorage.setItem(ACTIVE_USER_KEY, userId);
    } else {
      window.localStorage.removeItem(ACTIVE_USER_KEY);
    }
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export async function registerUser({
  name,
  email,
  password,
  role = "Learner",
  goal = "",
}) {
  const cleanName = (name || "").trim();
  const cleanEmail = (email || "").trim().toLowerCase();

  if (cleanName.length < 2) {
    return { ok: false, errorCode: "invalid_name" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, errorCode: "invalid_email" };
  }
  if (!password || password.length < 6) {
    return { ok: false, errorCode: "weak_password" };
  }

  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    return { ok: false, errorCode: "email_exists" };
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);
  const id =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? `usr_${crypto.randomUUID()}`
      : `usr_${Math.random().toString(36).slice(2, 10)}`;

  const newUser = {
    id,
    name: cleanName,
    email: cleanEmail,
    role,
    goal: goal.trim(),
    salt,
    passwordHash,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, newUser]);
  setActiveUserId(id);
  return { ok: true, user: sanitizeUser(newUser) };
}

export async function loginUser({ email, password }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, errorCode: "missing_credentials" };
  }

  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail);
  if (!found) {
    return { ok: false, errorCode: "invalid_credentials" };
  }

  const candidateHash = await hashPassword(password, found.salt);
  if (candidateHash !== found.passwordHash) {
    return { ok: false, errorCode: "invalid_credentials" };
  }

  setActiveUserId(found.id);
  return { ok: true, user: sanitizeUser(found) };
}

export function loginDemoUser() {
  const users = readUsers();
  let demo = users.find((u) => u.id === "usr_demo_kavach");
  if (!demo) {
    demo = {
      id: "usr_demo_kavach",
      name: "Aarav Sharma",
      email: "demo@kavach.local",
      role: "Student",
      goal: "Master phishing, UPI, and password safety",
      salt: "demo",
      passwordHash: "demo",
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    writeUsers([...users, demo]);
  }
  setActiveUserId(demo.id);
  return { ok: true, user: sanitizeUser(demo) };
}

export function updateUserProfile({ name, role, goal }) {
  const active = getActiveUser();
  if (!active) return { ok: false, errorCode: "not_authenticated" };

  const cleanName = (name || "").trim();
  if (cleanName.length < 2) {
    return { ok: false, errorCode: "invalid_name" };
  }

  const users = readUsers();
  const updatedUsers = users.map((u) =>
    u.id === active.id
      ? {
          ...u,
          name: cleanName,
          role: role || u.role,
          goal: typeof goal === "string" ? goal.trim() : u.goal,
        }
      : u
  );
  writeUsers(updatedUsers);
  window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  const updated = updatedUsers.find((u) => u.id === active.id);
  return { ok: true, user: sanitizeUser(updated) };
}

export function logoutUser() {
  setActiveUserId(null);
}
