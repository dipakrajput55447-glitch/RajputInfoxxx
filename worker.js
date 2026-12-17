const LEAKOSINT_URL = "https://leakosintapi.com/";
const LEAKOSINT_TOKEN = "51686102264:app:ybdcHqfs";
const TG_ID_API = "https://osint.invalidayushh.workers.dev/id?key=Rajpoot2.0&q=@{}";
const TG_NUM_API_1 = "https://rootx-osint.in/?type=leakosint&key=teamkorn&query={}";
const TG_NUM_API_2 = "https://altaf-api-maker.base44.app/functions/lookup?tool=tgnum&key=Demo&q={}";

const APP_NAME = "OSINT X - Premium Lookup";
const OWNER = "@AnonymouschatbotR";
const ADMIN_USERNAME = "moridipak";
const ADMIN_PASSWORD = "moridipak123";
const SECRET = "osintx-super-secret-change-me-2026";
const COOKIE_NAME = "session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
  "Accept": "application/json, text/plain, */*",
};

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
    const parts = stored.split(":");
    const saltHex = parts[0], expected = parts[1];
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
  const parts = token.split(".");
  const userId = parts[0], sig = parts[1];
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
  const parts = header.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === name) return v;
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

async function fetchJson(url, options = {}) {
  try {
    const opts = { method: options.method || "GET", headers: Object.assign({}, HEADERS, options.headers || {}) };
    if (options.body) opts.body = options.body;
    const res = await fetch(url, opts);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) { return null; }
}

async function ensureSchema(env) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, credits INTEGER DEFAULT 3, role TEXT DEFAULT 'user', is_blocked INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY, user_id INTEGER, query TEXT, search_type TEXT DEFAULT 'leakosint', result_summary TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)").run();
    await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('maintenance', '0')").run();
  } catch (e) {}
}

async function ensureAdmin(env) {
  const existing = await env.DB.prepare("SELECT id FROM users WHERE username = ?").bind(ADMIN_USERNAME).first();
  if (!existing) {
    const hash = await hashPassword(ADMIN_PASSWORD);
    await env.DB.prepare("INSERT INTO users (username, password_hash, credits, role) VALUES (?,?,?,?)").bind(ADMIN_USERNAME, hash, 999999, "admin").run();
  }
}

const FLAGS = {
  "India":"🇮🇳","Pakistan":"🇵🇰","Saudi Arabia":"🇸🇦","UAE":"🇦🇪","United Arab Emirates":"🇦🇪",
  "USA":"🇺🇸","United States":"🇺🇸","Russia":"🇷🇺","Bangladesh":"🇧🇩","Nepal":"🇳🇵",
  "Brazil":"🇧🇷","UK":"🇬🇧","United Kingdom":"🇬🇧","Indonesia":"🇮🇩","Turkey":"🇹🇷"
};

function extractTgId(data) {
  if (typeof data === "number" || typeof data === "string") {
    const s = String(data).trim();
    return /^\d{5,}$/.test(s) ? s : null;
  }
  if (!data || typeof data !== "object") return null;
  for (const k of ["id", "user_id", "userId", "telegram_id", "tg_id", "uid", "result"]) {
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
        fields.push({ k: String(k), v: String(v) });
      }
      if (fields.length) { recs.push(fields); total++; }
    }
    if (recs.length) sources.push({ name: dbName, info: infoLeak, records: recs });
  }
  if (!sources.length) return null;
  return { query, type: "leakosint", total, sources, summary: `${total} records across ${sources.length} database(s)` };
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
      if (data.country) fields.push({ k: "🌍 Country", v: `${country} ${flag}` });
      if (data.country_code) fields.push({ k: "☎️ Country Code", v: String(data.country_code) });
      if (data.number) fields.push({ k: "📞 Phone Number", v: String(data.number) });
    } else if (data.result && typeof data.result === "object") {
      const res = data.result;
      if (Array.isArray(res.notes)) info = res.notes.join(" | ");
      const fs = (res.fields && typeof res.fields === "object") ? res.fields : res;
      if (username) fields.push({ k: "👤 Username", v: username });
      for (const [k, v] of Object.entries(fs)) {
        if (k === "notes" || v == null || v === "") continue;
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
    sources: [{ name: "📋 TELEGRAM INTELLIGENCE REPORT", info, records: [fields] }],
    summary: "Telegram info found"
  };
}

