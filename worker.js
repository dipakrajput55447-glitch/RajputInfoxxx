// =====================================
// RAJPUT INFO XXX - VIP HACKER STYLE
// Cloudflare Worker + D1
// =====================================

const LEAKOSINT_URL = "https://leakosintapi.com/";
const LEAKOSINT_TOKEN = "51686102264:app:ybdcHqfs";
const TG_ID_API = "https://osint.invalidayushh.workers.dev/id?key=Rajpoot2.0&q=@{}";
const TG_NUM_API_1 = "https://rootx-osint.in/?type=leakosint&key=teamkorn&query={}";
const TG_NUM_API_2 = "https://altaf-api-maker.base44.app/functions/lookup?tool=tgnum&key=Demo&q={}";

const PHONE_API_NUM2INFO = "https://num2info.invalidayushh.workers.dev/search/any?q={}";
const PHONE_API_DEEP = "https://deeposint.felixrdx.xyz/api/developer/Cyb3rB4nn3r/?key=9c8c8ebe8355255bb2c4cd2e002476cf&query={}";

const APIS = {
  truecaller: "https://rack-72au.onrender.com/truecaller?q={}",
  pakcnic:    "https://rack-72au.onrender.com/pak-cnic?q={}",
  gst:        "https://rack-gstinfo.vercel.app/all-search?name={}",
  pincode:    "https://rack-pincodeapi.vercel.app/api?search={}",
  vehicle:    "https://vehicleinfo-byrack.vercel.app/api?search={}",
  ifsc:       "https://vercei-kappa.vercel.app/ifsc?code={}",
  ip:         "https://ip-dwy8.onrender.com/api/rackipapi?ip={}",
  weather:    "https://rack-weather.vercel.app/api/weather/{}"
};

const APP_NAME = "RAJPUT INFO XXX";
const APP_TAG = "VIP OSINT TERMINAL";
const OWNER = "@AnonymouschatbotR";
const ADMIN_USERNAME = "moridipak";
const ADMIN_PASSWORD = "moridipak123";
const SECRET = "rajput-infoxxx-vip-secret-2026-change-me";
const COOKIE_NAME = "session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
  "Accept": "application/json, text/plain, */*"
};

// ============ CRYPTO ============
async function hashPassword(pw) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, "0")).join("");
  const km = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, km, 256);
  const hashHex = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, "0")).join("");
  return saltHex + ":" + hashHex;
}
async function verifyPassword(pw, stored) {
  try {
    const [saltHex, expected] = stored.split(":");
    const salt = new Uint8Array(saltHex.match(/.{2}/g).map(h => parseInt(h, 16)));
    const enc = new TextEncoder();
    const km = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, km, 256);
    const hashHex = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, "0")).join("");
    return hashHex === expected;
  } catch (e) { return false; }
}
async function signSession(userId) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(String(userId)));
  const sigHex = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
  return userId + "." + sigHex;
}
async function verifySession(token) {
  if (!token || !token.includes(".")) return null;
  const [userId, sig] = token.split(".");
  if (!/^\d+$/.test(userId)) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = await crypto.subtle.sign("HMAC", key, enc.encode(String(userId)));
  const expectedHex = Array.from(new Uint8Array(expected)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
  return sig === expectedHex ? parseInt(userId, 10) : null;
}
function getCookie(request, name) {
  const header = request.headers.get("Cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return part.slice(idx + 1).trim();
  }
  return null;
}
function setSessionCookie(token) {
  return COOKIE_NAME + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + COOKIE_MAX_AGE;
}
function clearSessionCookie() {
  return COOKIE_NAME + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

// ============ DB ============
async function ensureSchema(env) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, credits INTEGER DEFAULT 3, role TEXT DEFAULT 'user', is_blocked INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY, user_id INTEGER, query TEXT, search_type TEXT DEFAULT 'phone', result_summary TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)").run();
    await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('maintenance', '0')").run();
  } catch (e) {}
}
async function ensureAdmin(env) {
  const existing = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(ADMIN_USERNAME).first();
  if (!existing) {
    const hash = await hashPassword(ADMIN_PASSWORD);
    await env.DB.prepare("INSERT INTO users (username, password_hash, credits, role) VALUES (?,?,?,?)")
      .bind(ADMIN_USERNAME, hash, 999999, "admin").run();
  }
}
async function fetchJson(url, options = {}) {
  try {
    const opts = { method: options.method || "GET", headers: Object.assign({}, HEADERS, options.headers || {}) };
    if (options.body) opts.body = options.body;
    const res = await fetch(url, opts);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) { return null; }
}

// ============ FORMATTERS ============
const FLAGS = {
  "India":"🇮🇳","Pakistan":"🇵🇰","Saudi Arabia":"🇸🇦","UAE":"🇦🇪","United Arab Emirates":"🇦🇪",
  "USA":"🇺🇸","United States":"🇺🇸","Russia":"🇷🇺","Bangladesh":"🇧🇩","Nepal":"🇳🇵",
  "Brazil":"🇧🇷","UK":"🇬🇧","United Kingdom":"🇬🇧","Indonesia":"🇮🇩","Turkey":"🇹🇷"
};
function cleanAddress(addr) {
  if (!addr) return "";
  return String(addr).split("!").map(x => x.trim()).filter(Boolean).join(", ");
}
function extractTgId(data) {
  if (typeof data === "number" || typeof data === "string") {
    const s = String(data).trim();
    return /^\d{5,}$/.test(s) ? s : null;
  }
  if (!data || typeof data !== "object") return null;
  for (const k of ["id","user_id","userId","telegram_id","tg_id","uid","result"]) {
    const v = data[k];
    if (v != null && v !== "") {
      if (typeof v === "number" || typeof v === "string") {
        if (/^\d+$/.test(String(v).trim())) return String(v).trim();
      } else if (typeof v === "object") {
        const f = extractTgId(v);
        if (f) return f;
      }
    }
  }
  for (const v of Object.values(data)) {
    if (typeof v === "object" && v !== null) {
      const f = extractTgId(v);
      if (f) return f;
    }
  }
  return null;
}

