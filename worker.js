// =====================================
// RAJPUT INFO - PREMIUM OSINT PORTAL
// Fixed APIs + Fallbacks + Black & Gold UI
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
  pincode_fb: "https://api.postalpincode.in/pincode/{}",
  vehicle:    "https://vehicleinfo-byrack.vercel.app/api?search={}",
  ifsc:       "https://vercei-kappa.vercel.app/ifsc?code={}",
  ip:         "https://ip-dwy8.onrender.com/api/rackipapi?ip={}",
  ip_fb:      "http://ip-api.com/json/{}",
  weather:    "https://rack-weather.vercel.app/api/weather/{}"
};

const APP_NAME = "RAJPUT INFO";
const APP_TAG = "PREMIUM OSINT PORTAL";
const OWNER = "@AnonymouschatbotR";
const WHATSAPP_URL = "https://wa.me/14314527932?text=DARKNESS";
const ADMIN_USERNAME = "moridipak";
const ADMIN_PASSWORD = "moridipak123";
const SECRET = "rajput-infoxxx-premium-secret-2026";
const COOKIE_NAME = "session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
  "Accept": "application/json, text/plain, */*"
};

const TOOLS = [
  { id: "phone",      name: "Phone Lookup",      icon: "📱", desc: "Find Phone Details",        ph: "Enter 10-digit Phone Number",       badge: "HOT",   ownerOnly: false },
  { id: "tg_user",    name: "TG Username",       icon: "✈️", desc: "Username → ID → Number",    ph: "Enter @username",                   badge: "",      ownerOnly: false },
  { id: "tg_id",      name: "TG ID Lookup",      icon: "🆔", desc: "Search Telegram ID",        ph: "Enter Telegram User ID",            badge: "",      ownerOnly: false },
  { id: "truecaller", name: "Truecaller",        icon: "📞", desc: "Caller Intelligence",       ph: "Enter Phone Number",                badge: "VIP",   ownerOnly: false },
  { id: "vehicle",    name: "Vehicle Info",      icon: "🚗", desc: "Get Vehicle Info",          ph: "Enter Vehicle No (e.g. RJ14CV0002)", badge: "",      ownerOnly: false },
  { id: "ifsc",       name: "IFSC Lookup",       icon: "🏦", desc: "Bank IFSC Details",         ph: "Enter IFSC Code (e.g. SBIN0001234)", badge: "",     ownerOnly: false },
  { id: "pakcnic",    name: "Pak CNIC",          icon: "🇵🇰", desc: "Pakistan CNIC Details",    ph: "Enter 13-digit CNIC",               badge: "",      ownerOnly: false },
  { id: "pincode",    name: "Pincode Search",    icon: "📍", desc: "Search by Pincode",         ph: "Enter 6-digit Pincode",             badge: "",      ownerOnly: false },
  { id: "gst",        name: "GST Info",          icon: "🧾", desc: "GST Business Search",       ph: "Enter Business Name",               badge: "",      ownerOnly: false },
  { id: "ip",         name: "IP Lookup",         icon: "🌐", desc: "IP Address Details",        ph: "Enter IP Address",                  badge: "",      ownerOnly: false },
  { id: "weather",    name: "Weather",           icon: "🌦️", desc: "City Weather Info",         ph: "Enter City Name",                   badge: "",      ownerOnly: false },
  { id: "leakosint",  name: "Leakosint VIP",     icon: "🔒", desc: "Owner Only Leak Search",    ph: "Enter Email / Phone / Name",        badge: "OWNER", ownerOnly: true  }
];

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
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, credits INTEGER DEFAULT 3, role TEXT DEFAULT 'user', is_blocked INTEGER DEFAULT 0, is_premium INTEGER DEFAULT 0, premium_until TEXT DEFAULT '', created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY, user_id INTEGER, query TEXT, search_type TEXT DEFAULT 'phone', result_summary TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)").run();
    await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('maintenance', '0')").run();
    try { await env.DB.prepare("ALTER TABLE users ADD COLUMN is_premium INTEGER DEFAULT 0").run(); } catch (e) {}
    try { await env.DB.prepare("ALTER TABLE users ADD COLUMN premium_until TEXT DEFAULT ''").run(); } catch (e) {}
  } catch (e) {}
}
async function ensureAdmin(env) {
  const existing = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(ADMIN_USERNAME).first();
  if (!existing) {
    const hash = await hashPassword(ADMIN_PASSWORD);
    await env.DB.prepare("INSERT INTO users (username, password_hash, credits, role, is_premium, premium_until) VALUES (?,?,?,?,?,?)")
      .bind(ADMIN_USERNAME, hash, 999999, "admin", 1, "18-12-2027").run();
  } else {
    await env.DB.prepare("UPDATE users SET role='admin', is_premium=1 WHERE username=?").bind(ADMIN_USERNAME).run();
  }
}

// ============ ROBUST FETCH (60s timeout for Render cold start) ============
async function fetchJson(url, options = {}, timeoutMs = 30000) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const opts = {
      method: options.method || "GET",
      headers: Object.assign({}, HEADERS, options.headers || {}),
      signal: ctrl.signal
    };
    if (options.body) opts.body = options.body;
    const res = await fetch(url, opts);
    clearTimeout(timer);
    if (!res.ok) return { data: null, error: "HTTP " + res.status };
    const txt = await res.text();
    try { return { data: JSON.parse(txt), error: null }; }
    catch (e) { return { data: null, error: "Invalid JSON" }; }
  } catch (e) {
    return { data: null, error: e.name === "AbortError" ? "Timeout" : e.message };
  }
}

// ============ FORMATTERS ============
function cleanAddress(addr) {
  if (!addr) return "";
  return String(addr).split("!").map(x => x.trim()).filter(Boolean).join(", ");
}
function stripHtml(s) {
  return String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}
function prettyKey(k) {
  return String(k).replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}
function extractTgId(data) {
  if (!data) return null;
  if (typeof data === "number" || typeof data === "string") {
    const s = String(data).trim();
    return /^\d{5,}$/.test(s) ? s : null;
  }
  if (typeof data !== "object") return null;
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
function flattenObj(obj, prefix = "", skipCredits = true) {
  const out = [];
  if (obj == null) return out;
  const PROVIDER_CREDITS = ["kihoerack","yeuiin","your_father_786k","cryptogatherings","rackcraft","yeaiek"];
  const SKIP = new Set(["success","status","api_name","credits","developer","notice","note","duration_ms","response_time_ms","usage_tracked","used","limit","key","price","remaining_balance","search time","numofdatabase","numofresults"]);
  if (typeof obj !== "object") {
    if (prefix) out.push({ k: prefix, v: String(obj) });
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, i) => {
      const p = prefix ? prefix + " #" + (i + 1) : "#" + (i + 1);
      out.push(...flattenObj(item, p, skipCredits));
    });
    return out;
  }
  for (const [rawK, rawV] of Object.entries(obj)) {
    if (rawV == null || rawV === "" || (Array.isArray(rawV) && rawV.length === 0)) continue;
    const kl = rawK.toLowerCase();
    if (skipCredits && SKIP.has(kl)) continue;
    if (typeof rawV !== "object" && String(rawV).includes("***")) continue;
    if (typeof rawV === "string") {
      if (skipCredits && (kl === "owner" || kl === "admin" || kl === "group" || kl === "author") && rawV.trim().startsWith("@")) continue;
      let hit = false;
      for (const p of PROVIDER_CREDITS) if (rawV.toLowerCase().includes(p)) { hit = true; break; }
      if (hit) continue;
    }
    const label = prettyKey(rawK);
    const full = prefix ? prefix + " • " + label : label;
    if (typeof rawV === "object") out.push(...flattenObj(rawV, full, skipCredits));
    else out.push({ k: full, v: String(rawV) });
  }
  return out;
}
function makeResult(query, type, title, records, summary) {
  return {
    query, type, total: records.length,
    sources: [{ name: title, info: "", records }],
    summary: summary || (records.length + " record(s) found")
  };
}

