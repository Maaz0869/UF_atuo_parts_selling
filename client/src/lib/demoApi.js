/**
 * Custom axios adapter for DEMO mode. Routes every /api/* request to the
 * in-memory demo store instead of the network, so the app runs with no
 * backend. Wired up in @/lib/api only when VITE_DEMO_AUTH is on.
 */
import { store } from "@/lib/demoStore";

const delay = (ms = 180) => new Promise((r) => setTimeout(r, ms));

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("uf_user") || "null");
  } catch {
    return null;
  }
}

/** Turn FormData / JSON string / object bodies into a plain fields object. */
function parseBody(data) {
  if (!data) return {};
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    const out = {};
    for (const [k, v] of data.entries()) {
      if (k === "images") continue; // files handled as placeholders in the store
      out[k] = v;
    }
    return out;
  }
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function ok(data, config) {
  return { data, status: 200, statusText: "OK", headers: {}, config, request: {} };
}

function fail(status, message, config) {
  const err = new Error(message);
  err.response = { status, data: { message }, headers: {}, config };
  err.config = config;
  return err;
}

/**
 * Resolve a single request. Returns response data or throws an axios-like error.
 */
function route(method, path, params, body, config) {
  const seg = path.split("/").filter(Boolean); // e.g. ["cars","featured"]
  const [resource, a, b] = seg;
  const user = currentUser();

  // ---------------- CARS / PARTS ----------------
  if (resource === "cars" || resource === "parts") {
    const type = resource; // "cars" | "parts"
    const isCar = type === "cars";

    if (method === "get") {
      if (a === "featured") {
        const limit = Number(params.limit || 4);
        return isCar ? store.featuredCars(limit) : store.featuredParts(limit);
      }
      if (a === "mine" && b === "list") {
        if (!user) throw fail(401, "Not authorized", config);
        return isCar ? store.myCars(user._id) : store.myParts(user._id);
      }
      if (a) {
        const item = isCar ? store.carById(a) : store.partById(a);
        if (!item) throw fail(404, `${isCar ? "Car" : "Part"} not found`, config);
        return item;
      }
      return isCar ? store.listCars(params) : store.listParts(params);
    }

    if (method === "post" && !a) {
      return store.createListing(type, parseBody(body), user);
    }
    if (method === "put" && a) {
      const updated = store.updateListing(type, a, parseBody(body));
      if (!updated) throw fail(404, "Listing not found", config);
      return updated;
    }
    if (method === "delete" && a) {
      return store.deleteListing(type, a);
    }
  }

  // ---------------- ADMIN ----------------
  if (resource === "admin") {
    if (method === "get" && a === "stats") return store.stats();
    if (method === "get" && a === "users") return store.allUsers();
    if (method === "get" && a === "cars") return store.allCars();
    if (method === "get" && a === "parts") return store.allParts();
    if (method === "put" && a === "users" && seg[3] === "role") {
      return store.changeUserRole(b, parseBody(body).role);
    }
    if (method === "delete" && a === "users") {
      return store.deleteUser(b);
    }
  }

  // ---------------- AUTH (handled in AuthContext, but keep a safety net) ----
  if (resource === "auth") {
    throw fail(400, "Auth is handled client-side in demo mode", config);
  }

  throw fail(404, `Demo API: no handler for ${method.toUpperCase()} /${path}`, config);
}

/** The axios adapter function. */
export default async function demoAdapter(config) {
  await delay();

  // Combine baseURL + url, strip the leading /api, split off the query string.
  const full = `${config.baseURL || ""}${config.url || ""}`;
  const [rawPath, queryStr] = full.replace(/^\/?api/, "").split("?");
  const path = rawPath.replace(/^\//, "");

  const params = { ...(config.params || {}) };
  if (queryStr) {
    new URLSearchParams(queryStr).forEach((v, k) => {
      params[k] = v;
    });
  }

  const method = (config.method || "get").toLowerCase();
  const data = route(method, path, params, config.data, config);
  return ok(data, config);
}