// Robust universal phone formatter (num2info + deeposint)
function formatPhoneUniversal(data, query) {
  if (!data) return null;
  const records = [];

  const PHONE_LABELS = {
    mobile: "📞 Mobile", phone: "📞 Mobile", Phone: "📞 Mobile",
    alt: "📞 Alt Number", Phone2: "📞 Alt Number", Phone3: "📞 Alt Number", Phone4: "📞 Alt Number",
    name: "👤 Name", FullName: "👤 Name", fullname: "👤 Name",
    fname: "👨 Father / Rel", TheNameOfTheFather: "👨 Father / Rel",
    id: "🪪 Document ID", DocumentNumber: "🪪 Document ID", PassportNumber: "📔 Passport No.",
    circle: "📡 Circle", Region: "📡 Circle",
    email: "📧 Email", Email: "📧 Email",
    address: "🏠 Address", Adres: "🏠 Address", Address: "🏠 Address"
  };
  const mapRecord = (rec) => {
    const fields = [];
    for (const [k, v] of Object.entries(rec)) {
      if (v == null || v === "") continue;
      if (String(v).includes("***")) continue;
      const lbl = PHONE_LABELS[k];
      if (!lbl) continue;
      let val = String(v);
      if (k === "address" || k === "Adres" || k === "Address") val = cleanAddress(val);
      if (val) fields.push({ k: lbl, v: val });
    }
    return fields;
  };

  // Case 1: num2info -> data is array of records
  let arr = null;
  if (Array.isArray(data)) arr = data;
  else if (Array.isArray(data.data)) arr = data.data;
  else if (Array.isArray(data.records)) arr = data.records;
  else if (Array.isArray(data.results)) arr = data.results;

  if (arr) {
    for (const rec of arr) {
      if (!rec || typeof rec !== "object") continue;
      const fields = mapRecord(rec);
      if (fields.length) records.push(fields);
    }
  }

  // Case 2: deeposint -> data.data is object of sources with records
  if (!records.length && data.data && typeof data.data === "object" && !Array.isArray(data.data)) {
    for (const [srcKey, src] of Object.entries(data.data)) {
      if (!src || typeof src !== "object") continue;
      if (Array.isArray(src.records)) {
        for (const rec of src.records) {
          if (!rec || typeof rec !== "object") continue;
          const fields = mapRecord(rec);
          if (fields.length) records.push(fields);
        }
      }
    }
  }

  // Case 3: direct single record
  if (!records.length) {
    const fields = mapRecord(data);
    if (fields.length) records.push(fields);
  }

  if (!records.length) return null;

  // Deduplicate records
  const seen = new Set();
  const unique = [];
  for (const fields of records) {
    const key = JSON.stringify(fields);
    if (!seen.has(key)) { seen.add(key); unique.push(fields); }
  }
  if (!unique.length) return null;

  return {
    query, type: "phone", total: unique.length,
    sources: [{ name: "PHONE NUMBER DATABASE", info: "", records: unique }],
    summary: unique.length + " unique records found"
  };
}

function formatLeakosint(data, query) {
  if (!data || typeof data !== "object" || "Error code" in data) return null;
  const lst = data.List || {};
  const sources = [];
  let total = 0;
  for (const [dbName, dbInfo] of Object.entries(lst)) {
    if (!dbInfo || typeof dbInfo !== "object" || dbName === "No results found") continue;
    const raw = dbInfo.Data || [];
    if (!Array.isArray(raw) || !raw.length) continue;
    const infoLeak = dbInfo.InfoLeak || "";
    const recs = [];
    for (const rec of raw) {
      if (!rec || typeof rec !== "object") continue;
      const fields = [];
      for (const [k, v] of Object.entries(rec)) {
        if (v == null || v === "" || (Array.isArray(v) && !v.length)) continue;
        if (String(v).includes("***")) continue;
        fields.push({ k: String(k), v: String(v) });
      }
      if (fields.length) { recs.push(fields); total++; }
    }
    if (recs.length) sources.push({ name: dbName, info: infoLeak, records: recs });
  }
  if (!sources.length) return null;
  return { query, type: "leakosint", total, sources, summary: total + " records across " + sources.length + " database(s)" };
}

function formatTg(data, username, tgId, query) {
  const fields = [];
  let info = "";
  if (data && typeof data === "object") {
    if (data.number || data.country || data.country_code) {
      const country = data.country || "Unknown";
      const flag = data.flag || FLAGS[country] || "🌍";
      if (username) fields.push({ k: "👤 Username", v: username });
      fields.push({ k: "🆔 Telegram ID", v: String(tgId) });
      if (data.country) fields.push({ k: "🌍 Country", v: country + " " + flag });
      if (data.country_code) fields.push({ k: "☎️ Country Code", v: String(data.country_code) });
      if (data.number) fields.push({ k: "📞 Phone Number", v: String(data.number) });
    } else if (data.result && typeof data.result === "object") {
      const res = data.result;
      if (Array.isArray(res.notes)) info = res.notes.join(" | ");
      const fs = (res.fields && typeof res.fields === "object") ? res.fields : res;
      if (username) fields.push({ k: "👤 Username", v: username });
      for (const [k, v] of Object.entries(fs)) {
        if (k === "notes" || v == null || v === "") continue;
        if (String(v).includes("***")) continue;
        const lbl = {
          telegram_id: "🆔 Telegram ID",
          phone_number: "📞 Phone Number",
          country: "🌍 Country",
          verification: "✅ Verification",
          data_source: "📂 Data Source",
          generated: "🕒 Generated"
        }[k] || k.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
        fields.push({ k: lbl, v: String(v) });
      }
    }
  }
  if (!fields.length) return null;
  return {
    query, type: "tg", total: 1,
    sources: [{ name: "TELEGRAM INTELLIGENCE REPORT", info, records: [fields] }],
    summary: "Telegram info found"
  };
}

function formatGeneric(title, data, query) {
  if (!data || (typeof data === "object" && Object.keys(data).length === 0)) return null;

  const SKIP_KEYS = new Set([
    "success","status","endpoint","query","developer","credits",
    "api_name","key","notice","tool","response_format","file",
    "duration_ms","response_time_ms","usage_tracked","used","limit",
    "note","admin","owner","api_owner","creator","author"
  ]);
  const WRAPPER_KEYS = new Set(["data","result","response","rtoData","fields"]);
  const PROVIDER_CREDITS = ["kihoerack","yeuiin","your_father_786k","cryptogatherings"];

  const isProviderCredit = (k, v) => {
    if (typeof v !== "string") return false;
    const kl = k.toLowerCase();
    if ((kl === "owner" || kl === "admin" || kl === "developer" || kl === "author" || kl === "creator") && v.trim().startsWith("@")) return true;
    for (const p of PROVIDER_CREDITS) if (v.toLowerCase().includes(p)) return true;
    return false;
  };

  const prettyKey = (k) => String(k).replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

  const flatten = (obj, prefix = "") => {
    const out = [];
    if (obj == null) return out;
    if (typeof obj !== "object") {
      if (prefix) out.push({ k: prefix, v: String(obj) });
      return out;
    }
    if (Array.isArray(obj)) {
      obj.forEach((item, i) => {
        const idxLabel = prefix ? prefix + " [" + (i + 1) + "]" : "[" + (i + 1) + "]";
        if (item && typeof item === "object") out.push(...flatten(item, idxLabel));
        else if (item != null && String(item) !== "" && !String(item).includes("***")) out.push({ k: idxLabel, v: String(item) });
      });
      return out;
    }
    for (const [rawKey, rawVal] of Object.entries(obj)) {
      if (rawVal == null || rawVal === "") continue;
      if (Array.isArray(rawVal) && rawVal.length === 0) continue;
      const kl = rawKey.toLowerCase();

      if (!prefix && SKIP_KEYS.has(kl)) {
        if (kl === "owner" && typeof rawVal === "string" && !rawVal.trim().startsWith("@")) {
          // keep real vehicle owner
        } else if (kl === "status" && typeof rawVal === "string" && rawVal.length > 1) {
          // keep meaningful status strings
        } else {
          continue;
        }
      }
      if (typeof rawVal !== "object" && isProviderCredit(rawKey, rawVal)) continue;
      if (typeof rawVal !== "object" && String(rawVal).includes("***")) continue;

      if (WRAPPER_KEYS.has(kl) && typeof rawVal === "object") {
        const sub = flatten(rawVal, prefix);
        if (sub.length) out.push(...sub);
        continue;
      }
      const displayKey = prettyKey(rawKey);
      const fullKey = prefix ? prefix + " • " + displayKey : displayKey;
      if (typeof rawVal === "object") {
        const sub = flatten(rawVal, fullKey);
        if (sub.length) out.push(...sub);
      } else {
        out.push({ k: fullKey, v: String(rawVal) });
      }
    }
    return out;
  };

  const fields = flatten(data).filter(f => f.v !== "" && f.v !== "undefined" && f.v !== "null");
  if (!fields.length) return null;
  return {
    query, type: title.toLowerCase().replace(/\s+/g, "_"), total: 1,
    sources: [{ name: title, info: "", records: [fields] }],
    summary: title + " result"
  };
}