// Phone formatter
function formatPhoneUniversal(data, query) {
  if (!data) return null;
  const records = [];
  const MAP = { mobile:"📞 Mobile", phone:"📞 Mobile", Phone:"📞 Mobile", alt:"📞 Alt Number", Phone2:"📞 Alt", Phone3:"📞 Alt", Phone4:"📞 Alt", name:"👤 Name", FullName:"👤 Name", fullname:"👤 Name", fname:"👨 Father", TheNameOfTheFather:"👨 Father", id:"🪪 ID", DocumentNumber:"🪪 Doc", PassportNumber:"📔 Passport", circle:"📡 Circle", Region:"📡 Region", email:"📧 Email", Email:"📧 Email", address:"🏠 Address", Adres:"🏠 Address", Address:"🏠 Address" };
  const mapRec = (rec) => {
    const fields = [];
    for (const [k, v] of Object.entries(rec)) {
      if (v == null || v === "" || String(v).includes("***")) continue;
      const lbl = MAP[k]; if (!lbl) continue;
      let val = String(v);
      if (k === "address" || k === "Adres" || k === "Address") val = cleanAddress(val);
      if (val) fields.push({ k: lbl, v: val });
    }
    return fields;
  };
  let arr = null;
  if (Array.isArray(data)) arr = data;
  else if (Array.isArray(data.data)) arr = data.data;
  else if (Array.isArray(data.records)) arr = data.records;
  else if (Array.isArray(data.results)) arr = data.results;
  if (arr) {
    for (const r of arr) { if (r && typeof r === "object") { const f = mapRec(r); if (f.length) records.push(f); } }
  }
  if (!records.length && data.data && typeof data.data === "object" && !Array.isArray(data.data)) {
    for (const src of Object.values(data.data)) {
      if (src && typeof src === "object" && Array.isArray(src.records)) {
        for (const r of src.records) { if (r && typeof r === "object") { const f = mapRec(r); if (f.length) records.push(f); } }
      }
    }
  }
  if (!records.length) { const f = mapRec(data); if (f.length) records.push(f); }
  if (!records.length) return null;
  const seen = new Set(); const uniq = [];
  for (const f of records) { const key = JSON.stringify(f); if (!seen.has(key)) { seen.add(key); uniq.push(f); } }
  return uniq.length ? makeResult(query, "phone", "PHONE NUMBER DATABASE", uniq, uniq.length + " unique records found") : null;
}

// TG formatter
function formatTg(data, username, tgId, query) {
  if (!data) return null;
  const fields = [];
  let info = "";
  if (data.number || data.country || data.country_code) {
    if (username) fields.push({ k: "👤 Username", v: username });
    fields.push({ k: "🆔 Telegram ID", v: String(tgId) });
    if (data.country) fields.push({ k: "🌍 Country", v: String(data.country) });
    if (data.country_code) fields.push({ k: "☎️ Country Code", v: String(data.country_code) });
    if (data.number) fields.push({ k: "📞 Phone Number", v: String(data.number) });
  } else if (data.result && typeof data.result === "object") {
    const res = data.result;
    if (Array.isArray(res.notes)) info = res.notes.map(stripHtml).join(" | ");
    const fs = (res.fields && typeof res.fields === "object") ? res.fields : res;
    if (username) fields.push({ k: "👤 Username", v: username });
    for (const [k, v] of Object.entries(fs)) {
      if (k === "notes" || v == null || v === "" || String(v).includes("***")) continue;
      fields.push({ k: prettyKey(k), v: String(v) });
    }
  } else {
    fields.push(...flattenObj(data));
  }
  if (!fields.length) return null;
  const r = makeResult(query, "tg", "TELEGRAM INTELLIGENCE REPORT", [fields], "Telegram intelligence found");
  if (info) r.sources[0].info = info;
  return r;
}

// Leakosint formatter
function formatLeakosint(data, query) {
  if (!data || typeof data !== "object") return null;
  if ("Error code" in data) return null;
  if (data.NumOfResults === 0 || (data.List && Object.keys(data.List).length === 1 && data.List["No results found"])) return null;
  const lst = data.List || {};
  const records = [];
  let total = 0;
  for (const [dbName, dbInfo] of Object.entries(lst)) {
    if (!dbInfo || dbName === "No results found") continue;
    const raw = dbInfo.Data || [];
    const info = stripHtml(dbInfo.InfoLeak || "");
    for (const rec of raw) {
      if (!rec || !Object.keys(rec).length) continue;
      const fields = [];
      for (const [k, v] of Object.entries(rec)) {
        if (v == null || v === "" || String(v).includes("***")) continue;
        fields.push({ k: prettyKey(k), v: String(v) });
      }
      if (fields.length) {
        fields.unshift({ k: "📦 Database", v: dbName });
        if (info) fields.unshift({ k: "ℹ Leak Info", v: info });
        records.push(fields); total++;
      }
    }
  }
  if (!records.length) return null;
  return makeResult(query, "leakosint", "LEAKOSINT DATABASE", records, total + " record(s) found");
}

// Dedicated parsers based on real curl responses
function formatGst(data, query) {
  if (!data || !data.results) return null;
  const records = [];
  for (const [provider, pval] of Object.entries(data.results)) {
    if (!pval || typeof pval !== "object") continue;
    for (const [arrKey, arrVal] of Object.entries(pval)) {
      if (Array.isArray(arrVal)) {
        for (const item of arrVal) {
          if (!item || typeof item !== "object") continue;
          const fields = flattenObj(item);
          if (fields.length) records.push(fields);
        }
      }
    }
  }
  return records.length ? makeResult(query, "gst", "GST BUSINESS RECORDS", records, records.length + " GST record(s) found") : null;
}

function formatVehicle(data, query) {
  if (!data || !data.response) return null;
  const resp = data.response;
  const fields = [];
  if (data.regNo) fields.push({ k: "🔢 Registration No", v: String(data.regNo) });
  if (resp.rtoData && typeof resp.rtoData === "object") {
    if (resp.rtoData.rtoName) fields.push({ k: "🏢 RTO Name", v: String(resp.rtoData.rtoName) });
    if (resp.rtoData.statename) fields.push({ k: "📍 State", v: String(resp.rtoData.statename) });
    if (resp.rtoData.rtoCode) fields.push({ k: "🏷 RTO Code", v: String(resp.rtoData.rtoCode) });
  }
  const rest = flattenObj(resp, "", true).filter(f => !f.k.startsWith("RtoData"));
  fields.push(...rest);
  if (!fields.length) return null;
  return makeResult(query, "vehicle", "VEHICLE RTO RECORD", [fields], "Vehicle details found");
}

function formatIfsc(data, query) {
  if (!data) return null;
  const inner = data.data || data;
  if (!inner || typeof inner !== "object") return null;
  const fields = flattenObj(inner, "", true);
  return fields.length ? makeResult(query, "ifsc", "BANK IFSC RECORD", [fields], "Bank IFSC details found") : null;
}

function formatWeather(data, query) {
  if (!data || !data.data) return null;
  const d = data.data;
  const fields = [];
  if (d.city) {
    if (d.city.name) fields.push({ k: "🏙 City", v: d.city.name });
    if (d.city.state) fields.push({ k: "📍 State", v: d.city.state });
    if (d.city.country) fields.push({ k: "🌍 Country", v: d.city.country });
  }
  if (d.current) {
    if (d.current.weather && d.current.weather.description) fields.push({ k: "🌤 Weather", v: d.current.weather.icon + " " + d.current.weather.description });
    if (d.current.temperature) {
      if (d.current.temperature.actual_c != null) fields.push({ k: "🌡 Temp Actual", v: d.current.temperature.actual_c + "°C" });
      if (d.current.temperature.feels_like_c != null) fields.push({ k: "🤔 Feels Like", v: d.current.temperature.feels_like_c + "°C" });
    }
    if (d.current.atmosphere) {
      if (d.current.atmosphere.humidity_percent != null) fields.push({ k: "💧 Humidity", v: d.current.atmosphere.humidity_percent + "%" });
    }
  }
  fields.push(...flattenObj(d, "Data", true).filter(f => !f.k.startsWith("City") && !f.k.startsWith("Current")));
  return fields.length ? makeResult(query, "weather", "WEATHER REPORT", [fields], "Weather info found") : null;
}

function formatPincode(data, query) {
  if (!data) return null;
  const records = [];
  if (Array.isArray(data)) {
    for (const item of data) {
      if (!item || item.Status !== "Success" || !Array.isArray(item.PostOffice)) continue;
      for (const po of item.PostOffice) {
        const fields = flattenObj(po);
        if (fields.length) records.push(fields);
      }
    }
  } else if (typeof data === "object") {
    const fields = flattenObj(data);
    if (fields.length) records.push(fields);
  }
  return records.length ? makeResult(query, "pincode", "PINCODE DIRECTORY", records, records.length + " post office(s) found") : null;
}

function formatIp(data, query) {
  if (!data) return null;
  const fields = flattenObj(data);
  return fields.length ? makeResult(query, "ip", "IP INTELLIGENCE", [fields], "IP details found") : null;
}

function formatTruecaller(data, query) {
  if (!data) return null;
  const inner = data.data || data;
  const fields = flattenObj(inner, "", true);
  return fields.length ? makeResult(query, "truecaller", "TRUECALLER INTELLIGENCE", [fields], "Caller info found") : null;
}

