/**
 * Demo (offline) authentication.
 *
 * Lets the app log in WITHOUT a running backend / database so frontend work
 * can continue. Controlled by the VITE_DEMO_AUTH env flag (see client/.env).
 *
 * To switch to the real backend later: set VITE_DEMO_AUTH=false (or remove it)
 * in client/.env. No other code changes needed.
 */

// Demo mode is on when the flag is set OR when no real API URL is configured.
export const DEMO_AUTH =
  String(import.meta.env.VITE_DEMO_AUTH).toLowerCase() === "true";

/** Derive a role from the email so you can test buyer/seller/admin views. */
function roleFromEmail(email = "") {
  const e = email.toLowerCase();
  if (e.startsWith("admin")) return "admin";
  if (e.startsWith("seller")) return "seller";
  return "buyer";
}

/** Fake network latency so the UI (loading states) behaves realistically. */
const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

/**
 * Fake login — accepts any email + password (min 1 char) and returns a
 * user object shaped exactly like the backend's response.
 */
export async function demoLogin(email, password) {
  await delay();
  if (!email || !password) {
    throw new Error("Please enter an email and password");
  }
  const role = roleFromEmail(email);
  return {
    _id: "demo-" + role,
    name: email.split("@")[0] || "Demo User",
    email,
    role,
    token: "demo-token-" + role,
  };
}

/** Fake register — mirrors demoLogin but respects the chosen role. */
export async function demoRegister({ name, email, password, role }) {
  await delay();
  if (!name || !email || !password) {
    throw new Error("Please provide name, email and password");
  }
  const safeRole = role === "seller" ? "seller" : "buyer";
  return {
    _id: "demo-" + safeRole,
    name,
    email,
    role: safeRole,
    token: "demo-token-" + safeRole,
  };
}