// ============ SEARCH ROUTER ============
async function performSearch(stype, query, user) {
  if (stype === "leakosint") {
    if (user.role !== "admin") return null;
    const data = await fetchJson(LEAKOSINT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: LEAKOSINT_TOKEN, request: query, limit: 300, lang: "en", type: "json" })
    });
    return formatLeakosint(data, query);
  }

  if (stype === "phone") {
    // try num2info first
    let data = await fetchJson(PHONE_API_NUM2INFO.replace("{}", encodeURIComponent(query)));
    let res = formatPhoneUniversal(data, query);
    if (res) return res;
    // fallback deeposint
    data = await fetchJson(PHONE_API_DEEP.replace("{}", encodeURIComponent(query)));
    res = formatPhoneUniversal(data, query);
    return res;
  }

  if (stype === "tg_user") {
    const uname = query.replace(/^@/, "");
    const rId = await fetchJson(TG_ID_API.replace("{}", uname));
    const tgId = extractTgId(rId);
    if (!tgId) return null;
    let rNum = await fetchJson(TG_NUM_API_1.replace("{}", tgId));
    if (!rNum) rNum = await fetchJson(TG_NUM_API_2.replace("{}", tgId));
    return formatTg(rNum, "@" + uname, tgId, query);
  }

  if (stype === "tg_id") {
    let rNum = await fetchJson(TG_NUM_API_1.replace("{}", query));
    if (!rNum) rNum = await fetchJson(TG_NUM_API_2.replace("{}", query));
    return formatTg(rNum, null, query, query);
  }

  if (stype === "truecaller") {
    const data = await fetchJson(APIS.truecaller.replace("{}", encodeURIComponent(query)));
    return formatGeneric("TRUECALLER LOOKUP", data, query);
  }
  if (stype === "pakcnic") {
    const data = await fetchJson(APIS.pakcnic.replace("{}", encodeURIComponent(query)));
    return formatGeneric("PAK CNIC LOOKUP", data, query);
  }
  if (stype === "gst") {
    const data = await fetchJson(APIS.gst.replace("{}", encodeURIComponent(query)));
    return formatGeneric("GST INFO LOOKUP", data, query);
  }
  if (stype === "pincode") {
    const data = await fetchJson(APIS.pincode.replace("{}", encodeURIComponent(query)));
    return formatGeneric("PINCODE LOOKUP", data, query);
  }
  if (stype === "vehicle") {
    const data = await fetchJson(APIS.vehicle.replace("{}", encodeURIComponent(query.toUpperCase())));
    return formatGeneric("VEHICLE INFO LOOKUP", data, query);
  }
  if (stype === "ifsc") {
    const data = await fetchJson(APIS.ifsc.replace("{}", encodeURIComponent(query.toUpperCase())));
    return formatGeneric("IFSC CODE LOOKUP", data, query);
  }
  if (stype === "ip") {
    const data = await fetchJson(APIS.ip.replace("{}", encodeURIComponent(query)));
    return formatGeneric("IP LOOKUP", data, query);
  }
  if (stype === "weather") {
    const data = await fetchJson(APIS.weather.replace("{}", encodeURIComponent(query)));
    return formatGeneric("WEATHER LOOKUP", data, query);
  }
  return null;
}

// ============ CSS & MATRIX ============
function commonCss() {
  return `
*{margin:0;padding:0;box-sizing:border-box;font-family:'Courier New',Consolas,monospace}
html,body{min-height:100vh;background:#030608;color:#d8ffe8;overflow-x:hidden}
#matrix{position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;opacity:.22}
.scan{position:fixed;inset:0;z-index:1;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,255,157,.04) 0 1px,transparent 1px 3px)}
.glow{text-shadow:0 0 8px #00ff9d,0 0 18px rgba(0,255,157,.5)}
.wrap{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column}
.topbar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 18px;background:rgba(0,15,10,.85);border-bottom:1px solid rgba(0,255,157,.35);backdrop-filter:blur(8px)}
.brand{font-size:18px;font-weight:900;color:#00ff9d;letter-spacing:1.5px}
.brand small{display:block;font-size:10px;color:#00e5ff;letter-spacing:2px;font-weight:400}
.nav{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.nav a{padding:8px 12px;border:1px solid rgba(0,255,157,.25);border-radius:6px;color:#9fffe0;text-decoration:none;font-size:12px;background:rgba(0,255,157,.05);transition:.15s}
.nav a:hover,.nav a.active{background:rgba(0,255,157,.18);border-color:#00ff9d;color:#fff;box-shadow:0 0 12px rgba(0,255,157,.35)}
.nav a.wa{border-color:rgba(37,211,102,.5);color:#8dffb8}
.nav a.logout{border-color:rgba(255,60,60,.5);color:#ff8a8a}
.content{flex:1;width:100%;max-width:1050px;margin:18px auto;padding:0 14px}
.panel{background:rgba(2,14,10,.82);border:1px solid rgba(0,255,157,.35);border-radius:10px;padding:18px;margin-bottom:16px;box-shadow:0 0 25px rgba(0,255,157,.08), inset 0 0 25px rgba(0,255,157,.03);backdrop-filter:blur(6px)}
.panel h2{font-size:15px;color:#00ff9d;margin-bottom:12px;letter-spacing:1px;text-transform:uppercase}
.badge{display:inline-block;padding:4px 10px;border:1px solid #00e5ff;border-radius:20px;color:#00e5ff;font-size:12px;background:rgba(0,229,255,.08)}
input,select{padding:11px 12px;border-radius:6px;border:1px solid rgba(0,255,157,.35);background:rgba(0,0,0,.65);color:#c6ffe4;font-size:13px;outline:none;font-family:inherit}
input:focus{border-color:#00ff9d;box-shadow:0 0 10px rgba(0,255,157,.25)}
button{padding:11px 18px;border:none;border-radius:6px;background:linear-gradient(90deg,#00b36b,#00ff9d);color:#02140c;font-weight:900;cursor:pointer;font-size:13px;letter-spacing:.5px;font-family:inherit}
button:hover{filter:brightness(1.1);box-shadow:0 0 15px rgba(0,255,157,.45)}
button.cyan{background:linear-gradient(90deg,#007a99,#00e5ff)}
button.purple{background:linear-gradient(90deg,#6a11cb,#bd00ff);color:#fff}
button.danger{background:linear-gradient(90deg,#8b0000,#ff3b3b);color:#fff}
.footer{text-align:center;padding:14px;font-size:11px;color:#4b8f73;border-top:1px solid rgba(0,255,157,.15);background:rgba(0,10,6,.85);position:relative;z-index:2}
.status{padding:10px 12px;border-radius:6px;margin-bottom:12px;font-size:12.5px;border:1px solid rgba(0,229,255,.4);background:rgba(0,229,255,.08);color:#9ff3ff}
.status.err{border-color:rgba(255,70,70,.5);background:rgba(255,0,0,.12);color:#ffaaaa}
.status.ok{border-color:rgba(0,255,157,.5);background:rgba(0,255,157,.1);color:#9fffe0}
.terminal-box{background:#020a07;border:1px solid #00ff9d;border-radius:8px;overflow:hidden;box-shadow:0 0 25px rgba(0,255,157,.2)}
.terminal-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 12px;background:rgba(0,255,157,.1);border-bottom:1px solid rgba(0,255,157,.35)}
.terminal-top .dots span{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}
.terminal-top .dots span:nth-child(1){background:#ff5f56}
.terminal-top .dots span:nth-child(2){background:#ffbd2e}
.terminal-top .dots span:nth-child(3){background:#27c93f}
.term-actions{display:flex;gap:6px;flex-wrap:wrap}
.term-actions button{padding:6px 10px;font-size:11px;border-radius:5px}
.terminal-body{padding:14px;max-height:68vh;overflow:auto;font-size:12.5px;line-height:1.65;color:#b8ffd9;white-space:pre-wrap;word-break:break-word}
.terminal-body::-webkit-scrollbar{width:8px}
.terminal-body::-webkit-scrollbar-thumb{background:#00b36b;border-radius:4px}
.k{color:#00e5ff;font-weight:700}
.v{color:#e8fff5}
.lbl{color:#00ff9d;font-weight:900}
.warn{color:#ffbd2e}
.divider{color:#0a6b47;margin:6px 0;display:block}
.grid-menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.menu-card{display:block;text-decoration:none;color:#c9ffe7;background:rgba(0,255,157,.05);border:1px solid rgba(0,255,157,.35);border-radius:10px;padding:14px;transition:.15s}
.menu-card:hover{background:rgba(0,255,157,.14);border-color:#00ff9d;box-shadow:0 0 18px rgba(0,255,157,.3);transform:translateY(-2px)}
.menu-card .ic{font-size:20px;margin-bottom:4px}
.menu-card h3{font-size:13.5px;color:#00ff9d;margin-bottom:4px}
.menu-card p{font-size:11px;color:#8ecfb2;line-height:1.45}
.menu-card.owner{border-color:rgba(189,0,255,.5);background:rgba(189,0,255,.08)}
.menu-card.owner h3{color:#d580ff}
table{width:100%;border-collapse:collapse;font-size:12px}
th,td{padding:8px;text-align:left;border-bottom:1px solid rgba(0,255,157,.15);word-break:break-word}
th{color:#00ff9d}
.wa-float{position:fixed;right:14px;bottom:14px;z-index:5;padding:11px 15px;border-radius:30px;background:linear-gradient(90deg,#128C7E,#25D366);color:#fff;font-weight:800;text-decoration:none;font-size:12px;box-shadow:0 0 18px rgba(37,211,102,.5)}
`;
}
function matrixScript() {
  return `<script>
(function(){
  const c=document.getElementById('matrix'); if(!c) return;
  const ctx=c.getContext('2d');
  let w=c.width=window.innerWidth, h=c.height=window.innerHeight;
  const chars='01RAJPUTINFOXXX01ABCDEF#$%&@*';
  const fontSize=14, cols=Math.floor(w/fontSize), drops=Array(cols).fill(1);
  function draw(){
    ctx.fillStyle='rgba(3,6,8,0.08)';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#00ff9d';
    ctx.font=fontSize+'px monospace';
    for(let i=0;i<drops.length;i++){
      const txt=chars[Math.floor(Math.random()*chars.length)];
      ctx.fillText(txt,i*fontSize,drops[i]*fontSize);
      if(drops[i]*fontSize>h && Math.random()>0.975) drops[i]=0;
      drops[i]++;
    }
    requestAnimationFrame(draw);
  }
  draw();
  window.addEventListener('resize',()=>{w=c.width=window.innerWidth;h=c.height=window.innerHeight;});
})();
</script>`;
}

