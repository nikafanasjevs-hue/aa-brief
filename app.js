const $ = (s) => document.querySelector(s);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "#");
const NTFY_TOPIC_FALLBACK = "aa-brief-news";

let brief = null;
let current = localStorage.getItem("aa-tab") || "atp";

function pct(v) {
  if (v == null || Number.isNaN(v)) return "";
  return `<span class="${v >= 0 ? "up" : "down"}">${v >= 0 ? "▲" : "▼"} ${Math.abs(v).toFixed(1)}%</span>`;
}
function ago(iso) {
  if (!iso) return "";
  const h = Math.round((Date.now() - Date.parse(iso)) / 3600000);
  if (h < 1) return "just now";
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function renderTicker(m = {}) {
  const chips = [];
  if (m.eth) chips.push(`<span class="chip">ETH <b>$${Math.round(m.eth.usd).toLocaleString("en-US")}</b> ${pct(m.eth.change24h)}</span>`);
  for (const k of ["spx", "ndx", "nvda"]) {
    const t = m[k];
    if (t) chips.push(`<span class="chip">${esc(t.name)} <b>${k === "nvda" ? "$" + t.usd.toFixed(2) : Math.round(t.usd).toLocaleString("en-US")}</b> ${pct(t.change24h)}</span>`);
  }
  $("#ticker").innerHTML = chips.join("");
}

const section = () => brief.sections.find((s) => s.id === current) ?? brief.sections[0];

// ---------- list view ----------
function renderSection() {
  const sec = section();
  current = sec.id;
  let html = `<h2 class="section-title">${sec.emoji} ${esc(sec.title)}</h2>`;

  if (sec.tldr) html += `<div class="tldr"><div class="label">Today in one line</div><p>${esc(sec.tldr)}</p></div>`;

  if (sec.move) {
    const up = (sec.move.change24h ?? 0) >= 0;
    const reasons = sec.move.reasons.map((r) => sec.stories.find((x) => x.rank === r)).filter(Boolean);
    html += `<div class="move ${up ? "is-up" : "is-down"}">
      <div class="move-head"><span class="move-big">${up ? "▲" : "▼"} ${Math.abs(sec.move.change24h).toFixed(1)}%</span>
        <span>${esc(sec.move.name)} in 24h · $${Math.round(sec.move.price).toLocaleString("en-US")}${sec.move.change7d != null ? ` · ${sec.move.change7d >= 0 ? "+" : ""}${sec.move.change7d.toFixed(1)}% this week` : ""}</span></div>
      <div class="move-label">Why it moved: the stories behind it</div>
      ${reasons.length ? `<ul>${reasons.map((r) => `<li><a href="#/${sec.id}/${r.rank}">${esc(r.title)}</a></li>`).join("")}</ul>`
        : `<p class="muted">No single clear reason in the news. It's likely moving with the wider crypto market.</p>`}
    </div>`;
  }

  if (sec.stories.length) {
    html += `<ol class="ranked">${sec.stories.map((s) => `
      <li><a class="story" href="#/${sec.id}/${s.rank}">
        <span class="rank r${Math.min(s.rank, 4)}">${s.rank}</span>
        <span class="story-body">
          <span class="story-title">${esc(s.title)}</span>
          ${s.summary ? `<span class="story-sum">${esc(s.summary)}</span>` : ""}
          <span class="story-meta">${esc(s.source)} · ${ago(s.date)}${s.lang === "lv" ? " · in Latvian" : ""}</span>
        </span>
      </a></li>`).join("")}</ol>`;
  } else {
    html += `<p class="empty">No big news today.</p>`;
  }

  for (const w of sec.watches ?? []) {
    html += `<section class="watch"><h3>👀 ${esc(w.title)} <span class="muted">· last 90 days</span></h3>
      ${w.items.length ? `<ul>${w.items.map((i) => `<li><a href="${esc(safeUrl(i.url))}" target="_blank" rel="noopener">${esc(i.title)}</a>
        <span class="story-meta">${esc(i.source)}${i.trusted ? "" : ' · <span class="warn">unverified source</span>'} · ${ago(i.date)}</span></li>`).join("")}</ul>`
        : `<p class="muted">${esc(w.note)}</p>`}</section>`;
  }


  $("#main").innerHTML = html;
  document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === current)));
  localStorage.setItem("aa-tab", current);
}

// ---------- in-app reader ----------
function openReader(secId, rank) {
  const sec = brief.sections.find((s) => s.id === secId);
  const s = sec?.stories.find((x) => x.rank === rank);
  if (!s) return closeReader();
  const host = (() => { try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch { return ""; } })();
  $("#reader-body").innerHTML = `
    <div class="r-kicker">${sec.emoji} ${esc(sec.short || sec.title)} · <b>#${s.rank}</b> of ${sec.stories.length}</div>
    <h2 class="r-title">${esc(s.fullTitle || s.title)}</h2>
    <div class="story-meta">${esc(s.source)} · ${ago(s.date)}${s.coverage > 1 ? ` · covered by ${s.coverage} outlets` : ""}</div>
    ${s.image ? `<img class="r-img" src="${esc(safeUrl(s.image))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}
    ${s.summary ? `<p class="r-sum">${esc(s.summary)}</p>` : ""}
    ${s.points?.length ? `<ul class="r-points">${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
    ${s.why ? `<div class="r-why"><b>Why it matters</b><p>${esc(s.why)}</p></div>` : ""}
    ${!s.summary && !s.points?.length ? `<p class="muted">${esc(s.source)} doesn't let other apps show its articles, so only the headline is here.</p>` : ""}
    <a class="btn" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">Read the full article${host && !host.includes("news.google") ? ` on ${esc(host)}` : ""} ↗</a>
    <div class="r-nav">
      ${rank > 1 ? `<a href="#/${secId}/${rank - 1}">‹ #${rank - 1}</a>` : "<span></span>"}
      ${rank < sec.stories.length ? `<a href="#/${secId}/${rank + 1}">#${rank + 1} ›</a>` : "<span></span>"}
    </div>`;
  $("#reader").hidden = false;
  $("#reader").scrollTop = 0;
  document.body.classList.add("reading");
}
function closeReader() {
  $("#reader").hidden = true;
  document.body.classList.remove("reading");
}
function route() {
  const m = location.hash.match(/^#\/(\w+)\/(\d+)$/);
  if (m && brief) {
    if (m[1] !== current) { current = m[1]; renderSection(); }
    openReader(m[1], Number(m[2]));
  } else closeReader();
}
window.addEventListener("hashchange", route);
$("#reader-back").onclick = () => (history.length > 1 && location.hash ? history.back() : (location.hash = ""));

// ---------- tabs ----------
function renderTabs() {
  $("#tabs").innerHTML = brief.sections.map((s) =>
    `<button data-id="${s.id}" role="tab"><span class="e">${s.emoji}</span>${esc(s.short || s.title)}</button>`).join("");
  $("#tabs").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    current = b.dataset.id;
    if (location.hash) history.replaceState(null, "", location.pathname);
    closeReader();
    renderSection();
    window.scrollTo({ top: 0 });
  };
}

async function load(day) {
  const url = day ? `data/archive/${day}.json` : "data/news.json";
  try {
    brief = await (await fetch(`${url}?t=${Date.now()}`)).json();
  } catch {
    $("#main").innerHTML = `<p class="empty">Couldn't load the news. Check your connection.</p>`;
    return;
  }
  const d = new Date(brief.generatedAt);
  $("#meta").textContent = `${d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} · updated ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
  $("#topic").textContent = brief.ntfyTopic || NTFY_TOPIC_FALLBACK;
  renderTicker(brief.market);
  renderTabs();
  renderSection();
  route();
}

async function loadDays() {
  try {
    const days = await (await fetch(`data/archive/index.json?t=${Date.now()}`)).json();
    const label = (d) => {
      const [y, mo, da, half] = d.split("-");
      return `${new Date(`${y}-${mo}-${da}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${half === "am" ? "morning" : "evening"}`;
    };
    $("#day").innerHTML = `<option value="">Latest</option>` + days.slice(1).map((d) => `<option value="${d}">${label(d)}</option>`).join("");
  } catch { $("#day").hidden = true; }
  $("#day").onchange = (e) => load(e.target.value);
}

// ---------- settings / install / share ----------
let installPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; $("#install-btn").hidden = false; });
$("#install-btn").onclick = async () => { installPrompt?.prompt(); installPrompt = null; $("#install-btn").hidden = true; };
$("#settings-btn").onclick = () => $("#settings").showModal();
$("#copy-topic").onclick = () => navigator.clipboard?.writeText($("#topic").textContent);
$("#share-btn").onclick = async () => {
  const data = { title: "AA", text: "Quick news app: ATP tennis, Ethereum, stock market", url: location.href.split(/[?#]/)[0] };
  if (navigator.share) navigator.share(data).catch(() => {});
  else { await navigator.clipboard?.writeText(data.url); alert("Link copied!"); }
};

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");

loadDays();
load();