// ============ SEARCH ROUTER ============
async function performSearch(stype, query, user) {
  if (stype === "leakosint") {
    if (user.role !== "admin") return { result: null, error: "Leakosint VIP is Owner-only." };
    const r = await fetchJson(LEAKOSINT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: LEAKOSINT_TOKEN, request: query, limit: 100, lang: "en", type: "json" })
    }, 60000);
    if (r.error) return { result: null, error: "Leakosint: " + r.error };
    const res = formatLeakosint(r.data, query);
    if (res) return { result: res };
    return { result: null, error: "Leakosint: No results found for this query (NumOfResults=0)" };
  }

  if (stype === "phone") {
    const r1 = await fetchJson(PHONE_API_NUM2INFO.replace("{}", encodeURIComponent(query)), {}, 25000);
    if (!r1.error) {
      const f1 = formatPhoneUniversal(r1.data, query);
      if (f1) return { result: f1 };
    }
    const r2 = await fetchJson(PHONE_API_DEEP.replace("{}", encodeURIComponent(query)), {}, 25000);
    if (!r2.error) {
      const f2 = formatPhoneUniversal(r2.data, query);
      if (f2) return { result: f2 };
    }
    return { result: null, error: "Phone Lookup: No records found in both APIs" };
  }

  if (stype === "tg_user") {
    const uname = query.replace(/^@/, "");
    const rId = await fetchJson(TG_ID_API.replace("{}", uname), {}, 20000);
    if (rId.error) return { result: null, error: "TG ID API: " + rId.error };
    const tgId = extractTgId(rId.data);
    if (!tgId) return { result: null, error: "TG ID API: Username not found" };
    const r1 = await fetchJson(TG_NUM_API_1.replace("{}", tgId), {}, 25000);
    if (!r1.error) { const f = formatTg(r1.data, "@" + uname, tgId, query); if (f) return { result: f }; }
    const r2 = await fetchJson(TG_NUM_API_2.replace("{}", tgId), {}, 25000);
    if (!r2.error) { const f = formatTg(r2.data, "@" + uname, tgId, query); if (f) return { result: f }; }
    return { result: null, error: "Number not found for TG ID " + tgId };
  }

  if (stype === "tg_id") {
    const r1 = await fetchJson(TG_NUM_API_1.replace("{}", query), {}, 25000);
    if (!r1.error) { const f = formatTg(r1.data, null, query, query); if (f) return { result: f }; }
    const r2 = await fetchJson(TG_NUM_API_2.replace("{}", query), {}, 25000);
    if (!r2.error) { const f = formatTg(r2.data, null, query, query); if (f) return { result: f }; }
    return { result: null, error: "Number not found for TG ID " + query };
  }

  if (stype === "truecaller") {
    const r = await fetchJson(APIS.truecaller.replace("{}", encodeURIComponent(query)), {}, 60000);
    if (r.error) return { result: null, error: "Truecaller: " + r.error };
    const f = formatTruecaller(r.data, query);
    return f ? { result: f } : { result: null, error: "Truecaller: No records found" };
  }

  if (stype === "pakcnic") {
    const r = await fetchJson(APIS.pakcnic.replace("{}", encodeURIComponent(query)), {}, 60000);
    if (r.error) return { result: null, error: "PakCNIC: " + r.error };
    const inner = r.data && (r.data.data || r.data);
    const fields = flattenObj(inner, "", true);
    return fields.length ? { result: makeResult(query, "pakcnic", "PAK CNIC RECORD", [fields], "CNIC details found") } : { result: null, error: "PakCNIC: No records found" };
  }

  if (stype === "gst") {
    const r = await fetchJson(APIS.gst.replace("{}", encodeURIComponent(query)), {}, 25000);
    if (r.error) return { result: null, error: "GST: " + r.error };
    const f = formatGst(r.data, query);
    return f ? { result: f } : { result: null, error: "GST: No records found" };
  }

  if (stype === "vehicle") {
    const r = await fetchJson(APIS.vehicle.replace("{}", encodeURIComponent(query.toUpperCase())), {}, 25000);
    if (r.error) return { result: null, error: "Vehicle: " + r.error };
    const f = formatVehicle(r.data, query);
    return f ? { result: f } : { result: null, error: "Vehicle: No records found (use correct format like RJ14CV0002)" };
  }

  if (stype === "ifsc") {
    const r = await fetchJson(APIS.ifsc.replace("{}", encodeURIComponent(query.toUpperCase())), {}, 25000);
    if (r.error) return { result: null, error: "IFSC: " + r.error };
    const f = formatIfsc(r.data, query);
    return f ? { result: f } : { result: null, error: "IFSC: No records found" };
  }

  if (stype === "weather") {
    const r = await fetchJson(APIS.weather.replace("{}", encodeURIComponent(query)), {}, 25000);
    if (r.error) return { result: null, error: "Weather: " + r.error };
    const f = formatWeather(r.data, query);
    return f ? { result: f } : { result: null, error: "Weather: No records found" };
  }

  if (stype === "pincode") {
    let r = await fetchJson(APIS.pincode.replace("{}", encodeURIComponent(query)), {}, 12000);
    let f = !r.error ? formatPincode(r.data, query) : null;
    if (!f) {
      r = await fetchJson(APIS.pincode_fb.replace("{}", encodeURIComponent(query)), {}, 15000);
      if (r.error) return { result: null, error: "Pincode: primary down (" + r.error + ")" };
      f = formatPincode(r.data, query);
    }
    return f ? { result: f } : { result: null, error: "Pincode: No records found for " + query };
  }

  if (stype === "ip") {
    let r = await fetchJson(APIS.ip.replace("{}", encodeURIComponent(query)), {}, 12000);
    let f = !r.error ? formatIp(r.data, query) : null;
    if (!f) {
      r = await fetchJson(APIS.ip_fb.replace("{}", encodeURIComponent(query)), {}, 15000);
      if (r.error) return { result: null, error: "IP Lookup: " + r.error };
      f = formatIp(r.data, query);
    }
    return f ? { result: f } : { result: null, error: "IP Lookup: No records found" };
  }

  return { result: null, error: "Unknown tool" };
}