// Shared client-side search + result script
function clientScript(userId) {
  return `<script>
const USER_ID = ${userId};
let lastData = null, lastTs = "";
let STORAGE_KEY = "rajput_vip_result_" + USER_ID + "_default";

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setStatus(msg, cls){
  const el=document.getElementById("statusBox");
  if(!el) return;
  if(!msg){el.style.display="none";return;}
  el.style.display="block";
  el.className="status "+(cls||"");
  el.innerText=msg;
}
function updateCredits(n){
  if(n!=null){ const el=document.getElementById("creditsBadge"); if(el) el.innerText="💰 CREDITS: "+n; }
}
function buildPlainText(d, ts){
  let t="========================================\\n";
  t+="RAJPUT INFO XXX - VIP OSINT REPORT\\n";
  t+="========================================\\n";
  t+="QUERY   : "+d.query+"\\n";
  t+="TYPE    : "+d.type+"\\n";
  t+="TOTAL   : "+d.total+"\\n";
  t+="SUMMARY : "+(d.summary||"")+"\\n";
  t+="TIME    : "+ts+"\\n";
  t+="========================================\\n\\n";
  (d.sources||[]).forEach(s=>{
    t+=">>> SOURCE: "+s.name+"\\n";
    if(s.info) t+="INFO: "+s.info+"\\n";
    t+="----------------------------------------\\n";
    (s.records||[]).forEach((r,i)=>{
      t+="[ RECORD #"+(i+1)+" ]\\n";
      r.forEach(f=>{ t+=f.k+": "+f.v+"\\n"; });
      t+="\\n";
    });
    t+="\\n";
  });
  t+="Developer: @AnonymouschatbotR\\n";
  return t;
}
function buildResultHtml(d, ts){
  let h = '<div class="terminal-box">';
  h += '<div class="terminal-top"><div style="display:flex;align-items:center;gap:8px"><div class="dots"><span></span><span></span><span></span></div><b style="color:#00ff9d;font-size:12px">FULL RESULT OUTPUT</b></div>';
  h += '<div class="term-actions">';
  h += '<button class="cyan" onclick="copyRes()">📋 COPY</button>';
  h += '<button class="purple" onclick="dlTxt()">⬇ TXT</button>';
  h += '<button class="purple" onclick="dlJson()">⬇ JSON</button>';
  h += '<button class="danger" onclick="clearRes()">🗑 CLEAR</button>';
  h += '</div></div>';
  h += '<div class="terminal-body">';
  h += '<span class="lbl">╔═══ SCAN SUMMARY ═══╗</span>\\n';
  h += '<span class="k">QUERY   :</span> <span class="v">'+esc(d.query)+'</span>\\n';
  h += '<span class="k">TYPE    :</span> <span class="v">'+esc(d.type)+'</span>\\n';
  h += '<span class="k">TOTAL   :</span> <span class="v">'+esc(d.total)+' records</span>\\n';
  h += '<span class="k">SUMMARY :</span> <span class="v">'+esc(d.summary||"")+'</span>\\n';
  h += '<span class="k">TIME    :</span> <span class="v">'+esc(ts)+'</span>\\n';
  h += '<span class="lbl">╚════════════════════╝</span>\\n\\n';
  if(!d.sources || !d.sources.length){
    h += '<span class="warn">No records found.</span>';
  } else {
    d.sources.forEach(s=>{
      h += '<span class="lbl">━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>\\n';
      h += '<span class="lbl">📦 SOURCE: '+esc(s.name)+'</span>\\n';
      if(s.info) h += '<span class="k">ℹ INFO:</span> <span class="v">'+esc(s.info)+'</span>\\n';
      h += '<span class="lbl">━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>\\n';
      (s.records||[]).forEach((r,i)=>{
        h += '\\n<span class="lbl">▸ RECORD #'+(i+1)+'</span>\\n';
        r.forEach(f=>{
          h += '  <span class="k">'+esc(f.k)+':</span> <span class="v">'+esc(f.v)+'</span>\\n';
        });
      });
      h += '\\n';
    });
  }
  h += '<span class="divider">========================================</span>\\n';
  h += '<span class="lbl">👨‍💻 Developer: @AnonymouschatbotR</span>';
  h += '</div></div>';
  return h;
}
function renderResult(d, ts){
  const box=document.getElementById("resultBox");
  if(!box) return;
  box.innerHTML=buildResultHtml(d,ts);
  box.style.display="block";
}
function save(d,ts){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify({d,ts})); }catch(e){} }
function load(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY); if(!raw) return;
    const p=JSON.parse(raw); if(p && p.d){ lastData=p.d; lastTs=p.ts||""; renderResult(lastData,lastTs); }
  }catch(e){}
}
function clearRes(){
  localStorage.removeItem(STORAGE_KEY);
  lastData=null; lastTs="";
  const box=document.getElementById("resultBox");
  if(box){box.style.display="none";box.innerHTML="";}
  setStatus("");
}
async function copyRes(){
  if(!lastData){alert("No result");return;}
  const txt=buildPlainText(lastData,lastTs);
  try{ await navigator.clipboard.writeText(txt); alert("✅ Full result copied!"); }
  catch(e){ const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); alert("✅ Copied!"); }
}
function safeName(s){ return String(s).replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,50); }
function dlTxt(){
  if(!lastData){alert("No result");return;}
  const blob=new Blob([buildPlainText(lastData,lastTs)],{type:"text/plain;charset=utf-8"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
  a.download="rajputinfo_"+safeName(lastData.query)+".txt"; a.click(); URL.revokeObjectURL(a.href);
}
function dlJson(){
  if(!lastData){alert("No result");return;}
  const blob=new Blob([JSON.stringify({timestamp:lastTs,data:lastData},null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
  a.download="rajputinfo_"+safeName(lastData.query)+".json"; a.click(); URL.revokeObjectURL(a.href);
}

function initSearchForm(){
  const form=document.getElementById("searchForm");
  if(!form) return;
  const pageKey = form.dataset.page || form.dataset.type || "default";
  STORAGE_KEY = "rajput_vip_result_" + USER_ID + "_" + pageKey;

  form.addEventListener("submit", async e=>{
    e.preventDefault();
    const q=document.getElementById("query").value.trim();
    if(!q) return;
    let type = form.dataset.type || "phone";
    const sel = document.getElementById("searchType");
    if(sel && sel.value) type = sel.value;
    if(type === "auto"){
      if(q.startsWith("@")) type="tg_user";
      else if(/^\\d{13}$/.test(q)) type="pakcnic";
      else if(/^\\d{6}$/.test(q)) type="pincode";
      else if(/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(q)) type="ifsc";
      else if(/^\\d{1,3}(\\.\\d{1,3}){3}$/.test(q)) type="ip";
      else if(/^\\d{10,12}$/.test(q)) type="phone";
      else if(/^\\d{5,10}$/.test(q)) type="tg_id";
      else type="phone";
    }
    setStatus("🔎 Scanning... API may take 10–60 seconds. Please wait...", "");
    try{
      const res=await fetch("/api/search",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({query:q,type:type})
      });
      const data=await res.json();
      if(!res.ok){
        updateCredits(data.remaining_credits);
        setStatus("❌ "+(data.error||"Search failed")+(data.refunded?" ♻️ Credit refunded.":""), "err");
        return;
      }
      updateCredits(data.remaining_credits);
      lastData=data.data; lastTs=new Date().toLocaleString();
      save(lastData,lastTs);
      renderResult(lastData,lastTs);
      setStatus("✅ Scan complete! Full result saved in terminal box below.", "ok");
    }catch(err){
      setStatus("❌ "+err.message, "err");
    }
  });
  load();
}
document.addEventListener("DOMContentLoaded", initSearchForm);
</script>`;
}