async function performSearch(stype, query) {
  if (stype === "leakosint") {
    const data = await fetchJson(LEAKOSINT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: LEAKOSINT_TOKEN, request: query, limit: 100, lang: "en", type: "json" })
    });
    return formatLeakosint(data, query);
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
  return null;
}

function loginHtml(error) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${APP_NAME}</title><style>
*{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',sans-serif}
body{background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:15px}
.card{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:20px;padding:40px;width:380px;max-width:100%;color:#fff;text-align:center}
.logo{font-size:26px;font-weight:700;margin-bottom:8px}.sub{font-size:13px;color:#aaa;margin-bottom:25px}
input{width:100%;padding:14px 16px;margin-bottom:14px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.07);color:#fff;font-size:14px;outline:none}
button{width:100%;padding:14px;border:none;border-radius:12px;background:linear-gradient(90deg,#6a5acd,#8a2be2);color:#fff;font-size:15px;font-weight:600;cursor:pointer}
.flash{padding:10px;border-radius:10px;margin-bottom:15px;font-size:13px;background:rgba(255,0,0,0.2);border:1px solid rgba(255,0,0,0.4)}
.wa-btn{display:flex;align-items:center;justify-content:center;width:100%;margin-top:18px;padding:13px;border-radius:12px;background:linear-gradient(90deg,#128C7E,#25D366);color:#fff;font-size:14px;font-weight:600;text-decoration:none}
.wa-note{font-size:11px;color:#9ae6b4;margin-top:6px}.note{font-size:12px;color:#aaa;margin-top:15px}.footer{margin-top:20px;font-size:12px;color:#666}
</style></head><body><div class="card"><div class="logo">🔍 ${APP_NAME}</div><div class="sub">Premium OSINT Intelligence Platform</div>
${error ? `<div class="flash">${esc(error)}</div>` : ""}
<form method="POST" action="/login"><input name="username" placeholder="Username" required autofocus><input name="password" type="password" placeholder="Password" required><button type="submit">Login</button></form>
<a class="wa-btn" href="https://wa.me/14314527932?text=DARKNESS" target="_blank">📞 Contact Owner on WhatsApp</a>
<div class="wa-note">Message: DARKNESS</div><div class="note">Account only provided by Admin</div>
<div class="footer">👨‍💻 Developer: ${OWNER}</div></div></body></html>`;
}

function dashboardHtml({ user, logs, maintenance, users, flash }) {
  const isAdmin = user.role === "admin";
  const searchArea = (maintenance === "1" && !isAdmin)
    ? `<div class="box" style="text-align:center;border-color:#ff6b6b">🔧 Under maintenance. Try again later.</div>`
    : `<div class="tabs">
        <div class="tab active" data-type="leakosint" onclick="selectTab(this)">🔍 Leakosint Search</div>
        <div class="tab" data-type="tg_user" onclick="selectTab(this)">👤 Telegram Username</div>
        <div class="tab" data-type="tg_id" onclick="selectTab(this)">🆔 Telegram User ID</div>
      </div>
      <div class="box"><h2 id="searchTitle">🔍 Leakosint Database Search</h2>
      <form class="search" id="searchForm"><input id="query" placeholder="Enter phone, email, name, username" required><button type="submit">Search</button></form></div>`;

  const logsHtml = logs.length
    ? logs.map(l => `<div class="log-item"><strong>${esc(l.query)}</strong> [${esc(l.search_type)}] — ${esc(l.result_summary)} <span style="color:#555;float:right">${esc(l.created_at)}</span></div>`).join("")
    : `<div class="log-item">No searches yet.</div>`;

  const adminHtml = isAdmin ? `<div class="admin"><h2>⚙️ Admin Panel</h2>
    ${flash ? `<div class="flash">${esc(flash)}</div>` : ""}
    <form method="post" action="/admin/toggle_maintenance" style="margin-bottom:12px"><button type="submit">Toggle Maintenance (${maintenance})</button></form>
    <form method="post" action="/admin/create_user" style="margin-bottom:12px">
      <input name="username" id="newUsername" placeholder="Username" required>
      <input name="password" id="newPassword" placeholder="Password" required>
      <input name="credits" type="number" value="3" min="1" style="width:80px">
      <button type="submit">Create User</button>
      <button type="button" onclick="genCreds()" style="background:#16a085">🎲 Random</button>
    </form>
    <form method="post" action="/admin/add_credits" style="margin-bottom:12px">
      <input name="user_id" type="number" placeholder="User ID" required>
      <input name="amount" type="number" placeholder="+Credits" required style="width:90px">
      <button type="submit">Add Credits</button>
    </form>
    <form method="post" action="/admin/toggle_block" style="margin-bottom:12px">
      <input name="user_id" type="number" placeholder="User ID" required>
      <button type="submit">Block / Unblock</button>
    </form>
    <h2 style="margin-top:14px">👥 Users</h2>
    <table><tr><th>ID</th><th>Username</th><th>Credits</th><th>Role</th><th>Blocked</th></tr>
    ${users.map(u => `<tr><td>${u.id}</td><td>${esc(u.username)}</td><td>${u.credits}</td><td>${esc(u.role)}</td><td>${u.is_blocked}</td></tr>`).join("")}
    </table></div>` : "";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${APP_NAME} - Dashboard</title><style>
*{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',sans-serif}
body{background:#0f0c29;color:#fff;min-height:100vh}
.topbar{background:rgba(255,255,255,0.05);padding:15px 25px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.1);flex-wrap:wrap;gap:10px}
.topbar h1{font-size:18px}.right{display:flex;gap:12px;align-items:center;font-size:13px;flex-wrap:wrap}
.badge{background:rgba(106,90,205,0.3);padding:5px 12px;border-radius:20px}.logout{color:#ff6b6b;text-decoration:none}
.wa-top{padding:6px 12px;border-radius:20px;background:linear-gradient(90deg,#128C7E,#25D366);color:#fff;text-decoration:none;font-weight:600;font-size:12px}
.container{max-width:950px;margin:30px auto;padding:0 15px}
.tabs{display:flex;gap:8px;margin-bottom:15px;flex-wrap:wrap}
.tab{padding:10px 16px;border-radius:10px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.15);color:#ccc;cursor:pointer;font-size:13px}
.tab.active{background:linear-gradient(90deg,#6a5acd,#8a2be2);color:#fff;border-color:transparent}
.box{background:rgba(255,255,255,0.06);border-radius:16px;padding:25px;margin-bottom:18px;border:1px solid rgba(255,255,255,0.1)}
.box h2{margin-bottom:15px;font-size:16px}form.search{display:flex;gap:10px;flex-wrap:wrap}
form.search input{flex:1;min-width:200px;padding:14px;border-radius:12px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.07);color:#fff;font-size:14px;outline:none}
form.search button{padding:14px 24px;border:none;border-radius:12px;background:linear-gradient(90deg,#6a5acd,#8a2be2);color:#fff;font-weight:600;cursor:pointer}
.status{display:none;padding:12px 16px;border-radius:12px;margin-bottom:18px;font-size:13px;background:rgba(106,90,205,0.2);border:1px solid rgba(106,90,205,0.4)}
.status.error{background:rgba(255,0,0,0.15);border-color:rgba(255,0,0,0.4);color:#ffb3b3}
.result{display:none;background:rgba(255,255,255,0.05);border-radius:16px;padding:20px;margin-bottom:20px;border:1px solid rgba(255,255,255,0.1)}
.result-meta{background:rgba(0,0,0,0.25);border-radius:12px;padding:14px;margin-bottom:14px;font-size:13px;line-height:1.8}.result-meta b{color:#a78bfa}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.btn{padding:10px 16px;border:none;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;color:#fff}
.btn.copy{background:linear-gradient(90deg,#27ae60,#2ecc71)}.btn.dl{background:linear-gradient(90deg,#2980b9,#3498db)}.btn.clear{background:linear-gradient(90deg,#c0392b,#e74c3c)}
.source-block{margin-bottom:20px;border-left:3px solid #8a2be2;padding-left:14px}.source-name{font-size:15px;font-weight:700;margin-bottom:6px;word-break:break-word}
.source-info{font-size:12.5px;color:#b9b9d6;background:rgba(0,0,0,0.25);border-radius:10px;padding:10px;margin-bottom:12px;line-height:1.6;white-space:pre-line;word-break:break-word}
.card-item{background:rgba(0,0,0,0.3);border-radius:12px;padding:14px;margin-bottom:12px;font-size:13px;line-height:1.7;word-break:break-word}
.card-title{font-weight:700;color:#a78bfa;margin-bottom:8px;font-size:14px}.field{margin-bottom:4px}.field b{color:#a78bfa}
.logs{background:rgba(255,255,255,0.05);border-radius:16px;padding:20px;border:1px solid rgba(255,255,255,0.1)}.logs h2{font-size:15px;margin-bottom:12px}
.log-item{padding:10px;border-bottom:1px solid rgba(255,255,255,0.08);font-size:13px;word-break:break-word}.log-item:last-child{border:none}
.wa-box{margin:20px 0;padding:18px;border-radius:16px;background:linear-gradient(90deg,rgba(18,140,126,0.25),rgba(37,211,102,0.15));border:1px solid rgba(37,211,102,0.4);text-align:center}
.wa-box p{font-size:13px;color:#c8f7dc;margin-bottom:10px}.wa-btn{display:inline-block;padding:12px 20px;border-radius:12px;background:linear-gradient(90deg,#128C7E,#25D366);color:#fff;font-weight:700;text-decoration:none;font-size:14px}
.admin{background:rgba(255,255,255,0.05);border-radius:16px;padding:18px;margin-bottom:18px;border:1px solid rgba(255,255,255,0.1)}.admin h2{font-size:15px;margin:0 0 12px}
.admin input,.admin select{padding:9px;border-radius:9px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.07);color:#fff;font-size:12px;margin:0 6px 6px 0}
.admin button{padding:9px 15px;border:none;border-radius:9px;background:linear-gradient(90deg,#6a5acd,#8a2be2);color:#fff;font-weight:600;cursor:pointer;font-size:12px}
.admin table{width:100%;border-collapse:collapse;font-size:12px;min-width:500px}.admin th,.admin td{padding:8px;text-align:left;border-bottom:1px solid rgba(255,255,255,0.08);word-break:break-word}
.flash{padding:10px;border-radius:10px;margin-bottom:12px;font-size:12.5px;background:rgba(0,255,0,0.15);border:1px solid rgba(0,255,0,0.35)}.footer{text-align:center;padding:20px;font-size:12px;color:#666}
</style></head><body>
<div class="topbar"><h1>🔍 ${APP_NAME}</h1><div class="right">
<span class="badge" id="creditsBadge">💰 Credits: ${user.credits}</span>
${isAdmin ? '<span style="color:#a78bfa">⚙️ Admin</span>' : ""}
<a class="wa-top" href="https://wa.me/14314527932?text=DARKNESS" target="_blank">📞 Contact Owner</a>
<a href="/logout" class="logout">Logout</a></div></div>
<div class="container">
${searchArea}
<div class="status" id="statusBox"></div>
<div class="result" id="resultBox"></div>
${adminHtml}
<div class="wa-box"><p>Need credits or having any issue? Contact the owner directly on WhatsApp.</p>
<a class="wa-btn" href="https://wa.me/14314527932?text=DARKNESS" target="_blank">📞 Contact Owner on WhatsApp (Message: DARKNESS)</a></div>
<div class="logs"><h2>🕘 Recent Searches</h2>${logsHtml}</div>
</div><div class="footer">👨‍💻 Developer: ${OWNER}</div>
<script>
const USER_ID = ${user.id};
const KEY = "osintx_last_" + USER_ID;
let currentType = "leakosint";
let lastData = null, lastTs = "";
const ph = {leakosint:"Enter phone, email, name, username",tg_user:"Enter Telegram username",tg_id:"Enter Telegram User ID"};
const ttl = {leakosint:"🔍 Leakosint Database Search",tg_user:"👤 Telegram Username → Number",tg_id:"🆔 Telegram User ID → Number"};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function genCreds(){const u="user"+Math.floor(100000+Math.random()*900000);const p=Math.random().toString(36).slice(-8);document.getElementById("newUsername").value=u;document.getElementById("newPassword").value=p;}
function selectTab(el){document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));el.classList.add("active");currentType=el.dataset.type;document.getElementById("query").placeholder=ph[currentType];document.getElementById("searchTitle").innerText=ttl[currentType];}
function setStatus(m,e){const el=document.getElementById("statusBox");if(!m){el.style.display="none";return;}el.style.display="block";el.className="status"+(e?" error":"");el.innerText=m;}
function updateCredits(n){if(n!=null)document.getElementById("creditsBadge").innerText="💰 Credits: "+n;}
function buildText(d,ts){
  let t="================================\\nOSINT X - Premium Lookup\\n================================\\n";
  t+="Query: "+d.query+"\\nType: "+d.type+"\\nTotal: "+d.total+"\\nSummary: "+(d.summary||"")+"\\nTime: "+ts+"\\n================================\\n\\n";
  (d.sources||[]).forEach(s=>{
    t+="### "+s.name+"\\n";
    if(s.info) t+="Info: "+s.info+"\\n";
    t+="\\n";
    (s.records||[]).forEach((r,i)=>{
      t+="--- Record #"+(i+1)+" ---\\n";
      r.forEach(f=>{t+=f.k+": "+f.v+"\\n";});
      t+="\\n";
    });
    t+="\\n";
  });
  t+="Developer: @AnonymouschatbotR\\n";
  return t;
}
function render(d,ts){
  const b=document.getElementById("resultBox");
  let h='<div class="result-meta"><b>Query:</b> '+esc(d.query)+'<br><b>Type:</b> '+esc(d.type)+'<br><b>Total:</b> '+esc(d.total)+'<br><b>Summary:</b> '+esc(d.summary||"")+'<br><b>Time:</b> '+esc(ts)+'</div>';
  h+='<div class="actions"><button class="btn copy" onclick="copyRes()">📋 Copy Full Result</button><button class="btn dl" onclick="dlTxt()">⬇️ Download TXT</button><button class="btn dl" onclick="dlJson()">⬇️ Download JSON</button><button class="btn clear" onclick="clearRes()">🗑 Clear</button></div>';
  if(!d.sources||!d.sources.length){h+='<div class="card-item">No records.</div>';}
  else{
    d.sources.forEach(s=>{
      h+='<div class="source-block"><div class="source-name">📦 '+esc(s.name)+'</div>';
      if(s.info) h+='<div class="source-info">📝 '+esc(s.info)+'</div>';
      (s.records||[]).forEach((r,i)=>{
        h+='<div class="card-item"><div class="card-title">▸ Record #'+(i+1)+'</div>';
        r.forEach(f=>{h+='<div class="field"><b>'+esc(f.k)+':</b> '+esc(f.v)+'</div>';});
        h+='</div>';
      });
      h+='</div>';
    });
  }
  b.innerHTML=h; b.style.display="block";
}
function save(d,ts){try{localStorage.setItem(KEY,JSON.stringify({d,ts}));}catch(e){}}
function load(){try{const r=localStorage.getItem(KEY);if(!r)return;const p=JSON.parse(r);if(p&&p.d){lastData=p.d;lastTs=p.ts||"";render(lastData,lastTs);}}catch(e){}}
function clearRes(){localStorage.removeItem(KEY);lastData=null;lastTs="";const b=document.getElementById("resultBox");b.style.display="none";b.innerHTML="";setStatus("");}
async function copyRes(){if(!lastData){alert("No result");return;}const t=buildText(lastData,lastTs);try{await navigator.clipboard.writeText(t);alert("✅ Copied!");}catch(e){const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();alert("✅ Copied!");}}
function sn(s){return String(s).replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,50);}
function dlTxt(){if(!lastData){alert("No result");return;}const b=new Blob([buildText(lastData,lastTs)],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="osintx_"+sn(lastData.query)+".txt";a.click();URL.revokeObjectURL(a.href);}
function dlJson(){if(!lastData){alert("No result");return;}const b=new Blob([JSON.stringify({timestamp:lastTs,data:lastData},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="osintx_"+sn(lastData.query)+".json";a.click();URL.revokeObjectURL(a.href);}
const form=document.getElementById("searchForm");
if(form){
  form.addEventListener("submit", async e=>{
    e.preventDefault();
    const q=document.getElementById("query").value.trim();
    if(!q) return;
    setStatus("🔎 Searching... may take 10–60 seconds. Please wait...",false);
    try{
      const res=await fetch("/api/search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query:q,type:currentType})});
      const data=await res.json();
      if(!res.ok){
        updateCredits(data.remaining_credits);
        setStatus("❌ "+(data.error||"Search failed")+(data.refunded?" ♻️ Credit refunded.":""),true);
        return;
      }
      updateCredits(data.remaining_credits);
      lastData=data.data; lastTs=new Date().toLocaleString();
      save(lastData,lastTs); render(lastData,lastTs);
      setStatus("✅ Search complete! Result saved below.",false);
    }catch(err){setStatus("❌ "+err.message,true);}
  });
}
load();
</script></body></html>`;
}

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
  const sid = getCookie(request, COOKIE_NAME);
  const userId = await verifySession(sid);
  if (!userId) return Response.redirect(new URL("/login", url), 302);
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  if (!user) return new Response(null, { status: 302, headers: { Location: "/login", "Set-Cookie": clearSessionCookie() } });
  const logsRes = await env.DB.prepare("SELECT * FROM logs WHERE user_id = ? ORDER BY id DESC LIMIT 10").bind(userId).all();
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  const maintenance = mRes ? mRes.value : "0";
  let users = [];
  if (user.role === "admin") {
    const uRes = await env.DB.prepare("SELECT * FROM users ORDER BY id DESC").all();
    users = uRes.results || [];
  }
  const flash = url.searchParams.get("msg");
  const html = dashboardHtml({ user, logs: logsRes.results || [], maintenance, users, flash });
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

async function handleSearch(request, env) {
  const sid = getCookie(request, COOKIE_NAME);
  const userId = await verifySession(sid);
  const jh = { "Content-Type": "application/json" };
  if (!userId) return new Response(JSON.stringify({ error: "Not logged in" }), { status: 401, headers: jh });
  let body;
  try { body = await request.json(); } catch (e) { return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: jh }); }
  let stype = String(body.type || "leakosint").trim();
  if (stype === "phone") stype = "leakosint";
  const query = String(body.query || "").trim();
  if (!["leakosint", "tg_user", "tg_id"].includes(stype)) return new Response(JSON.stringify({ error: "Invalid type" }), { status: 400, headers: jh });
  if (query.length < 3) return new Response(JSON.stringify({ error: "Query too short" }), { status: 400, headers: jh });
  if (stype === "tg_id" && !/^\d+$/.test(query)) return new Response(JSON.stringify({ error: "ID must be numeric" }), { status: 400, headers: jh });

  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
  if (!user) return new Response(JSON.stringify({ error: "User not found" }), { status: 401, headers: jh });
  if (user.is_blocked) return new Response(JSON.stringify({ error: "Account blocked" }), { status: 403, headers: jh });
  const mRes = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  if ((mRes && mRes.value === "1") && user.role !== "admin") return new Response(JSON.stringify({ error: "Maintenance ON" }), { status: 503, headers: jh });

  if (user.credits <= 0) return new Response(JSON.stringify({ error: "No credits left", remaining_credits: 0 }), { status: 402, headers: jh });
  const newCredits = user.credits - 1;
  await env.DB.prepare("UPDATE users SET credits = ? WHERE id = ?").bind(newCredits, userId).run();

  try {
    const result = await performSearch(stype, query);
    if (!result) {
      await env.DB.prepare("UPDATE users SET credits = credits + 1 WHERE id = ?").bind(userId).run();
      const updated = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
      return new Response(JSON.stringify({ error: "No records found", refunded: true, remaining_credits: updated ? updated.credits : 0 }), { status: 404, headers: jh });
    }
    await env.DB.prepare("INSERT INTO logs (user_id, query, search_type, result_summary) VALUES (?,?,?,?)")
      .bind(userId, query, stype, (result.summary || "").slice(0, 200)).run();
    return new Response(JSON.stringify({ success: true, data: result, remaining_credits: newCredits }), { headers: jh });
  } catch (e) {
    await env.DB.prepare("UPDATE users SET credits = credits + 1 WHERE id = ?").bind(userId).run();
    const updated = await env.DB.prepare("SELECT credits FROM users WHERE id = ?").bind(userId).first();
    return new Response(JSON.stringify({ error: e.message, refunded: true, remaining_credits: updated ? updated.credits : 0 }), { status: 500, headers: jh });
  }
}

async function requireAdmin(request, env) {
  const sid = getCookie(request, COOKIE_NAME);
  const userId = await verifySession(sid);
  if (!userId) return null;
  const user = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(userId).first();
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
  if (!username || !password) return Response.redirect(new URL("/dashboard?msg=Username+and+password+required", url), 302);
  try {
    const hash = await hashPassword(password);
    await env.DB.prepare("INSERT INTO users (username, password_hash, credits, role) VALUES (?,?,?,?)").bind(username, hash, credits, "user").run();
    return Response.redirect(new URL("/dashboard?msg=User+created+successfully", url), 302);
  } catch (e) {
    return Response.redirect(new URL("/dashboard?msg=Username+already+exists", url), 302);
  }
}

async function handleAdminAddCredits(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const form = await request.formData();
  const userId = parseInt(form.get("user_id") || "0", 10);
  const amount = parseInt(form.get("amount") || "0", 10);
  await env.DB.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").bind(amount, userId).run();
  return Response.redirect(new URL("/dashboard?msg=Credits+added", url), 302);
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
    return Response.redirect(new URL("/dashboard?msg=User+" + (nv ? "blocked" : "unblocked"), url), 302);
  }
  return Response.redirect(new URL("/dashboard?msg=User+not+found", url), 302);
}

async function handleAdminToggleMaintenance(request, env, url) {
  const admin = await requireAdmin(request, env);
  if (!admin) return new Response("Access denied", { status: 403 });
  const current = await env.DB.prepare("SELECT value FROM settings WHERE key = 'maintenance'").first();
  const nv = (current && current.value === "1") ? "0" : "1";
  await env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('maintenance', ?)").bind(nv).run();
  return Response.redirect(new URL("/dashboard?msg=Maintenance+" + (nv === "1" ? "ON" : "OFF"), url), 302);
}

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
      if (path === "/api/search" && method === "POST") return await handleSearch(request, env);
      if (path === "/admin/create_user" && method === "POST") return await handleAdminCreateUser(request, env, url);
      if (path === "/admin/add_credits" && method === "POST") return await handleAdminAddCredits(request, env, url);
      if (path === "/admin/toggle_block" && method === "POST") return await handleAdminToggleBlock(request, env, url);
      if (path === "/admin/toggle_maintenance" && method === "POST") return await handleAdminToggleMaintenance(request, env, url);
      return new Response("Not found", { status: 404 });
    } catch (e) {
      return new Response("Server error: " + e.message, { status: 500 });
    }
  }
};