// ============ CSS (PREMIUM BLACK & GOLD) ============
function commonCss() {
  return `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
*{margin:0;padding:0;box-sizing:border-box;font-family:'Inter',system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
:root{
  --bg:#070709; --bg2:#0e0e12; --card:#131318; --card2:#191920;
  --gold1:#f9e498; --gold2:#e5b842; --gold3:#b8860b;
  --gold-grad:linear-gradient(135deg,#f9e498 0%,#e5b842 45%,#b8860b 100%);
  --border:rgba(229,184,66,0.28); --border-hi:rgba(249,228,152,0.65);
  --txt:#f3f3f5; --muted:#9b9ba6; --green:#22c55e; --red:#ef4444;
}
html,body{min-height:100vh;background:var(--bg);color:var(--txt);overflow-x:hidden}
body{
  background-image:radial-gradient(circle at 50% -10%, rgba(229,184,66,0.16), transparent 45%),
    radial-gradient(circle at 85% 20%, rgba(229,184,66,0.07), transparent 35%),
    linear-gradient(180deg,#070709 0%,#0c0c10 55%,#070709 100%);
  background-attachment:fixed; padding-bottom:76px;
}
.gold-text{background:var(--gold-grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.app-shell{max-width:480px;margin:0 auto;min-height:100vh;position:relative;padding:0 14px 90px}
@media(min-width:900px){.app-shell{max-width:1050px;padding:0 24px 90px}}
.top-header{position:sticky;top:0;z-index:40;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;margin:0 -14px 14px;background:rgba(7,7,9,0.88);backdrop-filter:blur(14px);border-bottom:1px solid rgba(229,184,66,0.22)}
@media(min-width:900px){.top-header{margin:0 -24px 18px;padding:14px 24px}}
.brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:#fff;font-weight:900;font-size:17px;letter-spacing:.8px}
.brand .crown{font-size:21px;filter:drop-shadow(0 0 8px rgba(229,184,66,.65))}
.brand .info{color:#ef4444}
.top-right{display:flex;align-items:center;gap:8px}
.pill{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(229,184,66,0.12);border:1px solid var(--border);color:var(--gold1)}
.menu-btn{width:38px;height:38px;border-radius:10px;border:1px solid var(--border);background:rgba(229,184,66,0.08);color:var(--gold1);font-size:18px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.hero-card{position:relative;overflow:hidden;border-radius:20px;background:linear-gradient(160deg,rgba(28,24,12,0.92) 0%,rgba(15,14,18,0.96) 55%,rgba(10,10,13,0.98) 100%);border:1px solid var(--border);padding:26px 18px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.65),0 0 40px rgba(229,184,66,.08);margin-bottom:16px}
.hero-crown{font-size:48px;line-height:1;margin-bottom:8px;filter:drop-shadow(0 6px 18px rgba(229,184,66,.55))}
.hero-title{font-size:25px;font-weight:900;letter-spacing:1.4px}
.hero-title span{color:#ef4444}
.hero-sub{font-size:11px;letter-spacing:3px;color:var(--gold2);margin:5px 0 18px;font-weight:700}
.hero-tag{font-size:14px;font-weight:700;color:#fff;margin-bottom:4px}
.hero-tag span{color:var(--gold2)}
.hero-desc{font-size:12px;color:var(--muted);margin-bottom:18px}
.stats-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px}
.stat-box{background:rgba(10,10,14,0.72);border:1px solid rgba(229,184,66,0.22);border-radius:12px;padding:11px 6px;text-align:center}
.stat-box .ic{font-size:16px;margin-bottom:3px}
.stat-box .val{font-size:13px;font-weight:800;color:var(--gold1)}
.stat-box .lbl{font-size:10px;color:var(--muted);margin-top:2px}
.btn-gold{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:14px 18px;border:none;border-radius:12px;cursor:pointer;text-decoration:none;background:var(--gold-grad);color:#161003;font-weight:900;font-size:14px;box-shadow:0 8px 24px rgba(229,184,66,.32);transition:.18s}
.btn-gold:hover{transform:translateY(-1px);filter:brightness(1.06)}
.btn-outline{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 18px;border-radius:12px;cursor:pointer;text-decoration:none;background:rgba(255,255,255,0.03);border:1px solid var(--border);color:var(--gold1);font-weight:700;font-size:13.5px;margin-top:10px;transition:.18s}
.hero-foot{margin-top:18px;font-size:11px;color:var(--muted)}
.card{background:linear-gradient(180deg,var(--card) 0%,var(--card2) 100%);border:1px solid var(--border);border-radius:16px;padding:16px;margin-bottom:14px;box-shadow:0 12px 30px rgba(0,0,0,.45)}
.card-title{font-size:14px;font-weight:800;color:var(--gold1);margin-bottom:12px;display:flex;align-items:center;gap:7px;letter-spacing:.4px}
.welcome-row{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.avatar-ring{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#2a2210,#110f0a);border:2px solid var(--gold2);font-size:24px;flex-shrink:0}
.welcome-name{font-size:15px;font-weight:800;color:#fff;display:flex;align-items:center;gap:6px}
.dot-green{width:8px;height:8px;border-radius:50%;background:var(--green);display:inline-block;box-shadow:0 0 8px var(--green)}
.prem-tag{display:inline-block;padding:2px 9px;border-radius:999px;background:var(--gold-grad);color:#150f03;font-size:10.5px;font-weight:900;margin-top:4px}
.two-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.mini-stat{background:linear-gradient(145deg,#17161d,#101015);border:1px solid var(--border);border-radius:14px;padding:13px;display:flex;align-items:center;gap:10px}
.mini-stat .ic{font-size:22px}
.mini-stat .t{font-size:10.5px;color:var(--muted)}
.mini-stat .v{font-size:15px;font-weight:900;color:var(--gold1);margin-top:1px}
.mini-stat .v.green{color:var(--green)}
.quick-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
@media(min-width:640px){.quick-grid{grid-template-columns:repeat(4,1fr)}}
.tool-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14px 6px;border-radius:14px;text-decoration:none;color:#fff;background:linear-gradient(160deg,#191820 0%,#101016 100%);border:1px solid rgba(229,184,66,0.22);transition:.16s;position:relative}
.tool-tile:hover{transform:translateY(-2px);border-color:var(--gold2);box-shadow:0 0 20px rgba(229,184,66,.22)}
.tool-tile .ic{font-size:23px;margin-bottom:7px}
.tool-tile .nm{font-size:11px;font-weight:800;color:#ececf0;line-height:1.25}
.tool-tile .badge{position:absolute;top:6px;right:6px;font-size:8.5px;padding:2px 5px;border-radius:6px;background:var(--gold-grad);color:#140f02;font-weight:900}
.tool-list{display:flex;flex-direction:column;gap:10px}
.tool-row{display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:14px;text-decoration:none;color:#fff;background:linear-gradient(150deg,#17161d,#101015);border:1px solid rgba(229,184,66,0.22);transition:.16s}
.tool-row .ic-box{width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(229,184,66,0.1);border:1px solid rgba(229,184,66,0.25);font-size:20px;flex-shrink:0}
.tool-row .info{flex:1;min-width:0}
.tool-row .nm{font-size:13.5px;font-weight:800;color:#fff}
.tool-row .ds{font-size:11px;color:var(--muted);margin-top:2px}
.tool-row .arr{color:var(--gold2);font-size:16px;font-weight:900}
input,select,textarea{width:100%;padding:13px 14px;border-radius:12px;border:1px solid rgba(229,184,66,0.3);background:#0b0b10;color:#fff;font-size:13.5px;outline:none;font-family:inherit;transition:.15s}
input:focus,select:focus{border-color:var(--gold1);box-shadow:0 0 0 3px rgba(229,184,66,.14)}
label{display:block;font-size:11.5px;color:var(--gold2);font-weight:700;margin-bottom:6px}
.result-wrap{margin-top:14px;display:none}
.result-box{background:linear-gradient(180deg,#111216,#0b0c10);border:1px solid var(--gold2);border-radius:16px;overflow:hidden;box-shadow:0 0 32px rgba(229,184,66,.16)}
.result-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:12px 14px;background:linear-gradient(90deg,rgba(229,184,66,.2),rgba(229,184,66,.05));border-bottom:1px solid rgba(229,184,66,.3)}
.result-status{display:flex;align-items:center;gap:8px;font-weight:800;font-size:13px;color:var(--gold1)}
.result-actions{display:flex;gap:6px;flex-wrap:wrap}
.act-btn{padding:7px 11px;border-radius:8px;border:1px solid rgba(229,184,66,.35);background:#17161d;color:var(--gold1);font-size:11.5px;font-weight:700;cursor:pointer}
.act-btn.danger{border-color:rgba(239,68,68,.45);color:#fca5a5}
.result-body{padding:15px;font-size:12.5px;line-height:1.7;color:#e4e4ea;white-space:pre-wrap;word-break:break-word;max-height:65vh;overflow:auto;font-family:'Courier New',monospace}
.k{color:var(--gold1);font-weight:800}
.v{color:#fff}
.lbl{color:var(--gold2);font-weight:900}
.log-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.log-row:last-child{border-bottom:none}
.log-ic{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(229,184,66,0.12);border:1px solid rgba(229,184,66,0.28);font-size:17px;flex-shrink:0}
.log-main{flex:1;min-width:0}
.log-t{font-size:12.5px;font-weight:800;color:#fff}
.log-q{font-size:11.5px;color:var(--gold1);word-break:break-all}
.log-meta{font-size:10.5px;color:var(--muted);white-space:nowrap;text-align:right}
.profile-hero{text-align:center;padding:18px 10px}
.profile-avatar{width:76px;height:76px;border-radius:50%;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:34px;background:radial-gradient(circle,#2b2310,#110f0a);border:2px solid var(--gold2);box-shadow:0 0 25px rgba(229,184,66,.3)}
.profile-name{font-size:18px;font-weight:900;color:#fff}
.profile-role{font-size:12px;color:var(--gold2);font-weight:700;margin-top:2px}
.info-list{display:flex;flex-direction:column;gap:8px}
.info-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 13px;border-radius:12px;background:#101016;border:1px solid rgba(229,184,66,.16);font-size:12.5px}
.info-row .left{display:flex;align-items:center;gap:9px;color:#d6d6df}
.info-row .right{font-weight:800;color:var(--gold1);text-align:right}
.plan-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
.plan-card{position:relative;padding:14px 8px;border-radius:14px;text-align:center;background:#111116;border:1px solid rgba(229,184,66,.25)}
.plan-card.pop{border:1.5px solid var(--gold1);background:linear-gradient(180deg,#231d0d,#121116);box-shadow:0 0 22px rgba(229,184,66,.24)}
.plan-pop-tag{position:absolute;top:-10px;left:50%;transform:translateX(-50%);padding:2px 8px;border-radius:999px;background:var(--gold-grad);color:#140f02;font-size:9px;font-weight:900;white-space:nowrap}
.plan-price{font-size:18px;font-weight:900;color:var(--gold1)}
.plan-dur{font-size:11px;color:var(--muted);margin-top:3px}
.feature-list{list-style:none;margin:12px 0}
.feature-list li{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:6px 0;color:#dcdce4}
.feature-list li::before{content:"✔";color:var(--gold2);font-weight:900}
.bottom-nav{position:fixed;bottom:0;left:0;right:0;z-index:50;background:rgba(9,9,12,0.95);backdrop-filter:blur(16px);border-top:1px solid rgba(229,184,66,.28);display:flex;justify-content:space-around;align-items:center;padding:8px 8px calc(8px + env(safe-area-inset-bottom))}
.nav-item{display:flex;flex-direction:column;align-items:center;gap:3px;text-decoration:none;color:var(--muted);font-size:10.5px;font-weight:700;padding:4px 10px;border-radius:10px}
.nav-item .ic{font-size:18px}
.nav-item.active{color:var(--gold1)}
.drawer-bg{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.7);backdrop-filter:blur(4px);display:none}
.drawer-bg.open{display:block}
.drawer{position:fixed;top:0;right:0;bottom:0;width:275px;max-width:82%;z-index:90;background:#0d0d12;border-left:1px solid var(--border);padding:20px 16px;transform:translateX(100%);transition:.22s;overflow-y:auto}
.drawer.open{transform:translateX(0)}
.drawer h3{font-size:14px;color:var(--gold1);margin-bottom:14px}
.drawer a{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:10px;text-decoration:none;color:#e4e4ec;font-size:13px;font-weight:700;margin-bottom:5px}
.drawer a:hover{background:rgba(229,184,66,.12);color:var(--gold1)}
.drawer a.logout{color:#f87171;margin-top:10px;border-top:1px solid rgba(255,255,255,.08);padding-top:14px}
.status-msg{padding:11px 14px;border-radius:11px;font-size:12.5px;font-weight:600;margin-bottom:12px;display:none;white-space:pre-wrap;word-break:break-word}
.status-msg.err{display:block;background:rgba(239,68,68,.14);border:1px solid rgba(239,68,68,.45);color:#fca5a5}
.status-msg.ok{display:block;background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.45);color:#86efac}
.status-msg.info{display:block;background:rgba(229,184,66,.12);border:1px solid rgba(229,184,66,.4);color:var(--gold1)}
.footer-note{text-align:center;font-size:11px;color:#6b6b78;padding:16px 0 8px}
.wa-float{position:fixed;right:14px;bottom:82px;z-index:45;padding:10px 14px;border-radius:999px;background:linear-gradient(90deg,#128C7E,#25D366);color:#fff;font-weight:800;font-size:11.5px;text-decoration:none;box-shadow:0 8px 22px rgba(37,211,102,.42)}
`;
}