// ============ LAYOUT ============
function layout({ title, user, active, content, extraScript = "" }) {
  const isAdmin = user && user.role === "admin";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | ${APP_NAME}</title>
<style>${commonCss()}</style>
</head><body>
<canvas id="matrix"></canvas><div class="scan"></div>
<div class="wrap">
  <div class="topbar">
    <div class="brand glow">💀 ${APP_NAME}<small>${APP_TAG}</small></div>
    <div class="nav">
      <a href="/dashboard" class="${active==='dashboard'?'active':''}">🏠 HOME</a>
      <a href="/phone" class="${active==='phone'?'active':''}">📱 PHONE</a>
      <a href="/tg-username" class="${active==='tg-username'?'active':''}">👤 TG USER</a>
      <a href="/tg-id" class="${active==='tg-id'?'active':''}">🆔 TG ID</a>
      ${isAdmin ? `<a href="/leakosint" class="${active==='leakosint'?'active':''}">🔍 LEAK (OWNER)</a>` : ""}
      ${isAdmin ? `<a href="/admin" class="${active==='admin'?'active':''}">⚙️ ADMIN</a>` : ""}
      <a class="wa" href="https://wa.me/14314527932?text=DARKNESS" target="_blank">📞 CONTACT OWNER</a>
      <a class="logout" href="/logout">⏻ LOGOUT</a>
    </div>
  </div>
  <div class="content">${content}</div>
  <div class="footer">👨‍💻 Developer: ${OWNER} • 💀 ${APP_NAME} • For Educational / OSINT Research Only</div>
</div>
<a class="wa-float" href="https://wa.me/14314527932?text=DARKNESS" target="_blank">📞 DARKNESS</a>
${matrixScript()}
${clientScript(user ? user.id : 0)}
${extraScript}
</body></html>`;
}

// ============ LOGIN ============
function loginHtml(error) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${APP_NAME} // LOGIN</title>
<style>${commonCss()}
body{display:flex;align-items:center;justify-content:center;padding:15px}
.login-card{position:relative;z-index:2;width:390px;max-width:100%;background:rgba(2,14,10,.88);border:1px solid #00ff9d;border-radius:12px;padding:34px 26px;text-align:center;box-shadow:0 0 35px rgba(0,255,157,.2)}
.login-card h1{font-size:22px;color:#00ff9d;margin-bottom:4px}
.login-card .sub{font-size:11px;color:#00e5ff;letter-spacing:2px;margin-bottom:22px}
.login-card form{display:flex;flex-direction:column;gap:11px}
.login-card input{width:100%;padding:13px}
.login-card button{width:100%;padding:13px}
.wa-login{display:block;margin-top:14px;padding:12px;border-radius:6px;text-decoration:none;color:#fff;background:linear-gradient(90deg,#128C7E,#25D366);font-weight:700;font-size:13px}
.note{font-size:11px;color:#7cbfa2;margin-top:14px}
</style></head><body>
<canvas id="matrix"></canvas><div class="scan"></div>
<div class="login-card">
  <h1 class="glow">💀 ${APP_NAME}</h1>
  <div class="sub">${APP_TAG}</div>
  ${error ? `<div class="status err">${esc(error)}</div>` : ""}
  <form method="POST" action="/login">
    <input name="username" placeholder="[ ENTER USERNAME ]" required autofocus>
    <input name="password" type="password" placeholder="[ ENTER PASSWORD ]" required>
    <button type="submit">[ ACCESS TERMINAL ]</button>
  </form>
  <a class="wa-login" href="https://wa.me/14314527932?text=DARKNESS" target="_blank">📞 Contact Owner on WhatsApp</a>
  <div class="note">Message: DARKNESS • Account only provided by Admin</div>
  <div class="note" style="margin-top:18px;color:#4b8f73">👨‍💻 ${OWNER}</div>
</div>
${matrixScript()}
</body></html>`;
}

