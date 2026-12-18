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
html,body{min-height:100vh;background:linear-gradient(rgba(2,8,5,.65),rgba(2,8,5,.85)),url('data:image/jpeg;base64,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') center center/cover no-repeat fixed;color:#d8ffe8;overflow-x:hidden}
#matrix{position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;opacity:.12}
.scan{position:fixed;inset:0;z-index:1;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,255,157,.04) 0 1px,transparent 1px 3px)}
.glow{text-shadow:0 0 8px #00ff9d,0 0 18px rgba(0,255,157,.5)}
.wrap{position:relative;z-index:2;min-height:100vh;display:flex;flex-direction:column}
.topbar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:12px 18px;background:rgba(0,15,10,.72);border-bottom:1px solid rgba(0,255,157,.35);backdrop-filter:blur(8px)}
.brand{font-size:18px;font-weight:900;color:#00ff9d;letter-spacing:1.5px}
.brand small{display:block;font-size:10px;color:#00e5ff;letter-spacing:2px;font-weight:400}
.nav{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.nav a{padding:8px 12px;border:1px solid rgba(0,255,157,.25);border-radius:6px;color:#9fffe0;text-decoration:none;font-size:12px;background:rgba(0,255,157,.05);transition:.15s}
.nav a:hover,.nav a.active{background:rgba(0,255,157,.18);border-color:#00ff9d;color:#fff;box-shadow:0 0 12px rgba(0,255,157,.35)}
.nav a.wa{border-color:rgba(37,211,102,.5);color:#8dffb8}
.nav a.logout{border-color:rgba(255,60,60,.5);color:#ff8a8a}
.content{flex:1;width:100%;max-width:1050px;margin:18px auto;padding:0 14px}
.panel{background:rgba(2,14,10,.72);backdrop-filter:blur(8px);border:1px solid rgba(0,255,157,.35);border-radius:10px;padding:18px;margin-bottom:16px;box-shadow:0 0 25px rgba(0,255,157,.08), inset 0 0 25px rgba(0,255,157,.03);backdrop-filter:blur(6px)}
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
.login-card{position:relative;z-index:2;width:390px;max-width:100%;background:rgba(2,14,10,.75);backdrop-filter:blur(10px);border:1px solid #00ff9d;border-radius:12px;padding:34px 26px;text-align:center;box-shadow:0 0 35px rgba(0,255,157,.2)}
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