// ============ LAYOUT ============
function layout({ title, user, active, content }) {
  const isAdmin = user && user.role === "admin";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | ${APP_NAME}</title>
<style>${commonCss()}</style>
</head><body>
<div class="app-shell">
  <div class="top-header">
    <a href="/dashboard" class="brand">
      <span class="crown">👑</span>
      <span>RAJPUT <span class="info">INFO</span></span>
    </a>
    <div class="top-right">
      ${user ? `<span class="pill">💰 ${user.credits}</span>` : `<a href="/login" class="pill" style="text-decoration:none">🔑 Login</a>`}
      <button class="menu-btn" onclick="toggleDrawer(true)">☰</button>
    </div>
  </div>
  ${content}
  <div class="footer-note">👑 ${APP_NAME} • ${APP_TAG} • Developer: ${OWNER}</div>
</div>
<div class="drawer-bg" id="drawerBg" onclick="toggleDrawer(false)"></div>
<div class="drawer" id="drawer">
  <h3>👑 MENU</h3>
  <a href="/">🏠 Home</a>
  <a href="/dashboard">📊 Dashboard</a>
  <a href="/tools">🛠️ All Tools</a>
  <a href="/search">🔍 Quick Search</a>
  <a href="/logs">📜 Recent Logs</a>
  <a href="/account">👤 Account</a>
  <a href="/premium">💎 Premium</a>
  <a href="/about">ℹ️ About Us</a>
  ${isAdmin ? `<a href="/admin" style="color:#f87171">⚙️ Admin Panel</a>` : ""}
  <a href="${WHATSAPP_URL}" target="_blank" style="color:#4ade80">📞 Contact Owner</a>
  ${user ? `<a href="/logout" class="logout">⏻ Logout</a>` : `<a href="/login" class="logout">🔑 Login</a>`}
</div>
<nav class="bottom-nav">
  <a href="/dashboard" class="nav-item ${active==='home'?'active':''}"><span class="ic">🏠</span>Home</a>
  <a href="/tools" class="nav-item ${active==='tools'?'active':''}"><span class="ic">🛠️</span>Tools</a>
  <a href="/logs" class="nav-item ${active==='logs'?'active':''}"><span class="ic">📜</span>Logs</a>
  <a href="/account" class="nav-item ${active==='account'?'active':''}"><span class="ic">👤</span>Account</a>
</nav>
<a class="wa-float" href="${WHATSAPP_URL}" target="_blank">📞 Support</a>
<script>
function toggleDrawer(open){
  document.getElementById('drawer').classList.toggle('open', open);
  document.getElementById('drawerBg').classList.toggle('open', open);
}
</script>
</body></html>`;
}

// ============ PAGES ============
function homePage(user) {
  const content = `
    <div class="hero-card">
      <div class="hero-crown">👑</div>
      <div class="hero-title">RAJPUT <span>INFO</span></div>
      <div class="hero-sub">— PREMIUM OSINT PORTAL —</div>
      <div class="hero-tag">Search • <span>Find</span> • Know</div>
      <div class="hero-desc">Trusted OSINT Tools for Everyone</div>
      <div class="stats-row">
        <div class="stat-box"><div class="ic">👥</div><div class="val">99,982+</div><div class="lbl">Users</div></div>
        <div class="stat-box"><div class="ic">💎</div><div class="val">10K+</div><div class="lbl">Premium</div></div>
        <div class="stat-box"><div class="ic">🛡️</div><div class="val">99.9%</div><div class="lbl">Uptime</div></div>
      </div>
      ${user ? `<a href="/dashboard" class="btn-gold">Get Started →</a>` : `<a href="/login" class="btn-gold">Get Started →</a><a href="/login" class="btn-outline">👤 Login</a>`}
      <div class="hero-foot">👑 Powered by RAJPUT INFO</div>
    </div>
    <div class="card">
      <div class="card-title">⚡ Why Choose RAJPUT INFO?</div>
      <ul class="feature-list">
        <li>All-in-One OSINT Tools (Phone, TG, Vehicle, IFSC, Pincode, CNIC)</li>
        <li>Instant Results with Premium Intelligence</li>
        <li>100% Secure & Private Account Access</li>
        <li>Admin-Controlled Credits & Premium System</li>
        <li>24/7 WhatsApp Support</li>
      </ul>
      <a href="${WHATSAPP_URL}" target="_blank" class="btn-gold" style="margin-top:8px">📞 Contact Owner on WhatsApp</a>
    </div>
  `;
  return layout({ title: "Home", user, active: "home", content });
}

function loginHtml(error) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Login | ${APP_NAME}</title><style>${commonCss()}</style></head><body>
<div class="app-shell" style="display:flex;align-items:center;justify-content:center;padding-top:36px">
  <div class="hero-card" style="width:100%;max-width:390px">
    <div class="hero-crown">👑</div>
    <div class="hero-title">RAJPUT <span>INFO</span></div>
    <div class="hero-sub">— PREMIUM OSINT PORTAL —</div>
    ${error ? `<div class="status-msg err" style="display:block">${esc(error)}</div>` : ""}
    <form method="POST" action="/login" style="display:flex;flex-direction:column;gap:11px;text-align:left">
      <div><label>USERNAME / ID</label><input name="username" placeholder="Enter your User ID" required autofocus></div>
      <div><label>PASSWORD</label><input name="password" type="password" placeholder="Enter your Password" required></div>
      <button type="submit" class="btn-gold" style="margin-top:4px">[ ACCESS PORTAL ]</button>
    </form>
    <a class="btn-outline" href="${WHATSAPP_URL}" target="_blank" style="background:linear-gradient(90deg,#128C7E,#25D366);color:#fff;border:none">📞 Contact Owner on WhatsApp</a>
    <div class="hero-foot">Message: <b>DARKNESS</b> • Account only provided by Admin</div>
    <div class="hero-foot" style="margin-top:8px">👨‍💻 Developer: ${OWNER}</div>
  </div>
</div></body></html>`;
}