// ============ DASHBOARD ============
function dashboardPage({ user, logs, maintenance }) {
  const isAdmin = user.role === "admin";
  const logsHtml = logs.length
    ? logs.map(l => `<div style="padding:7px 0;border-bottom:1px solid rgba(0,255,157,.12);font-size:12px"><span class="k">[${esc(l.search_type)}]</span> <span class="v">${esc(l.query)}</span> — ${esc(l.result_summary)} <span style="color:#4b8f73;float:right">${esc(l.created_at)}</span></div>`).join("")
    : `<div style="color:#4b8f73;font-size:12px">No searches yet.</div>`;

  const maintWarn = maintenance === "1" && !isAdmin
    ? `<div class="status err">🔧 SYSTEM UNDER MAINTENANCE — Try again later.</div>` : "";

  const options = [
    ["phone","📱 Phone Number"],
    ["tg_user","👤 Telegram Username"],
    ["tg_id","🆔 Telegram User ID"],
    ["truecaller","📞 Truecaller"],
    ["pakcnic","🇵🇰 Pak CNIC"],
    ["gst","🧾 GST Info"],
    ["pincode","📍 Pincode"],
    ["vehicle","🚗 Vehicle Info"],
    ["ifsc","🏦 IFSC Code"],
    ["ip","🌐 IP Lookup"],
    ["weather","🌦️ Weather"]
  ];
  if (isAdmin) options.push(["leakosint","🔒 Leakosint (Owner)"]);

  const content = `
    ${maintWarn}
    <div class="panel">
      <h2>⚡ SYSTEM STATUS</h2>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
        <span class="badge">👤 USER: ${esc(user.username)}</span>
        <span class="badge" id="creditsBadge">💰 CREDITS: ${user.credits}</span>
        <span class="badge">🛡️ ROLE: ${esc(user.role.toUpperCase())}</span>
      </div>
    </div>

    <div class="panel">
      <h2>🔍 QUICK SEARCH</h2>
      <form id="searchForm" data-type="auto" data-page="dashboard" style="display:flex;gap:8px;flex-wrap:wrap">
        <select id="searchType" style="min-width:180px">
          ${options.map(([v,l]) => `<option value="${v}">${l}</option>`).join("")}
        </select>
        <input id="query" placeholder="Enter phone number, username, email, vehicle no, etc." required style="flex:1;min-width:220px">
        <button type="submit">[ RUN SCAN ]</button>
      </form>
    </div>
    <div id="statusBox" class="status" style="display:none"></div>
    <div id="resultBox" style="display:none"></div>

    <div class="panel">
      <h2>🚀 ALL SEARCH MODULES</h2>
      <div class="grid-menu">
        <a class="menu-card" href="/phone"><div class="ic">📱</div><h3>PHONE NUMBER SEARCH</h3><p>Indian phone number full details.</p></a>
        <a class="menu-card" href="/tg-username"><div class="ic">👤</div><h3>TELEGRAM USERNAME → NUMBER</h3><p>Resolve username to ID, then number.</p></a>
        <a class="menu-card" href="/tg-id"><div class="ic">🆔</div><h3>TELEGRAM USER ID → NUMBER</h3><p>Direct ID to number lookup.</p></a>
        <a class="menu-card" href="/truecaller"><div class="ic">📞</div><h3>TRUECALLER LOOKUP</h3><p>Caller info by phone number.</p></a>
        <a class="menu-card" href="/pakcnic"><div class="ic">🇵🇰</div><h3>PAK CNIC LOOKUP</h3><p>Pakistan CNIC details.</p></a>
        <a class="menu-card" href="/gst"><div class="ic">🧾</div><h3>GST INFO LOOKUP</h3><p>GST by business name.</p></a>
        <a class="menu-card" href="/pincode"><div class="ic">📍</div><h3>PINCODE LOOKUP</h3><p>India pincode details.</p></a>
        <a class="menu-card" href="/vehicle"><div class="ic">🚗</div><h3>VEHICLE INFO</h3><p>RTO vehicle details.</p></a>
        <a class="menu-card" href="/ifsc"><div class="ic">🏦</div><h3>IFSC CODE LOOKUP</h3><p>Bank IFSC details.</p></a>
        <a class="menu-card" href="/ip"><div class="ic">🌐</div><h3>IP LOOKUP</h3><p>IP address details.</p></a>
        <a class="menu-card" href="/weather"><div class="ic">🌦️</div><h3>WEATHER LOOKUP</h3><p>City weather info.</p></a>
        ${isAdmin ? `<a class="menu-card owner" href="/leakosint"><div class="ic">🔒</div><h3>LEAKOSINT (OWNER ONLY)</h3><p>Premium leak database.</p></a>` : ""}
        ${isAdmin ? `<a class="menu-card owner" href="/admin"><div class="ic">⚙️</div><h3>ADMIN CONTROL PANEL</h3><p>Users, credits, maintenance.</p></a>` : ""}
      </div>
    </div>

    <div class="panel">
      <h2>🕘 RECENT LOGS</h2>
      ${logsHtml}
    </div>
  `;
  return layout({ title: "Dashboard", user, active: "dashboard", content });
}

// ============ SEARCH PAGE ============
function searchPage({ user, active, type, title, subtitle, placeholder, icon }) {
  const content = `
    <div class="panel">
      <h2>${icon} ${title}</h2>
      <p style="font-size:12px;color:#8ecfb2;margin-bottom:12px">${subtitle}</p>
      <form id="searchForm" data-type="${type}" data-page="${type}" style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="query" placeholder="${esc(placeholder)}" required style="flex:1;min-width:220px">
        <button type="submit">[ RUN SCAN ]</button>
      </form>
    </div>
    <div id="statusBox" class="status" style="display:none"></div>
    <div id="resultBox" style="display:none"></div>
  `;
  return layout({ title, user, active, content });
}