function dashboardPage({ user, logs, maintenance }) {
  const isAdmin = user.role === "admin";
  const visibleTools = TOOLS.filter(t => !t.ownerOnly || isAdmin);
  const logsHtml = logs.length
    ? logs.slice(0, 4).map(l => `<div class="log-row">
        <div class="log-ic">${l.search_type === 'phone' ? '📱' : l.search_type === 'vehicle' ? '🚗' : l.search_type === 'ip' ? '🌐' : l.search_type === 'ifsc' ? '🏦' : '🔍'}</div>
        <div class="log-main"><div class="log-t">${esc(l.search_type.toUpperCase())} Lookup</div><div class="log-q">${esc(l.query)}</div></div>
        <div class="log-meta">${esc(l.created_at)}</div>
      </div>`).join("")
    : `<div style="font-size:12px;color:var(--muted);padding:6px 0">No recent activity yet.</div>`;
  const content = `
    ${maintenance === "1" && !isAdmin ? `<div class="status-msg err" style="display:block">🔧 Under maintenance. Try again later.</div>` : ""}
    <div class="card">
      <div class="welcome-row">
        <div class="avatar-ring">👑</div>
        <div>
          <div class="welcome-name">Welcome Back, ${esc(user.username)} <span class="dot-green"></span></div>
          <div class="prem-tag">💎 ${isAdmin || user.is_premium ? 'Premium Active' : 'Standard User'}</div>
        </div>
      </div>
      <div class="two-grid" style="margin-bottom:0">
        <div class="mini-stat"><div class="ic">🪙</div><div><div class="t">Credits</div><div class="v" id="creditsBadge">${user.credits}</div></div></div>
        <div class="mini-stat"><div class="ic">💎</div><div><div class="t">Premium</div><div class="v green">${isAdmin || user.is_premium ? 'Active' : 'Inactive'}</div></div></div>
      </div>
    </div>
    <div class="card">
      <div class="card-title" style="justify-content:space-between"><span>⚡ Quick Access</span><a href="/tools" style="font-size:11px;color:var(--gold1);text-decoration:none">View All →</a></div>
      <div class="quick-grid">
        ${visibleTools.slice(0, 8).map(t => `<a class="tool-tile" href="/search?tool=${t.id}">${t.badge ? `<span class="badge">${t.badge}</span>` : ""}<span class="ic">${t.icon}</span><span class="nm">${esc(t.name)}</span></a>`).join("")}
      </div>
    </div>
    <div class="card">
      <div class="card-title" style="justify-content:space-between"><span>🕘 Recent Activity</span><a href="/logs" style="font-size:11px;color:var(--gold1);text-decoration:none">View All →</a></div>
      ${logsHtml}
    </div>`;
  return layout({ title: "Dashboard", user, active: "home", content });
}

function toolsPage(user) {
  const isAdmin = user.role === "admin";
  const visibleTools = TOOLS.filter(t => !t.ownerOnly || isAdmin);
  const content = `
    <div class="card">
      <div class="card-title">🛠️ All OSINT Tools</div>
      <div class="tool-list">
        ${visibleTools.map(t => `<a class="tool-row" href="/search?tool=${t.id}">
          <div class="ic-box">${t.icon}</div>
          <div class="info"><div class="nm">${esc(t.name)} ${t.badge ? `<span style="font-size:10px;color:#140f02;background:var(--gold-grad);padding:1px 6px;border-radius:6px;margin-left:4px">${t.badge}</span>` : ""}</div><div class="ds">${esc(t.desc)}</div></div>
          <div class="arr">›</div>
        </a>`).join("")}
      </div>
    </div>`;
  return layout({ title: "Tools", user, active: "tools", content });
}

function searchPage({ user, selectedTool }) {
  const isAdmin = user.role === "admin";
  const visibleTools = TOOLS.filter(t => !t.ownerOnly || isAdmin);
  const activeTool = visibleTools.find(t => t.id === selectedTool) || visibleTools[0];
  const content = `
    <div class="card">
      <div class="card-title">${activeTool.icon} ${esc(activeTool.name)}</div>
      <form id="searchForm" data-page="${activeTool.id}">
        <div style="margin-bottom:12px">
          <label>SELECT TOOL</label>
          <select id="toolSelect">
            ${visibleTools.map(t => `<option value="${t.id}" ${t.id === activeTool.id ? 'selected' : ''}>${t.icon} ${esc(t.name)} — ${esc(t.desc)}</option>`).join("")}
          </select>
        </div>
        <div style="margin-bottom:12px"><label>SEARCH QUERY</label><input id="query" placeholder="${esc(activeTool.ph)}" required></div>
        <button type="submit" class="btn-gold">🔍 Search Now</button>
      </form>
    </div>
    <div id="statusBox" class="status-msg"></div>
    <div id="resultWrap" class="result-wrap"><div id="resultBox" class="result-box"></div></div>
  `;
  return layout({ title: activeTool.name, user, active: "tools", content }) + `
<script>
const USER_ID = ${user.id};
const STORAGE_KEY = "rajput_prem_res_" + USER_ID;
let lastData = null, lastTs = "";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setStatus(msg, cls){
  const el=document.getElementById("statusBox");
  if(!msg){el.className="status-msg";el.innerText="";return;}
  el.className="status-msg "+(cls||"info");
  el.innerText=msg;
}
function updateCredits(n){ if(n!=null) document.getElementById("creditsBadge").innerText = n; }
function buildPlainText(d, ts){
  let t="========================================\\nRAJPUT INFO - PREMIUM OSINT REPORT\\n========================================\\n";
  t+="QUERY   : "+d.query+"\\nTYPE    : "+d.type+"\\nTOTAL   : "+d.total+"\\nSUMMARY : "+(d.summary||"")+"\\nTIME    : "+ts+"\\n========================================\\n\\n";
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
  t+="Developer: ${OWNER}\\n";
  return t;
}
function buildResultHtml(d, ts){
  let h='<div class="result-head"><div class="result-status"><span style="color:#4ade80">✔</span> Result Found</div><div class="result-actions">';
  h+='<button type="button" class="act-btn" onclick="copyRes()">📋 Copy</button>';
  h+='<button type="button" class="act-btn" onclick="dlTxt()">⬇ TXT</button>';
  h+='<button type="button" class="act-btn" onclick="dlJson()">⬇ JSON</button>';
  h+='<button type="button" class="act-btn danger" onclick="clearRes()">🗑 Clear</button></div></div>';
  h+='<div class="result-body">';
  h+='<span class="lbl">╔═══ SCAN SUMMARY ═══╗</span>\\n';
  h+='<span class="k">QUERY   :</span> <span class="v">'+esc(d.query)+'</span>\\n';
  h+='<span class="k">TYPE    :</span> <span class="v">'+esc(d.type)+'</span>\\n';
  h+='<span class="k">TOTAL   :</span> <span class="v">'+esc(d.total)+' records</span>\\n';
  h+='<span class="k">SUMMARY :</span> <span class="v">'+esc(d.summary||"")+'</span>\\n';
  h+='<span class="k">TIME    :</span> <span class="v">'+esc(ts)+'</span>\\n';
  h+='<span class="lbl">╚════════════════════╝</span>\\n\\n';
  if(!d.sources || !d.sources.length){ h+='<span style="color:#fca5a5">No records found.</span>'; }
  else {
    d.sources.forEach(s=>{
      h+='<span class="lbl">━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>\\n';
      h+='<span class="lbl">📦 SOURCE: '+esc(s.name)+'</span>\\n';
      if(s.info) h+='<span class="k">ℹ INFO:</span> <span class="v">'+esc(s.info)+'</span>\\n';
      h+='<span class="lbl">━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>\\n';
      (s.records||[]).forEach((r,i)=>{
        h+='\\n<span class="lbl">▸ RECORD #'+(i+1)+'</span>\\n';
        r.forEach(f=>{ h+='  <span class="k">'+esc(f.k)+':</span> <span class="v">'+esc(f.v)+'</span>\\n'; });
      });
      h+='\\n';
    });
  }
  h+='<span class="lbl">========================================</span>\\n';
  h+='<span class="lbl">👨‍💻 Developer: ${OWNER}</span>';
  h+='</div>';
  return h;
}
function renderResult(d, ts){
  document.getElementById("resultBox").innerHTML = buildResultHtml(d, ts);
  document.getElementById("resultWrap").style.display = "block";
}
function save(d,ts){ try{ localStorage.setItem(STORAGE_KEY, JSON.stringify({d,ts})); }catch(e){} }
function load(){
  try{
    const raw=localStorage.getItem(STORAGE_KEY); if(!raw) return;
    const p=JSON.parse(raw); if(p && p.d){ lastData=p.d; lastTs=p.ts||""; renderResult(lastData,lastTs); }
  }catch(e){}
}
function clearRes(){
  localStorage.removeItem(STORAGE_KEY); lastData=null; lastTs="";
  document.getElementById("resultWrap").style.display="none"; setStatus("");
}
async function copyRes(){
  if(!lastData){alert("No result");return;}
  const txt=buildPlainText(lastData,lastTs);
  try{ await navigator.clipboard.writeText(txt); setStatus("✅ Full result copied!","ok"); }
  catch(e){ const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); setStatus("✅ Copied!","ok"); }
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
document.getElementById("toolSelect").addEventListener("change", function(){
  const params = new URLSearchParams(location.search); params.set("tool", this.value); location.search = params.toString();
});
document.getElementById("searchForm").addEventListener("submit", async e=>{
  e.preventDefault();
  const q=document.getElementById("query").value.trim();
  const type=document.getElementById("toolSelect").value;
  if(!q) return;
  setStatus("🔎 Searching... Please wait (Render APIs may take 30–60s)...","info");
  try{
    const res=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:q,type:type})});
    const data=await res.json();
    if(!res.ok){
      updateCredits(data.remaining_credits);
      setStatus("❌ "+(data.error||"Search failed")+(data.refunded?" ♻️ Credit refunded.":""),"err");
      return;
    }
    updateCredits(data.remaining_credits);
    lastData=data.data; lastTs=new Date().toLocaleString();
    save(lastData,lastTs); renderResult(lastData,lastTs);
    setStatus("✅ Scan complete! Full result saved below.","ok");
  }catch(err){ setStatus("❌ "+err.message,"err"); }
});
load();
</script>`;
}