// ============ ADMIN PAGE ============
function adminPage({ user, users, logs, maintenance, msg }) {
  const userRows = users.map(u => `<tr>
    <td>#${u.id}</td><td>${esc(u.username)}</td><td>${u.credits}</td><td>${esc(u.role)}</td>
    <td>${u.is_blocked ? "🚫 BLOCKED" : "✅ ACTIVE"}</td>
  </tr>`).join("");
  const logRows = logs.map(l => `<tr>
    <td>${esc(l.username || "N/A")}</td><td>${esc(l.search_type)}</td><td>${esc(l.query)}</td>
    <td>${esc(l.result_summary)}</td><td>${esc(l.created_at)}</td>
  </tr>`).join("");

  const content = `
    <div class="panel">
      <h2>⚙️ ADMIN CONTROL PANEL</h2>
      ${msg ? `<div class="status ok">${esc(msg)}</div>` : ""}
      <form method="post" action="/admin/toggle_maintenance" style="margin-bottom:12px">
        <button type="submit" class="${maintenance === "1" ? "danger" : ""}">🔧 TOGGLE MAINTENANCE (CURRENT: ${maintenance === "1" ? "ON" : "OFF"})</button>
      </form>
      <form method="post" action="/admin/create_user" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <input name="username" id="newUsername" placeholder="New Username" required>
        <input name="password" id="newPassword" placeholder="New Password" required>
        <input name="credits" type="number" value="3" min="1" style="width:90px">
        <button type="submit">➕ CREATE USER</button>
        <button type="button" class="cyan" onclick="genCreds()">🎲 RANDOM ID/PASS</button>
      </form>
      <form method="post" action="/admin/add_credits" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <input name="user_id" type="number" placeholder="User ID" required>
        <input name="amount" type="number" placeholder="+Credits" required style="width:100px">
        <button type="submit">💰 ADD CREDITS</button>
      </form>
      <form method="post" action="/admin/toggle_block" style="display:flex;gap:8px;flex-wrap:wrap">
        <input name="user_id" type="number" placeholder="User ID" required>
        <button type="submit" class="danger">🚫 BLOCK / UNBLOCK</button>
      </form>
    </div>
    <div class="panel">
      <h2>👥 USERS (${users.length})</h2>
      <div style="overflow-x:auto"><table>
        <tr><th>ID</th><th>USERNAME</th><th>CREDITS</th><th>ROLE</th><th>STATUS</th></tr>
        ${userRows}
      </table></div>
    </div>
    <div class="panel">
      <h2>🕘 RECENT SEARCHES (50)</h2>
      <div style="overflow-x:auto"><table>
        <tr><th>USER</th><th>TYPE</th><th>QUERY</th><th>SUMMARY</th><th>TIME</th></tr>
        ${logRows || '<tr><td colspan="5" style="color:#4b8f73">No logs</td></tr>'}
      </table></div>
    </div>
  `;
  const script = `<script>
function genCreds(){
  const u="user"+Math.floor(100000+Math.random()*900000);
  const p=Math.random().toString(36).slice(-8);
  document.getElementById("newUsername").value=u;
  document.getElementById("newPassword").value=p;
}
</script>`;
  return layout({ title: "Admin", user, active: "admin", content, extraScript: script });
}

// ============ AUTH ============
async function getAuthUser(request, env) {
  const sid = getCookie(request, COOKIE_NAME);
  if (!sid) return null;
  const userId = await verifySession(sid);
  if (!userId) return null;
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  return user || null;
}