function logsPage({ user, logs }) {
  const rows = logs.length
    ? logs.map(l => `<div class="log-row">
        <div class="log-ic">${l.search_type === 'phone' ? '📱' : l.search_type === 'vehicle' ? '🚗' : l.search_type === 'ip' ? '🌐' : l.search_type === 'ifsc' ? '🏦' : '🔍'}</div>
        <div class="log-main"><div class="log-t">${esc(l.search_type.toUpperCase())} Lookup</div><div class="log-q">${esc(l.query)}</div><div style="font-size:10.5px;color:var(--muted);margin-top:2px">${esc(l.result_summary)}</div></div>
        <div class="log-meta">${esc(l.created_at)}</div>
      </div>`).join("")
    : `<div style="font-size:12.5px;color:var(--muted);padding:10px 0">No search logs found yet.</div>`;
  return layout({ title: "Logs", user, active: "logs", content: `<div class="card"><div class="card-title">📜 Recent Logs</div>${rows}</div>` });
}

function accountPage({ user, msg }) {
  const isAdmin = user.role === "admin";
  const premText = isAdmin ? "Owner / Lifetime" : (user.is_premium ? ("Active till " + (user.premium_until || "18-12-2027")) : "Inactive");
  const content = `
    <div class="card profile-hero">
      <div class="profile-avatar">👑</div>
      <div class="profile-name">${esc(user.username)}</div>
      <div class="profile-role">💎 ${isAdmin || user.is_premium ? 'Premium User' : 'Standard User'}</div>
    </div>
    ${msg ? `<div class="status-msg ok" style="display:block">${esc(msg)}</div>` : ""}
    <div class="card">
      <div class="card-title">👤 Account Details</div>
      <div class="info-list">
        <div class="info-row"><div class="left">🆔 User ID</div><div class="right">#RI${String(user.id).padStart(6,'0')}</div></div>
        <div class="info-row"><div class="left">🪙 Credits</div><div class="right">${user.credits}</div></div>
        <div class="info-row"><div class="left">💎 Premium Status</div><div class="right">${esc(premText)}</div></div>
        <div class="info-row"><div class="left">🛡️ Role</div><div class="right">${esc(user.role.toUpperCase())}</div></div>
      </div>
    </div>
    <div class="card">
      <div class="card-title">⚙️ Security</div>
      <form method="post" action="/account/change_password" style="display:flex;flex-direction:column;gap:10px">
        <div><label>NEW PASSWORD</label><input name="new_password" type="password" placeholder="Enter new password" required minlength="4"></div>
        <button type="submit" class="btn-gold">Update Password</button>
      </form>
    </div>
    <div class="card">
      <div class="card-title">🔗 Quick Links</div>
      <div class="info-list">
        <a class="info-row" href="/logs" style="text-decoration:none"><div class="left">📜 My Logs</div><div class="right">›</div></a>
        <a class="info-row" href="/premium" style="text-decoration:none"><div class="left">💎 Premium Plans</div><div class="right">›</div></a>
        <a class="info-row" href="${WHATSAPP_URL}" target="_blank" style="text-decoration:none"><div class="left">💬 Support (WhatsApp)</div><div class="right">›</div></a>
        <a class="info-row" href="/logout" style="text-decoration:none"><div class="left" style="color:#f87171">⏻ Logout</div><div class="right" style="color:#f87171">›</div></a>
      </div>
    </div>`;
  return layout({ title: "Account", user, active: "account", content });
}

function premiumPage(user) {
  const content = `
    <div class="hero-card">
      <div class="hero-crown">👑</div>
      <div class="hero-title">Upgrade to <span>Premium</span></div>
      <div class="hero-desc" style="margin-top:6px">Get more features & unlimited access</div>
      <ul class="feature-list" style="text-align:left;margin-top:12px">
        <li>Unlimited Searches</li><li>Instant Priority Results</li><li>Priority WhatsApp Support</li><li>Exclusive Tools & Leakosint Access</li><li>No Ads • 100% Private</li>
      </ul>
    </div>
    <div class="card">
      <div class="card-title" style="justify-content:center">💎 Choose Your Plan</div>
      <div class="plan-grid">
        <div class="plan-card"><div class="plan-price">₹99</div><div class="plan-dur">1 Month</div></div>
        <div class="plan-card pop"><div class="plan-pop-tag">Most Popular</div><div class="plan-price">₹499</div><div class="plan-dur">6 Months</div></div>
        <div class="plan-card"><div class="plan-price">₹999</div><div class="plan-dur">1 Year</div></div>
      </div>
      <a href="${WHATSAPP_URL}" target="_blank" class="btn-gold" style="margin-top:8px">💎 Buy Premium →</a>
      <div style="text-align:center;font-size:11px;color:var(--muted);margin-top:10px">🛡️ 100% Secure Payment • Contact Owner on WhatsApp (DARKNESS)</div>
    </div>`;
  return layout({ title: "Premium", user, active: "account", content });
}

function aboutPage(user) {
  const content = `
    <div class="card">
      <div class="card-title">👑 About Us</div>
      <p style="font-size:12.5px;color:#d6d6df;line-height:1.7;margin-bottom:12px"><b>RAJPUT INFO</b> is a powerful and reliable Premium OSINT Platform designed to provide accurate, fast, and professional intelligence lookup tools for researchers, security analysts, and verified users.</p>
      <ul class="feature-list"><li>Trusted by 1L+ Users</li><li>Secure & Reliable Infrastructure</li><li>24/7 WhatsApp Support</li></ul>
      <div style="text-align:center;margin-top:16px;font-size:13px;font-weight:800;color:var(--gold1)">— Stay Connected —</div>
      <a href="${WHATSAPP_URL}" target="_blank" class="btn-gold" style="margin-top:10px">📞 Contact Owner on WhatsApp (DARKNESS)</a>
      <div style="text-align:center;font-size:11px;color:var(--muted);margin-top:14px">👨‍💻 Developer: ${OWNER}<br>© 2026 RAJPUT INFO • All Rights Reserved</div>
    </div>`;
  return layout({ title: "About", user, active: "account", content });
}

function adminPage({ user, users, logs, maintenance, msg }) {
  const userRows = users.map(u => `<tr>
    <td>#${u.id}</td>
    <td><b>${esc(u.username)}</b><br><span style="font-size:10px;color:${u.is_premium ? 'var(--gold1)' : 'var(--muted)'}">${u.is_premium ? '💎 PREMIUM' : 'Standard'}</span></td>
    <td>${u.credits}</td><td>${esc(u.role)}</td>
    <td>${u.is_blocked ? '<span style="color:#f87171">BLOCKED</span>' : '<span style="color:#4ade80">ACTIVE</span>'}</td>
  </tr>`).join("");
  const logRows = logs.map(l => `<tr><td>${esc(l.username || "N/A")}</td><td>${esc(l.search_type)}</td><td>${esc(l.query)}</td><td>${esc(l.result_summary)}</td></tr>`).join("");
  const content = `
    <div class="hero-card" style="border-color:rgba(239,68,68,.5);padding:18px 14px">
      <div class="hero-title" style="font-size:19px;color:#f87171">👑 ADMIN PANEL</div>
      <div class="hero-sub" style="margin-bottom:0">OWNER CONTROL CENTER</div>
    </div>
    ${msg ? `<div class="status-msg ok" style="display:block">${esc(msg)}</div>` : ""}
    <div class="card">
      <div class="card-title">🔧 System Controls</div>
      <form method="post" action="/admin/toggle_maintenance">
        <button type="submit" class="btn-outline" style="${maintenance === '1' ? 'border-color:#ef4444;color:#fca5a5' : 'border-color:#22c55e;color:#86efac'}">${maintenance === "1" ? "⚠️ Maintenance: ON (Click to Turn OFF)" : "✅ Maintenance: OFF (Click to Turn ON)"}</button>
      </form>
    </div>
    <div class="card">
      <div class="card-title">➕ Create New User</div>
      <form method="post" action="/admin/create_user" style="display:flex;flex-direction:column;gap:9px">
        <input name="username" id="newUsername" placeholder="Username / ID" required>
        <input name="password" id="newPassword" placeholder="Password" required>
        <div style="display:flex;gap:8px">
          <input name="credits" type="number" value="3" min="1" placeholder="Credits" style="flex:1">
          <select name="is_premium" style="flex:1"><option value="0">Standard User</option><option value="1">💎 Premium User</option></select>
        </div>
        <button type="submit" class="btn-gold">Create User</button>
        <button type="button" class="btn-outline" onclick="genCreds()">🎲 Generate Random ID/Pass</button>
      </form>
    </div>
    <div class="card">
      <div class="card-title">💰 Manage Credits</div>
      <form method="post" action="/admin/add_credits" style="display:flex;gap:8px;flex-wrap:wrap">
        <input name="user_id" type="number" placeholder="User ID" required style="flex:1;min-width:110px">
        <input name="amount" type="number" placeholder="+Credits" required style="flex:1;min-width:110px">
        <button type="submit" class="btn-gold" style="width:100%">Add Credits</button>
      </form>
    </div>
    <div class="card">
      <div class="card-title">🚫 Block / Unblock User</div>
      <form method="post" action="/admin/toggle_block" style="display:flex;gap:8px;flex-wrap:wrap">
        <input name="user_id" type="number" placeholder="User ID" required style="flex:1;min-width:150px">
        <button type="submit" class="btn-outline" style="width:auto;margin:0;border-color:#ef4444;color:#fca5a5">Block / Unblock</button>
      </form>
    </div>
    <div class="card"><div class="card-title">👥 Users (${users.length})</div><div style="overflow-x:auto"><table><tr><th>ID</th><th>User</th><th>Credits</th><th>Role</th><th>Status</th></tr>${userRows}</table></div></div>
    <div class="card"><div class="card-title">🕘 Recent Logs (50)</div><div style="overflow-x:auto"><table><tr><th>User</th><th>Type</th><th>Query</th><th>Summary</th></tr>${logRows || '<tr><td colspan="4" style="color:var(--muted)">No logs yet</td></tr>'}</table></div></div>`;
  return layout({ title: "Admin Panel", user, active: "home", content }) + `<script>function genCreds(){const u="user"+Math.floor(100000+Math.random()*900000);const p=Math.random().toString(36).slice(-8);document.getElementById("newUsername").value=u;document.getElementById("newPassword").value=p;}</script>`;
}

// ============ AUTH & API ============
async function getAuthUser(request, env) {
  const sid = getCookie(request, COOKIE_NAME);
  if (!sid) return null;
  const userId = await verifySession(sid);
  if (!userId) return null;
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  return user || null;
}
async function handleLoginGet(request, env, url) {
  await ensureSchema(env); await ensureAdmin(env);
  const sid = getCookie(request, COOKIE_NAME);
  if (await verifySession(sid)) return Response.redirect(new URL("/dashboard", url), 302);
  return new Response(loginHtml(url.searchParams.get("error")), { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
async function handleLoginPost(request, env, url) {
  await ensureSchema(env); await ensureAdmin(env);
  const form = await request.formData();
  const username = String(form.get("username") || "").trim();
  const password = String(form.get("password") || "");
  const user = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
  if (!user || !(await verifyPassword(password, user.password_hash))) return Response.redirect(new URL("/login?error=Invalid+credentials", url), 302);
  if (user.is_blocked) return Response.redirect(new URL("/login?error=Account+is+blocked", url), 302);
  const token = await signSession(user.id);
  return new Response(null, { status: 302, headers: { Location: "/dashboard", "Set-Cookie": setSessionCookie(token) } });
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
  if (!allTypes.includes(stype)) return new Response(JSON.stringify({ error: "Invalid search tool" }), { status: 400, headers: jh });
  if (query.length < 2) return new Response(JSON.stringify({ error: "Query too short" }), { status: 400, headers: jh });
  if (stype === "leakosint" && user.role !== "admin") return new Response(JSON.stringify({ error: "Leakosint VIP is Owner-only." }), { status: 403, headers: jh });
  if (user.is_blocked) return new Response(JSON.stringify({ error: "Account blocked" }), { status: 403, headers: jh });
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  if ((mRes && mRes.value === "1") && user.role !== "admin") return new Response(JSON.stringify({ error: "Maintenance mode ON" }), { status: 503, headers: jh });
  if (user.credits <= 0) return new Response(JSON.stringify({ error: "No credits left. Contact Admin on WhatsApp.", remaining_credits: 0 }), { status: 402, headers: jh });
  const newCredits = user.credits - 1;
  await env.DB.prepare("UPDATE users SET credits = ? WHERE id = ?").bind(newCredits, user.id).run();
  try {
    const { result, error } = await performSearch(stype, query, user);
    if (!result) {
      await env.DB.prepare("UPDATE users SET credits = credits + 1 WHERE id = ?").bind(user.id).run();
      const upd = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(user.id).first();
      return new Response(JSON.stringify({ error: error || "No records found", refunded: true, remaining_credits: upd ? upd.credits : 0 }), { status: 404, headers: jh });
    }
    await env.DB.prepare("INSERT INTO logs (user_id, query, search_type, result_summary) VALUES (?,?,?,?)").bind(user.id, query, stype, (result.summary || "").slice(0, 200)).run();
    return new Response(JSON.stringify({ success: true, data: result, remaining_credits: newCredits }), { headers: jh });
  } catch (e) {
    await env.DB.prepare("UPDATE users SET credits = credits + 1 WHERE id = ?").bind(user.id).run();
    const upd = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(user.id).first();
    return new Response(JSON.stringify({ error: "Server: " + e.message, refunded: true, remaining_credits: upd ? upd.credits : 0 }), { status: 500, headers: jh });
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
  const is_premium = parseInt(form.get("is_premium") || "0", 10) || 0;
  const premium_until = is_premium ? "18-12-2027" : "";
  if (!username || !password) return Response.redirect(new URL("/admin?msg=Username+and+password+required", url), 302);
  try {
    const hash = await hashPassword(password);
    await env.DB.prepare("INSERT INTO users (username, password_hash, credits, role, is_premium, premium_until) VALUES (?,?,?,?,?,?)").bind(username, hash, credits, "user", is_premium, premium_until).run();
    return Response.redirect(new URL("/admin?msg=User+created+successfully", url), 302);
  } catch (e) { return Response.redirect(new URL("/admin?msg=Username+already+exists", url), 302); }
}
async function handleAdminAddCredits(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const form = await request.formData();
  const userId = parseInt(form.get("user_id") || "0", 10);
  const amount = parseInt(form.get("amount") || "0", 10);
  await env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(amount, userId).run();
  return Response.redirect(new URL("/admin?msg=Credits+added+successfully", url), 302);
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
      await ensureSchema(env);
      await ensureAdmin(env);
      if (path === "/" && method === "GET") { const user = await getAuthUser(request, env); return new Response(homePage(user), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
      if (path === "/login" && method === "GET") return await handleLoginGet(request, env, url);
      if (path === "/login" && method === "POST") return await handleLoginPost(request, env, url);
      if (path === "/logout") return new Response(null, { status: 302, headers: { Location: "/login", "Set-Cookie": clearSessionCookie() } });
      if (path === "/dashboard" && method === "GET") {
        const user = await getAuthUser(request, env);
        if (!user) return Response.redirect(new URL("/login", url), 302);
        const logsRes = await env.DB.prepare("SELECT * FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 10").bind(user.id).all();
        const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
        return new Response(dashboardPage({ user, logs: logsRes.results || [], maintenance: mRes ? mRes.value : "0" }), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
      if (path === "/tools" && method === "GET") { const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302); return new Response(toolsPage(user), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
      if (path === "/search" && method === "GET") { const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302); return new Response(searchPage({ user, selectedTool: url.searchParams.get("tool") || "phone" }), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
      if (path === "/logs" && method === "GET") {
        const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302);
        const logsRes = await env.DB.prepare("SELECT * FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 50").bind(user.id).all();
        return new Response(logsPage({ user, logs: logsRes.results || [] }), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
      if (path === "/account" && method === "GET") { const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302); return new Response(accountPage({ user, msg: url.searchParams.get("msg") }), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
      if (path === "/account/change_password" && method === "POST") {
        const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302);
        const form = await request.formData(); const np = String(form.get("new_password") || "").trim();
        if (np.length < 4) return Response.redirect(new URL("/account?msg=Password+too+short", url), 302);
        const hash = await hashPassword(np);
        await env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(hash, user.id).run();
        return Response.redirect(new URL("/account?msg=Password+updated", url), 302);
      }
      if (path === "/premium" && method === "GET") { const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302); return new Response(premiumPage(user), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
      if (path === "/about" && method === "GET") { const user = await getAuthUser(request, env); return new Response(aboutPage(user), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
      if (path === "/api/search" && method === "POST") return await handleSearchApi(request, env);
      if (path === "/admin" && method === "GET") {
        const user = await getAuthUser(request, env); if (!user) return Response.redirect(new URL("/login", url), 302);
        if (user.role !== "admin") return new Response("Access denied", { status: 403 });
        const usersRes = await env.DB.prepare("SELECT * FROM users ORDER BY id DESC").all();
        const logsRes = await env.DB.prepare("SELECT l.*, u.username FROM logs l LEFT JOIN users u ON l.user_id=u.id ORDER BY l.id DESC LIMIT 50").all();
        const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
        return new Response(adminPage({ user, users: usersRes.results || [], logs: logsRes.results || [], maintenance: mRes ? mRes.value : "0", msg: url.searchParams.get("msg") }), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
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