// ============ ROUTES ============
async function handleLoginGet(request, env, url) {
  await ensureSchema(env);
  await ensureAdmin(env);
  const sid = getCookie(request, COOKIE_NAME);
  if (await verifySession(sid)) return Response.redirect(new URL("/dashboard", url), 302);
  return new Response(loginHtml(url.searchParams.get("error")), { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
async function handleLoginPost(request, env, url) {
  await ensureSchema(env);
  await ensureAdmin(env);
  const form = await request.formData();
  const username = String(form.get("username") || "").trim();
  const password = String(form.get("password") || "");
  const user = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return Response.redirect(new URL("/login?error=Invalid+credentials", url), 302);
  }
  if (user.is_blocked) return Response.redirect(new URL("/login?error=Account+blocked", url), 302);
  const token = await signSession(user.id);
  return new Response(null, { status: 302, headers: { Location: "/dashboard", "Set-Cookie": setSessionCookie(token) } });
}
async function handleDashboard(request, env, url) {
  const user = await getAuthUser(request, env);
  if (!user) return Response.redirect(new URL("/login", url), 302);
  const logsRes = await env.DB.prepare("SELECT * FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 10").bind(user.id).all();
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  const maintenance = mRes ? mRes.value : "0";
  const html = dashboardPage({ user, logs: logsRes.results || [], maintenance });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
async function handleSearchPage(request, env, url, config) {
  const user = await getAuthUser(request, env);
  if (!user) return Response.redirect(new URL("/login", url), 302);
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  const maintenance = mRes ? mRes.value : "0";
  if (maintenance === "1" && user.role !== "admin") {
    const content = `<div class="panel"><h2>🔧 MAINTENANCE</h2><div class="status err">System is under maintenance. Please try again later.</div></div>`;
    return new Response(layout({ title: "Maintenance", user, active: config.active, content }), { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  if (config.ownerOnly && user.role !== "admin") {
    const content = `<div class="panel"><h2>🔒 ACCESS DENIED</h2><div class="status err">Owner-only module. Access denied.</div></div>`;
    return new Response(layout({ title: "Access Denied", user, active: "dashboard", content }), { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  const html = searchPage({
    user, active: config.active, type: config.type,
    title: config.title, subtitle: config.subtitle,
    placeholder: config.placeholder, icon: config.icon
  });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
async function handleAdminPage(request, env, url) {
  const user = await getAuthUser(request, env);
  if (!user) return Response.redirect(new URL("/login", url), 302);
  if (user.role !== "admin") return new Response("Access denied", { status: 403 });
  const usersRes = await env.DB.prepare("SELECT * FROM users ORDER BY id DESC").all();
  const logsRes = await env.DB.prepare("SELECT l.*, u.username FROM logs l LEFT JOIN users u ON l.user_id=u.id ORDER BY l.id DESC LIMIT 50").all();
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  const maintenance = mRes ? mRes.value : "0";
  const msg = url.searchParams.get("msg");
  const html = adminPage({ user, users: usersRes.results || [], logs: logsRes.results || [], maintenance, msg });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
async function handleSearchApi(request, env) {
  const jh = { "Content-Type": "application/json" };
  const user = await getAuthUser(request, env);
  if (!user) return new Response(JSON.stringify({ error: "Not logged in" }), { status: 401, headers: jh });
  let body;
  try { body = await request.json(); } catch (e) { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: jh }); }
  let stype = String(body.type || "phone").trim();
  const query = String(body.query || "").trim();
  const allTypes = ["phone","tg_user","tg_id","truecaller","pakcnic","gst","pincode","vehicle","ifsc","ip","weather","leakosint"];
  if (!allTypes.includes(stype)) return new Response(JSON.stringify({ error: "Invalid search type" }), { status: 400, headers: jh });
  if (query.length < 2) return new Response(JSON.stringify({ error: "Query too short" }), { status: 400, headers: jh });
  if (stype === "tg_id" && !/^\d+$/.test(query)) return new Response(JSON.stringify({ error: "Telegram ID must be numeric" }), { status: 400, headers: jh });
  if (stype === "leakosint" && user.role !== "admin") return new Response(JSON.stringify({ error: "Leakosint is Owner-only. Access denied." }), { status: 403, headers: jh });
  if (user.is_blocked) return new Response(JSON.stringify({ error: "Account blocked" }), { status: 403, headers: jh });
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  if ((mRes && mRes.value === "1") && user.role !== "admin") return new Response(JSON.stringify({ error: "Maintenance ON" }), { status: 503, headers: jh });
  if (user.credits <= 0) return new Response(JSON.stringify({ error: "No credits left. Contact admin.", remaining_credits: 0 }), { status: 402, headers: jh });
  const newCredits = user.credits - 1;
  await env.DB.prepare("UPDATE users SET credits = ? WHERE id = ?").bind(newCredits, user.id).run();
  try {
    const result = await performSearch(stype, query, user);
    if (!result) {
      await env.DB.prepare("UPDATE users SET credits = credits + 1 WHERE id = ?").bind(user.id).run();
      const upd = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(user.id).first();
      return new Response(JSON.stringify({ error: "No records found", refunded: true, remaining_credits: upd ? upd.credits : 0 }), { status: 404, headers: jh });
    }
    await env.DB.prepare("INSERT INTO logs (user_id, query, search_type, result_summary) VALUES (?,?,?,?)")
      .bind(user.id, query, stype, (result.summary || "").slice(0, 200)).run();
    return new Response(JSON.stringify({ success: true, data: result, remaining_credits: newCredits }), { headers: jh });
  } catch (e) {
    await env.DB.prepare("UPDATE users SET credits = credits + 1 WHERE id = ?").bind(user.id).run();
    const upd = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(user.id).first();
    return new Response(JSON.stringify({ error: e.message, refunded: true, remaining_credits: upd ? upd.credits : 0 }), { status: 500, headers: jh });
  }
}
async function requireAdmin(request, env) {
  const user = await getAuthUser(request, env);
  if (!user || user.role !== "admin") return null;
  return user;
}
async function handleAdminCreateUser(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const form = await request.formData();
  const username = String(form.get("username") || "").trim();
  const password = String(form.get("password") || "").trim();
  const credits = parseInt(form.get("credits") || "3", 10) || 3;
  if (!username || !password) return Response.redirect(new URL("/admin?msg=Username+and+password+required", url), 302);
  try {
    const hash = await hashPassword(password);
    await env.DB.prepare("INSERT INTO users (username, password_hash, credits, role) VALUES (?,?,?,?)").bind(username, hash, credits, "user").run();
    return Response.redirect(new URL("/admin?msg=User+created+with+"+credits+"+credits", url), 302);
  } catch (e) {
    return Response.redirect(new URL("/admin?msg=Username+already+exists", url), 302);
  }
}
async function handleAdminAddCredits(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const form = await request.formData();
  const userId = parseInt(form.get("user_id") || "0", 10);
  const amount = parseInt(form.get("amount") || "0", 10);
  await env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(amount, userId).run();
  return Response.redirect(new URL("/admin?msg=Added+"+amount+"+credits+to+user+"+userId, url), 302);
}
async function handleAdminToggleBlock(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const form = await request.formData();
  const userId = parseInt(form.get("user_id") || "0", 10);
  const user = await env.DB.prepare("SELECT is_blocked FROM users WHERE id = ?").bind(userId).first();
  if (user) {
    const nv = user.is_blocked ? 0 : 1;
    await env.DB.prepare("UPDATE users SET is_blocked = ? WHERE id = ?").bind(nv, userId).run();
    return Response.redirect(new URL("/admin?msg=User+"+userId+(nv?"+blocked":"+unblocked"), url), 302);
  }
  return Response.redirect(new URL("/admin?msg=User+not+found", url), 302);
}
async function handleAdminToggleMaintenance(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const current = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  const nv = (current && current.value === "1") ? "0" : "1";
  await env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('maintenance', ?)").bind(nv).run();
  return Response.redirect(new URL("/admin?msg=Maintenance+"+(nv==="1"?"ON":"OFF"), url), 302);
}

// ============ MAIN ============
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    try {
      if (path === "/" && method === "GET") return Response.redirect(new URL("/dashboard", url), 302);
      if (path === "/login" && method === "GET") return await handleLoginGet(request, env, url);
      if (path === "/login" && method === "POST") return await handleLoginPost(request, env, url);
      if (path === "/logout") return new Response(null, { status: 302, headers: { Location: "/login", "Set-Cookie": clearSessionCookie() } });
      if (path === "/dashboard" && method === "GET") return await handleDashboard(request, env, url);

      if (path === "/phone" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "phone", type: "phone",
          title: "PHONE NUMBER LOOKUP",
          subtitle: "Search Indian phone number for full name, address, documents and circle.",
          placeholder: "Enter 10-digit or 12-digit phone number",
          icon: "📱"
        });
      }
      if (path === "/tg-username" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "tg-username", type: "tg_user",
          title: "TELEGRAM USERNAME → NUMBER",
          subtitle: "Resolve Telegram username to ID, then fetch linked phone number.",
          placeholder: "Enter Telegram username (e.g. @username)",
          icon: "👤"
        });
      }
      if (path === "/tg-id" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "tg-id", type: "tg_id",
          title: "TELEGRAM USER ID → NUMBER",
          subtitle: "Direct Telegram User ID lookup for linked phone number.",
          placeholder: "Enter Telegram User ID",
          icon: "🆔"
        });
      }
      if (path === "/truecaller" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "truecaller", type: "truecaller",
          title: "TRUECALLER LOOKUP",
          subtitle: "Get caller info by phone number.",
          placeholder: "Enter phone number",
          icon: "📞"
        });
      }
      if (path === "/pakcnic" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "pakcnic", type: "pakcnic",
          title: "PAK CNIC LOOKUP",
          subtitle: "Pakistan CNIC details lookup.",
          placeholder: "Enter 13-digit CNIC",
          icon: "🇵🇰"
        });
      }
      if (path === "/gst" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "gst", type: "gst",
          title: "GST INFO LOOKUP",
          subtitle: "Search GST details by business name.",
          placeholder: "Enter business name",
          icon: "🧾"
        });
      }
      if (path === "/pincode" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "pincode", type: "pincode",
          title: "PINCODE LOOKUP",
          subtitle: "India pincode details.",
          placeholder: "Enter 6-digit pincode",
          icon: "📍"
        });
      }
      if (path === "/vehicle" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "vehicle", type: "vehicle",
          title: "VEHICLE INFO",
          subtitle: "RTO vehicle details lookup.",
          placeholder: "Enter vehicle number",
          icon: "🚗"
        });
      }
      if (path === "/ifsc" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "ifsc", type: "ifsc",
          title: "IFSC CODE LOOKUP",
          subtitle: "Bank IFSC details lookup.",
          placeholder: "Enter IFSC code",
          icon: "🏦"
        });
      }
      if (path === "/ip" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "ip", type: "ip",
          title: "IP LOOKUP",
          subtitle: "IP address details lookup.",
          placeholder: "Enter IP address",
          icon: "🌐"
        });
      }
      if (path === "/weather" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "weather", type: "weather",
          title: "WEATHER LOOKUP",
          subtitle: "City weather info lookup.",
          placeholder: "Enter city name",
          icon: "🌦️"
        });
      }

      if (path === "/leakosint" && method === "GET") {
        return await handleSearchPage(request, env, url, {
          active: "leakosint", ownerOnly: true, type: "leakosint",
          title: "LEAKOSINT DATABASE SEARCH (OWNER ONLY)",
          subtitle: "Search across leak databases. Restricted to Owner.",
          placeholder: "Enter phone / email / name / username",
          icon: "🔒"
        });
      }

      if (path === "/api/search" && method === "POST") return await handleSearchApi(request, env);

      if (path === "/admin" && method === "GET") return await handleAdminPage(request, env, url);
      if (path === "/admin/create_user" && method === "POST") return await handleAdminCreateUser(request, env, url);
      if (path === "/admin/add_credits" && method === "POST") return await handleAdminAddCredits(request, env, url);
      if (path === "/admin/toggle_block" && method === "POST") return await handleAdminToggleBlock(request, env, url);
      if (path === "/admin/toggle_maintenance" && method === "POST") return await handleAdminToggleMaintenance(request, env, url);

      return new Response("404 Not Found", { status: 404 });
    } catch (e) {
      return new Response("Server error: " + e.message, { status: 500 });
    }
  }
};
