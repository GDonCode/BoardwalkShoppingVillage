/* The Boardwalk Shopping Village — mockup app (hash-routed, no dependencies) */
(function () {
"use strict";
const S = BW.site, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const byId = (arr, id) => arr.find(x => x.id === id);
const catName = id => (BW.cats.find(c => c.id === id) || {}).name || id;
const catIcon = id => (BW.cats.find(c => c.id === id) || {}).icon || "•";
const storeImg = s => BW.img[s.img || BW.catImg[s.cat]];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], DOWL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* ---------- Time (Jamaica, UTC-5 all year) ---------- */
function jamNow() {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: S.tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  const h = +g("hour") % 24, m = +g("minute");
  return { y: +g("year"), mo: +g("month"), d: +g("day"), dow: DOW.indexOf(g("weekday")), hr: h + m / 60, iso: `${g("year")}-${g("month")}-${g("day")}` };
}
const fmtH = h => { const hh = Math.floor(h) % 24, mm = Math.round((h % 1) * 60), ap = hh >= 12 && hh < 24 ? "PM" : "AM"; return `${((hh + 11) % 12) + 1}${mm ? ":" + String(mm).padStart(2, "0") : ""} ${ap}`; };
function storeHours(st, dow) { if (st && st.dineHours) return st.dineHours; return S.hours[dow]; }
function openInfo(st) {
  const n = jamNow(), [o, c] = storeHours(st, n.dow);
  const open = n.hr >= o && n.hr < c;
  return { open, label: open ? `Open · until ${fmtH(c)}` : (n.hr < o ? `Closed · opens ${fmtH(o)}` : "Closed for today") };
}
const openBadge = st => { const i = openInfo(st); return `<span class="open-state ${i.open ? "open" : "closed"}"><i></i>${i.label}</span>`; };
const parseISO = s => { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const toISO = dt => dt.toISOString().slice(0, 10);

/* ---------- Events (expand recurring, roll sample dates forward) ---------- */
function buildEvents() {
  const n = jamNow(), today = parseISO(n.iso), out = [];
  BW.events.forEach(e => {
    let d = parseISO(e.date);
    while (d < today - 86400000) d = new Date(Date.UTC(d.getUTCFullYear() + 1, d.getUTCMonth(), d.getUTCDate()));
    out.push({ ...e, date: toISO(d), rec: false });
  });
  BW.recurring.forEach(r => {
    for (let i = 0; i < 20 * 7; i++) {
      const d = new Date(today.getTime() + i * 86400000);
      if (d.getUTCDay() === r.dow) out.push({ ...r, id: r.id + "@" + toISO(d), date: toISO(d), rec: true, baseId: r.id });
    }
  });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
let EVENTS = buildEvents();
const evDate = e => { const d = parseISO(e.date); return { d: d.getUTCDate(), m: MON[d.getUTCMonth()], dow: DOW[d.getUTCDay()], full: `${DOWL[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}` }; };

/* ---------- Favorites ---------- */
const FKEY = "bw_favs";
const favs = () => { try { return JSON.parse(localStorage.getItem(FKEY)) || []; } catch (e) { return []; } };
const isFav = k => favs().includes(k);
function toggleFav(k) {
  let f = favs(); const on = !f.includes(k);
  f = on ? [...f, k] : f.filter(x => x !== k);
  try { localStorage.setItem(FKEY, JSON.stringify(f)); } catch (e) {}
  updFavCount(); toast(on ? "♥ Saved to your favorites" : "Removed from favorites");
  return on;
}
function updFavCount() { const n = favs().length, b = $("#favCount"); b.textContent = n; b.hidden = !n; }
const favBtn = k => `<button class="fav ${isFav(k) ? "on" : ""}" data-fav="${esc(k)}" aria-label="Save to favorites" title="Save to favorites">${isFav(k) ? "♥" : "♡"}</button>`;

/* ---------- UI helpers ---------- */
const img = (src, alt = "") => `<img src="${src}" alt="${esc(alt)}" loading="lazy" onerror="this.parentNode.classList.add('ph-fallback');this.remove()">`;
let toastT;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600); }
function openModal(html) { $("#modalBody").innerHTML = html; $("#modal").classList.add("open"); }
function closeModal() { $("#modal").classList.remove("open"); }
const banner = (title, sub, imgKey, crumbs = "") => `<section class="banner" style="background-image:url('${BW.img[imgKey]}')"><div class="wrap"><div class="crumbs"><a href="#/">Home</a>${crumbs}</div><h1>${title}</h1><p>${sub}</p></div></section>`;

function storeCard(st) {
  return `<article class="card fade">
    ${st.isNew ? '<span class="tag new">New</span>' : st.featured ? '<span class="tag">Featured</span>' : ""}
    ${favBtn("s:" + st.id)}
    <a href="#/store/${st.id}" class="ph">${img(storeImg(st), st.name)}</a>
    <div class="bd"><span class="meta">${catIcon(st.cat)} ${catName(st.cat)} · Unit ${st.unit}</span>
      <h3><a href="#/store/${st.id}">${esc(st.name)}</a></h3>${openBadge(st)}
      <p class="sm">${esc(st.desc.length > 86 ? st.desc.slice(0, 84) + "…" : st.desc)}</p></div></article>`;
}
function eventCard(e) {
  const d = evDate(e);
  return `<article class="card fade">${favBtn("e:" + e.id)}<a href="#/event/${e.id}" class="ph">${img(BW.img[e.img], e.title)}<div class="ev-date"><b>${d.d}</b><span>${d.m}</span></div></a>
    <div class="bd"><span class="meta">${e.cat} · ${e.time.split(" – ")[0]}${e.rec ? " · Weekly" : ""}</span><h3><a href="#/event/${e.id}">${esc(e.title)}</a></h3><p class="sm">📍 ${e.where} · ${e.price}</p></div></article>`;
}
function offerCard(o, showStore = true) {
  const st = byId(BW.stores, o.store);
  return `<div class="offer fade"><span class="eyebrow">${o.tag} · ${o.valid}</span><h3>${esc(o.title)}</h3><p style="margin:0;color:var(--muted)">${esc(o.detail)}</p>
    <p style="margin:.4em 0 0;font-weight:800">${st ? `<a class="link" href="#/store/${st.id}">${esc(st.name)}</a> · Unit ${st.unit}` : ""}</p>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="btn btn-sm btn-pri" data-off="♡ Save offer" data-fav="o:${o.id}">${isFav("o:" + o.id) ? "♥ Saved" : "♡ Save offer"}</button>${st ? `<a class="btn btn-sm btn-out" href="#/map?unit=${st.unit}">Find on map</a>` : ""}</div></div>`;
}
const secHead = (eyebrow, title, sub, link) => `<div class="sec-head reveal"><div><span class="script">${eyebrow}</span><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${link || ""}</div>`;

/* ---------- Pages ---------- */
const P = {};

P.home = () => {
  const up2 = [...EVENTS.filter(e => !e.rec).slice(0, 3), EVENTS.find(e => e.rec)].filter(Boolean).sort((a, b) => a.date.localeCompare(b.date));
  const feat = BW.stores.filter(s => s.featured).slice(0, 8);
  const dine = BW.stores.filter(s => s.cat === "dining" || s.cat === "cafe").slice(0, 4);
  const slides = [["hero-sunset", "Sunset on the water"], ["hero-beach", "Seven Mile Beach shoreline"], ["market-art", "Local art & craft"], ["hero-cliffs", "Negril's famous cliffs"]];
  return `
  <section class="hero">
    <div class="hero-slides">${slides.map((s, i) => `<div class="hero-slide ${i ? "" : "on"}" style="background-image:url('${BW.img[s[0]]}')" role="img" aria-label="${s[1]}"></div>`).join("")}</div>
    <div class="wrap"><span class="script">Welcome to Negril</span>
      <h1>Shop. Dine. Soak up the island.</h1>
      <p class="lead">Boutiques, local artists, jerk smoke and live reggae — all along one breezy boardwalk, steps from Seven Mile Beach.</p>
      <div class="hero-cta"><a class="btn btn-sun" href="#/stores">Browse Stores</a><a class="btn btn-ghost" href="#/events">What's On</a><a class="btn btn-ghost" href="#/map">Village Map</a></div></div>
    <div class="hero-dots">${slides.map((_, i) => `<button class="${i ? "" : "on"}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`).join("")}</div>
    <form class="hero-search" id="heroSearch"><span class="ico">🔍</span><input name="q" placeholder="What are you looking for? Try “jerk”, “spa”, “souvenirs”…" aria-label="Search"><button class="btn btn-pri">Search</button></form>
  </section>
  <div class="hs-spacer"></div>
  <div class="wrap"><div class="quick reveal">
    <a class="q-card" href="#/stores"><span class="em">🛍️</span>Stores<small>${BW.stores.length} to explore</small></a>
    <a class="q-card" href="#/dining"><span class="em">🍹</span>Dine & Drink<small>Jerk to sunset cocktails</small></a>
    <a class="q-card" href="#/map"><span class="em">🗺️</span>Village Map<small>Find any store</small></a>
    <a class="q-card" href="#/events"><span class="em">🎶</span>Events<small>Live music & markets</small></a>
    <a class="q-card" href="#/offers"><span class="em">🏷️</span>Offers<small>${BW.offers.length} deals now</small></a>
    <a class="q-card" href="#/gift"><span class="em">🎁</span>Gift Cards<small>Send a little island</small></a>
  </div></div>

  <section class="sec"><div class="wrap">
    ${secHead("Happening soon", "What's On at the Boardwalk", "Live reggae, night markets, festivals and family fun — most of it free.", '<a class="btn btn-out" href="#/events">All events</a>')}
    <div class="grid g4 reveal">${up2.map(eventCard).join("")}</div></div></section>

  <section class="sec alt"><div class="wrap">
    ${secHead("Local favourites", "Featured Stores", "Island-made, hand-picked and ready to pack.", '<a class="btn btn-out" href="#/stores">Full directory</a>')}
    <div class="grid g4 reveal">${feat.map(storeCard).join("")}</div></div></section>

  <section class="sec"><div class="wrap split">
    <div class="reveal"><span class="script">Dine on the water</span><h2>Jerk smoke, fresh lobster & rum at sunset</h2>
      <p>The Waterside Dining Terrace brings together smoky jerk, plant-based ital kitchens, hand-scooped ice cream and a rum lounge with live music — all with a front-row seat to the Negril sunset.</p>
      <div class="chips" style="margin:14px 0 22px">${dine.map(d => `<a class="chip" href="#/store/${d.id}">${esc(d.name)}</a>`).join("")}</div>
      <a class="btn btn-pri" href="#/dining">Explore dining</a></div>
    <div class="img reveal">${img(BW.img["jerkhut"], "Jerk hut")}</div></div></section>

  <section class="sec alt"><div class="wrap">
    ${secHead("Save a little", "Current Offers", "Show these at the till — or save them to your favorites.", '<a class="btn btn-out" href="#/offers">All offers</a>')}
    <div class="grid g3 reveal">${BW.offers.slice(0, 3).map(o => offerCard(o)).join("")}</div></div></section>

  <section class="sec"><div class="wrap">
    ${secHead("Make it easy", "Everything you need, all in one place", "")}
    <div class="grid g4 reveal">${BW.services.slice(0, 8).map(s => `<div class="svc"><span class="em">${s.icon}</span><div><h4>${s.title}</h4><p>${s.text}</p></div></div>`).join("")}</div></div></section>

  <section class="sec wood"><div class="wrap"><div class="stats reveal">
    <div><b>28</b><span>Shops & eateries</span></div><div><b>7mi</b><span>Of beach, minutes away</span></div><div><b>150+</b><span>Free parking spaces</span></div><div><b>365</b><span>Days of island vibes</span></div></div></div></section>

  <section class="sec"><div class="wrap">
    ${secHead("Negril life", "Out & about", "A taste of the shoreline, cliffs and markets just around the corner.", '<a class="btn btn-out" href="#/about">About Negril</a>')}
    <div class="gallery reveal">${["hero-beach", "music", "market-art", "catamaran", "shells", "driftwood", "cave", "market-clothes", "boats"].map(k => `<a href="#/about">${img(BW.img[k], "Negril")}</a>`).join("")}</div></div></section>

  <section class="sec alt"><div class="wrap split">
    <div class="reveal"><span class="script">Getting here</span><h2>Right on Norman Manley Boulevard</h2>
      <p>Free parking, a taxi stand at the gate and a short stroll from Negril's famous beach. Fully accessible, with Wi-Fi and a 24-hour ATM.</p>
      <p><b>📍</b> ${S.address}<br><b>📞</b> ${S.phone}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-pri" href="#/visit">Hours & directions</a><a class="btn btn-out" href="#/map">View village map</a></div></div>
    <div class="reveal">${osm()}</div></div></section>`;
};

function osm() {
  const d = 0.006;
  return `<iframe class="osm" title="Map of Negril" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${S.lng - d}%2C${S.lat - d}%2C${S.lng + d}%2C${S.lat + d}&layer=mapnik&marker=${S.lat}%2C${S.lng}"></iframe><p class="muted" style="font-size:.8rem;margin:.4em 0 0">Pin position is approximate (mockup).</p>`;
}

/* ----- Directory ----- */
let DS = { q: "", cat: "all", view: "grid", open: false, letter: "", sort: "az" };
function dirPage(opts) {
  const cats = opts.cats || BW.cats.map(c => c.id);
  return `${banner(opts.title, opts.sub, opts.img, ` / <span>${opts.crumb}</span>`)}
  <div class="dir-tools"><div class="wrap">
    <div class="dir-row">
      <input class="input search-in" id="dQ" type="search" placeholder="Search by name, product or tag…" value="${esc(DS.q)}" aria-label="Search directory">
      <select class="select" id="dCat" aria-label="Category"><option value="all">All categories</option>${cats.map(c => `<option value="${c}" ${DS.cat === c ? "selected" : ""}>${catIcon(c)} ${catName(c)}</option>`).join("")}</select>
      <select class="select" id="dSort" aria-label="Sort"><option value="az">A → Z</option><option value="unit">By unit</option><option value="new">Newest first</option></select>
      <label class="switch"><input type="checkbox" id="dOpen" ${DS.open ? "checked" : ""}> Open now</label>
      <div class="toggle" role="group" aria-label="View"><button data-view="grid" class="${DS.view === "grid" ? "on" : ""}" aria-label="Grid view">▦</button><button data-view="list" class="${DS.view === "list" ? "on" : ""}" aria-label="List view">☰</button></div>
    </div>
    <div class="az" id="dAZ"></div>
  </div></div>
  <div class="wrap" style="padding:30px 22px 70px"><p class="muted" id="dCount" style="font-weight:700"></p><div id="dRes"></div></div>`;
}
function dirFilter(cats) {
  let l = BW.stores.filter(s => cats.includes(s.cat));
  if (DS.cat !== "all") l = l.filter(s => s.cat === DS.cat);
  if (DS.q.trim()) { const q = DS.q.toLowerCase(); l = l.filter(s => (s.name + " " + s.desc + " " + s.tags.join(" ") + " " + catName(s.cat) + " " + s.unit).toLowerCase().includes(q)); }
  if (DS.open) l = l.filter(s => openInfo(s).open);
  return l;
}
function dirUpdate(cats) {
  let l = dirFilter(cats);
  const letters = new Set(l.map(s => s.name.replace(/^The /, "")[0].toUpperCase()));
  $("#dAZ").innerHTML = `<button data-letter="" class="${DS.letter ? "" : "on"}">All</button>` + "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(x => `<button data-letter="${x}" ${letters.has(x) ? "" : "disabled"} class="${DS.letter === x ? "on" : ""}">${x}</button>`).join("");
  if (DS.letter) l = l.filter(s => s.name.replace(/^The /, "")[0].toUpperCase() === DS.letter);
  l.sort(DS.sort === "unit" ? (a, b) => a.unit.localeCompare(b.unit, undefined, { numeric: true }) : DS.sort === "new" ? (a, b) => (b.isNew | 0) - (a.isNew | 0) : (a, b) => a.name.replace(/^The /, "").localeCompare(b.name.replace(/^The /, "")));
  $("#dCount").textContent = `${l.length} ${l.length === 1 ? "result" : "results"}`;
  $("#dRes").innerHTML = !l.length ? `<div class="empty"><div class="big">🏝️</div><h3>Nothing found</h3><p>Try a different search or clear your filters.</p><button class="btn btn-pri" id="dClear">Clear filters</button></div>`
    : DS.view === "grid" ? `<div class="grid g-auto">${l.map(storeCard).join("")}</div>`
    : `<div style="border:1px solid var(--line);border-radius:16px;overflow:hidden">${l.map(s => `<div class="list-row"><a href="#/store/${s.id}">${img(storeImg(s), s.name)}</a><div><h3><a href="#/store/${s.id}">${esc(s.name)}</a></h3><span class="muted">${catIcon(s.cat)} ${catName(s.cat)}</span></div><div class="c3">Unit ${s.unit}<br>${openBadge(s)}</div><a class="btn btn-sm btn-out c4" href="#/map?unit=${s.unit}">Map</a>${favBtn("s:" + s.id).replace('class="fav', 'style="position:static" class="fav')}</div>`).join("")}</div>`;
}
function dirInit(cats) {
  $("#dSort").value = DS.sort;
  dirUpdate(cats);
  $("#dQ").addEventListener("input", e => { DS.q = e.target.value; dirUpdate(cats); });
  $("#dCat").addEventListener("change", e => { DS.cat = e.target.value; DS.letter = ""; dirUpdate(cats); });
  $("#dSort").addEventListener("change", e => { DS.sort = e.target.value; dirUpdate(cats); });
  $("#dOpen").addEventListener("change", e => { DS.open = e.target.checked; dirUpdate(cats); });
  $$("[data-view]").forEach(b => b.addEventListener("click", () => { DS.view = b.dataset.view; $$("[data-view]").forEach(x => x.classList.toggle("on", x === b)); dirUpdate(cats); }));
  $("#main").addEventListener("click", e => {
    const L = e.target.closest("[data-letter]"); if (L && !L.disabled) { DS.letter = L.dataset.letter; dirUpdate(cats); }
    if (e.target.id === "dClear") { DS = { ...DS, q: "", cat: "all", open: false, letter: "" }; $("#dQ").value = ""; $("#dCat").value = "all"; $("#dOpen").checked = false; dirUpdate(cats); }
  });
}
P.stores = q => { DS.cat = q.cat || "all"; DS.q = q.q || ""; DS.letter = ""; return dirPage({ title: "Store Directory", sub: `${BW.stores.length} shops, eateries and services — find your next favourite.`, img: "market-clothes", crumb: "Stores" }); };
P.dining = q => { DS.cat = q.cat || "all"; DS.q = q.q || ""; DS.letter = ""; return dirPage({ title: "Dine & Drink", sub: "Jerk, seafood, ital, patties, scoops and sunset rum.", img: "bay", crumb: "Dining", cats: ["dining", "cafe"] }); };

P.store = id => {
  const st = byId(BW.stores, id); if (!st) return P.notfound();
  const n = jamNow(), rel = BW.stores.filter(s => s.cat === st.cat && s.id !== st.id).slice(0, 4), offers = BW.offers.filter(o => o.store === st.id);
  const evs = st.cat === "dining" || st.cat === "cafe" ? EVENTS.filter(e => e.cat === "Music").slice(0, 2) : [];
  document.title = st.name + " · The Boardwalk Shopping Village";
  return `<div class="wrap"><div class="crumbs" style="padding-top:22px;color:var(--muted)"><a href="#/">Home</a> / <a href="#/stores">Stores</a> / <a href="#/stores?cat=${st.cat}">${catName(st.cat)}</a> / ${esc(st.name)}</div>
  <div class="detail" style="padding-top:20px">
    <div><div class="hero-img">${img(storeImg(st), st.name)}</div>
      <h1 style="font-size:clamp(2rem,4vw,3rem);margin-top:26px">${esc(st.name)} ${st.isNew ? '<span class="tag new" style="position:static;vertical-align:middle">New</span>' : ""}</h1>
      <p class="muted" style="font-weight:700">${catIcon(st.cat)} ${catName(st.cat)} · Unit ${st.unit} · ${openBadge(st)}</p>
      <p style="font-size:1.1rem">${esc(st.desc)}</p>
      <div class="chips" style="margin-bottom:22px">${st.tags.map(t => `<a class="chip" href="#/stores?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join("")}</div>
      ${offers.length ? `<h3>Current offers</h3><div class="grid g2" style="margin-bottom:24px">${offers.map(o => offerCard(o, false)).join("")}</div>` : ""}
      ${evs.length ? `<h3>Live nearby</h3><div class="grid g2">${evs.map(eventCard).join("")}</div>` : ""}</div>
    <aside>
      <div class="info-box"><h4>Visit</h4><dl class="kv"><dt>📍 Where</dt><dd>Unit ${st.unit} · ${st.unit[0] === "A" ? "North Boardwalk" : st.unit[0] === "B" ? "South Boardwalk" : "Waterside Terrace"}</dd><dt>📞 Phone</dt><dd><a class="link" href="tel:${st.phone.replace(/[^+\d]/g, "")}">${st.phone}</a></dd><dt>✉️ Email</dt><dd>hello@${st.id.replace(/-/g, "")}.example</dd></dl></div>
      <div class="info-box"><h4>Opening hours (sample)</h4><dl class="kv">${[1, 2, 3, 4, 5, 6, 0].map(d => { const [o, c] = storeHours(st, d); return `<dt class="${d === n.dow ? "today" : ""}">${DOW[d]}</dt><dd class="${d === n.dow ? "today" : ""}">${fmtH(o)} – ${fmtH(c)}</dd>`; }).join("")}</dl></div>
      <div style="display:grid;gap:10px"><a class="btn btn-pri" href="#/map?unit=${st.unit}">🗺️ Find on map</a><button class="btn btn-out" data-off="♡ Save to favorites" data-fav="s:${st.id}">${isFav("s:" + st.id) ? "♥ Saved" : "♡ Save to favorites"}</button><button class="btn btn-out" data-share>↗ Share</button><button class="btn btn-out" data-contact="${st.id}">✉️ Message the store</button></div>
    </aside></div>
  ${rel.length ? `<section style="padding-bottom:70px"><h2>You might also like</h2><div class="grid g4">${rel.map(storeCard).join("")}</div></section>` : ""}</div>`;
};

/* ----- Map ----- */
function unitGeom() {
  const g = {};
  BW.stores.forEach(s => {
    const row = s.unit[0], i = +s.unit.slice(1) - 1;
    if (row === "A" || row === "B") { const x = i < 5 ? 60 + 82 * i : 530 + 82 * (i - 5), y = row === "A" ? 140 : 345; g[s.unit] = { x, y, w: 80, h: 85, dx: x + 40, dy: row === "A" ? 225 : 345, row }; }
    else { const x = i < 4 ? 70 + 104 * i : 518 + 104 * (i - 4); g[s.unit] = { x, y: 490, w: 100, h: 90, dx: x + 50, dy: 490, row }; }
  });
  return g;
}
function mapSVG() {
  const G = unitGeom();
  const wrap = (t, n) => { const w = t.split(" "), l = []; let c = ""; w.forEach(x => { if ((c + " " + x).trim().length > n && c) { l.push(c); c = x; } else c = (c + " " + x).trim(); }); l.push(c); return l.slice(0, 2).map((s, i, a) => s.length > n + 1 ? s.slice(0, n) + "…" : s); };
  const planks = Array.from({ length: 12 }, (_, i) => `<line x1="0" x2="1000" y1="${232 + i * 10}" y2="${232 + i * 10}" stroke="#b9854d" stroke-width="1" opacity=".45"/>`).join("");
  const units = BW.stores.map(s => {
    const u = G[s.unit], lines = wrap(s.name.replace(/^The /, ""), u.row === "C" ? 13 : 10), dine = u.row === "C";
    return `<g class="unit ${dine ? "dine" : ""}" data-unit="${s.unit}" tabindex="0" role="button" aria-label="${esc(s.name)}, unit ${s.unit}"><rect x="${u.x}" y="${u.y}" width="${u.w}" height="${u.h}" rx="9"/>
      <text x="${u.x + u.w / 2}" y="${u.y + 26}" text-anchor="middle" font-size="17">${s.unit}</text>
      ${lines.map((l, i) => `<text x="${u.x + u.w / 2}" y="${u.y + 46 + i * 13}" text-anchor="middle" font-size="10.5" font-weight="700">${esc(l)}</text>`).join("")}
      <path d="M${u.dx - 12} ${u.dy} h24" stroke="${dine ? "#f08b1d" : "#27338f"}" stroke-width="5" stroke-linecap="round" transform="translate(0 ${u.row === "A" ? -3 : 3})"/></g>`;
  }).join("");
  return `<svg id="mapSvg" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive village map">
    <defs><pattern id="stripe" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#d7dbe0"/><rect x="0" width="2" height="22" fill="#fff" opacity=".8"/></pattern>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0de"/><stop offset="1" stop-color="#2a9db8"/></linearGradient></defs>
    <rect width="1000" height="700" fill="#e7efd8"/>
    <rect y="0" width="1000" height="44" fill="#6f7580"/><line x1="0" x2="1000" y1="22" y2="22" stroke="#f9b61b" stroke-width="3" stroke-dasharray="26 18"/>
    <text x="500" y="14" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" letter-spacing="3">NORMAN MANLEY BOULEVARD</text>
    <rect x="40" y="52" width="920" height="76" rx="12" fill="url(#stripe)"/><text x="200" y="98" text-anchor="middle" font-size="22" font-weight="800" fill="#6f7580" opacity=".85">🅿 FREE PARKING</text><text x="800" y="98" text-anchor="middle" font-size="22" font-weight="800" fill="#6f7580" opacity=".85">🅿 FREE PARKING</text>
    <rect x="470" y="44" width="60" height="196" fill="#e8c999"/><text x="500" y="70" text-anchor="middle" font-size="10" font-weight="800" fill="#6b4a1e">ENTRANCE ▼</text>
    <rect x="20" y="228" width="960" height="120" fill="#dcb680"/><g>${planks}</g>
    <rect x="20" y="430" width="960" height="60" fill="#cfe5b4"/><rect x="470" y="345" width="60" height="150" fill="#e8c999"/>
    ${[40, 120, 880, 950].map(x => `<text x="${x}" y="468" font-size="22">🌴</text>`).join("")}
    <text x="300" y="466" font-size="12" font-weight="800" fill="#4c7a2f">GARDEN WALK</text><text x="700" y="466" font-size="12" font-weight="800" fill="#4c7a2f">GARDEN WALK</text>
    <rect x="20" y="585" width="960" height="34" fill="#c9965c"/><text x="500" y="607" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" letter-spacing="3">WATERSIDE DINING TERRACE</text>
    <rect x="0" y="619" width="1000" height="81" fill="url(#sea)"/><path d="M0 640 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" stroke="#fff" fill="none" opacity=".5" stroke-width="3"/>
    <text x="500" y="672" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" letter-spacing="4">SEVEN MILE BEACH · CARIBBEAN SEA</text>
    <g><rect x="80" y="250" width="150" height="70" rx="12" fill="#27338f"/><text x="155" y="280" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">SUNSET STAGE</text><text x="155" y="300" text-anchor="middle" font-size="18">🎤🎶</text></g>
    <ellipse cx="640" cy="285" rx="105" ry="36" fill="#f9b61b" opacity=".9"/><text x="640" y="281" text-anchor="middle" font-size="12" font-weight="800" fill="#1a2366">SUNSET COURTYARD</text><text x="640" y="299" text-anchor="middle" font-size="16">⛱️🌅</text>
    <g font-size="20" text-anchor="middle"><text x="355" y="296">🏧</text><text x="410" y="296">🚻</text><text x="355" y="316" font-size="9" font-weight="800" fill="#1a2366">ATM</text><text x="410" y="316" font-size="9" font-weight="800" fill="#1a2366">WC</text><text x="800" y="296">ℹ️</text><text x="800" y="316" font-size="9" font-weight="800" fill="#1a2366">INFO KIOSK</text><text x="880" y="296">📶</text><text x="880" y="316" font-size="9" font-weight="800" fill="#1a2366">WI-FI</text><text x="940" y="296">♿</text></g>
    <g><rect x="130" y="8" width="130" height="28" rx="14" fill="#f9b61b"/><text x="195" y="27" text-anchor="middle" font-size="12" font-weight="800" fill="#1a2366">🚕 Taxi & Route stop</text></g>
    <g id="routeG"></g>${units}
    <g id="you"><circle class="pulse" cx="500" cy="44" r="12" fill="#27338f" opacity=".5"/><circle cx="500" cy="44" r="8" fill="#27338f" stroke="#fff" stroke-width="3"/><text x="500" y="32" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" stroke="#27338f" stroke-width="3" paint-order="stroke">YOU ARE HERE</text></g>
  </svg>`;
}
P.map = q => {
  return `<div class="map-layout">
    <aside class="map-side"><div class="top"><h2 style="font-size:1.6rem;margin:0 0 10px">Village Map</h2>
      <input class="input" style="width:100%" id="mQ" type="search" placeholder="Find a store or unit…" aria-label="Search map"><div class="chips" style="margin-top:10px" id="mChips"></div></div>
      <div class="map-list" id="mList"></div></aside>
    <div class="map-stage">${mapSVG()}
      <div class="legend"><span><i style="background:#fff"></i>Shops (A & B rows)</span><span><i style="background:#ffe7c2"></i>Dining (C row)</span><span><i style="background:#dcb680"></i>Boardwalk</span></div>
      <div class="map-ctl"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="reset" aria-label="Reset" style="font-size:1rem">⌂</button></div>
      <div class="map-pop" id="mPop"></div></div></div>`;
};
function mapInit(q) {
  const svg = $("#mapSvg"), G = unitGeom(); let sel = null, cat = "all", term = "", vb = [0, 0, 1000, 700];
  const setVB = (v, anim) => { vb = v; svg.setAttribute("viewBox", v.join(" ")); };
  const anim = to => { const from = vb.slice(), t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); setVB(from.map((a, i) => a + (to[i] - a) * e)); if (k < 1) requestAnimationFrame(f); })(t0); };
  const matches = s => (cat === "all" || s.cat === cat) && (!term || (s.name + " " + s.tags.join(" ") + " " + s.unit + " " + catName(s.cat)).toLowerCase().includes(term));
  function list() {
    const l = BW.stores.filter(matches).sort((a, b) => a.unit.localeCompare(b.unit, undefined, { numeric: true }));
    $("#mList").innerHTML = l.map(s => `<button class="m-item ${s.unit[0] === "C" ? "dine" : ""} ${sel === s.unit ? "on" : ""}" data-pick="${s.unit}"><span class="m-unit">${s.unit}</span><span><b>${esc(s.name)}</b><br><small class="muted">${catName(s.cat)}</small></span></button>`).join("") || '<div class="empty">No matches</div>';
    $$(".unit", svg).forEach(u => u.classList.toggle("dim", !matches(BW.stores.find(s => s.unit === u.dataset.unit))));
  }
  $("#mChips").innerHTML = `<button class="chip on" data-mc="all">All</button>` + BW.cats.map(c => `<button class="chip" data-mc="${c.id}">${c.icon}</button>`).join("");
  function select(unit, zoom = true) {
    sel = unit; const s = BW.stores.find(x => x.unit === unit), u = G[unit];
    $$(".unit", svg).forEach(x => x.classList.toggle("sel", x.dataset.unit === unit));
    const pts = u.row === "C" ? [[500, 44], [500, 458], [u.dx, 458], [u.dx, u.dy]] : [[500, 44], [500, 285], [u.dx, 285], [u.dx, u.dy]];
    $("#routeG").innerHTML = `<polyline class="route" points="${pts.map(p => p.join(",")).join(" ")}"/>`;
    $("#mPop").innerHTML = `<button class="x" data-popx aria-label="Close">✕</button>${img(storeImg(s), s.name)}<div class="bd"><span class="meta muted" style="font-weight:700">${catIcon(s.cat)} ${catName(s.cat)} · Unit ${s.unit}</span><h3 style="margin:.1em 0 .2em">${esc(s.name)}</h3>${openBadge(s)}<p class="muted" style="font-size:.9rem;margin:.5em 0 .8em">≈ ${Math.round((Math.abs(u.dx - 500) + Math.abs(u.dy - 44) + 60) / 6)} m walk from the main entrance</p><div style="display:flex;gap:8px"><a class="btn btn-sm btn-pri" href="#/store/${s.id}">Store details</a><button class="btn btn-sm btn-out" data-off="♡ Save" data-fav="s:${s.id}">${isFav("s:" + s.id) ? "♥ Saved" : "♡ Save"}</button></div></div>`;
    $("#mPop").classList.add("open"); list();
    if (zoom) { const st = svg.getBoundingClientRect(), w = 760, h = w * st.height / st.width, wide = st.width > 760; anim([u.dx - w * (wide ? .6 : .5), Math.max(-60, Math.min(740 - h, u.y + u.h / 2 - h * (wide ? .5 : .38))), w, h]); }
    const it = $(`[data-pick="${unit}"]`); if (it) it.scrollIntoView({ block: "nearest" });
  }
  list();
  svg.addEventListener("click", e => { const u = e.target.closest(".unit"); if (u && !drag.moved) select(u.dataset.unit); });
  svg.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { const u = e.target.closest(".unit"); if (u) { e.preventDefault(); select(u.dataset.unit); } } });
  $(".map-side").addEventListener("click", e => { const p = e.target.closest("[data-pick]"); if (p) select(p.dataset.pick); const c = e.target.closest("[data-mc]"); if (c) { cat = c.dataset.mc; $$("[data-mc]").forEach(x => x.classList.toggle("on", x === c)); list(); } });
  $("#mQ").addEventListener("input", e => { term = e.target.value.toLowerCase(); list(); });
  $(".map-stage").addEventListener("click", e => {
    if (e.target.closest("[data-popx]")) { $("#mPop").classList.remove("open"); $("#routeG").innerHTML = ""; sel = null; $$(".unit", svg).forEach(x => x.classList.remove("sel")); anim([0, 0, 1000, 700]); list(); }
    const z = e.target.closest("[data-z]"); if (z) { const k = z.dataset.z; if (k === "reset") anim([0, 0, 1000, 700]); else { const f = k === "in" ? .7 : 1.4, w = Math.min(1000, vb[2] * f), h = w * .7, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2; anim([Math.max(0, Math.min(1000 - w, cx - w / 2)), Math.max(0, Math.min(700 - h, cy - h / 2)), w, h]); } }
  });
  // drag to pan + wheel zoom
  const drag = { on: false, moved: false, x: 0, y: 0 };
  svg.addEventListener("pointerdown", e => { drag.on = true; drag.moved = false; drag.x = e.clientX; drag.y = e.clientY; });
  window.addEventListener("pointerup", () => { drag.on = false; setTimeout(() => drag.moved = false, 0); }, { once: false });
  svg.addEventListener("pointermove", e => { if (!drag.on) return; const r = svg.getBoundingClientRect(), k = vb[2] / r.width, dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k; if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true; if (drag.moved) { setVB([Math.max(-100, Math.min(1100 - vb[2], vb[0] - dx)), Math.max(-100, Math.min(800 - vb[3], vb[1] - dy)), vb[2], vb[3]]); drag.x = e.clientX; drag.y = e.clientY; } });
  svg.addEventListener("wheel", e => { e.preventDefault(); const f = e.deltaY < 0 ? .88 : 1.14, w = Math.min(1000, Math.max(260, vb[2] * f)), h = w * .7, r = svg.getBoundingClientRect(), px = vb[0] + (e.clientX - r.left) / r.width * vb[2], py = vb[1] + (e.clientY - r.top) / r.height * vb[3]; setVB([Math.max(0, Math.min(1000 - w, px - (px - vb[0]) * w / vb[2])), Math.max(0, Math.min(700 - h, py - (py - vb[1]) * h / vb[3])), w, h]); }, { passive: false });
  if (q.unit && G[q.unit.toUpperCase()]) select(q.unit.toUpperCase());
}

/* ----- Events ----- */
let EV = { view: "list", cat: "All", month: null };
P.events = () => {
  const cats = ["All", ...new Set(EVENTS.map(e => e.cat))];
  return `${banner("Events & Entertainment", "Live reggae, night markets, festivals, workshops and sunsets. Most events are free.", "music", " / <span>Events</span>")}
  <div class="wrap" style="padding:34px 22px 80px">
    <div class="dir-row" style="margin-bottom:24px"><div class="chips" id="evChips">${cats.map(c => `<button class="chip ${EV.cat === c ? "on" : ""}" data-evc="${c}">${c}</button>`).join("")}</div>
      <div class="toggle" style="margin-left:auto"><button data-evv="list" class="${EV.view === "list" ? "on" : ""}">☰ List</button><button data-evv="cal" class="${EV.view === "cal" ? "on" : ""}">📅 Calendar</button></div></div>
    <div id="evBody"></div></div>`;
};
function evFiltered() { return EVENTS.filter(e => EV.cat === "All" || e.cat === EV.cat); }
function evRender() {
  const l = evFiltered(), body = $("#evBody");
  if (EV.view === "list") {
    const horizon = l.filter(e => !e.rec).concat(l.filter(e => e.rec).slice(0, 9)).sort((a, b) => a.date.localeCompare(b.date));
    body.innerHTML = horizon.length ? horizon.map(e => { const d = evDate(e); return `<div class="ev-row fade"><div class="dt"><span>${d.m} · ${d.dow}</span><b>${d.d}</b></div><a href="#/event/${e.id}">${img(BW.img[e.img], e.title)}</a><div><span class="eyebrow">${e.cat}${e.rec ? " · Weekly" : ""}</span><h3 style="margin:.1em 0"><a href="#/event/${e.id}">${esc(e.title)}</a></h3><p class="muted" style="margin:0">🕘 ${e.time} · 📍 ${e.where} · ${e.price}</p></div><div class="act" style="display:flex;gap:8px">${favBtn("e:" + e.id).replace('class="fav', 'style="position:static" class="fav')}<a class="btn btn-sm btn-pri" href="#/event/${e.id}">Details</a></div></div>`; }).join("") : `<div class="empty"><div class="big">🎶</div><p>No events in this category.</p></div>`;
  } else {
    if (!EV.month) { const n = jamNow(); EV.month = [n.y, n.mo - 1]; }
    const [y, m] = EV.month, first = new Date(Date.UTC(y, m, 1)), start = first.getUTCDay(), days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), today = jamNow().iso;
    let cells = ""; for (let i = 0; i < start; i++) cells += `<div class="cal-d out"></div>`;
    for (let d = 1; d <= days; d++) {
      const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`, es = l.filter(e => e.date === iso);
      cells += `<div class="cal-d ${iso === today ? "today" : ""}"><b>${d}</b>${es.map(e => `<a class="cal-ev ${e.rec ? "rec" : e.featured ? "big" : ""}" href="#/event/${e.id}" title="${esc(e.title)}">${esc(e.title)}</a>`).join("")}</div>`;
    }
    for (let i = (start + days) % 7; i && i < 7; i++) cells += `<div class="cal-d out"></div>`;
    body.innerHTML = `<div class="cal"><div class="cal-h"><button data-cm="-1" aria-label="Previous month">‹</button><h3>${MONTHS[m]} ${y}</h3><button data-cm="1" aria-label="Next month">›</button></div><div class="cal-g">${DOW.map(d => `<div class="cal-dow">${d}</div>`).join("")}${cells}</div></div><p class="muted" style="margin-top:12px"><span class="cal-ev big" style="display:inline-block">Featured</span> <span class="cal-ev" style="display:inline-block">Event</span> <span class="cal-ev rec" style="display:inline-block">Weekly</span></p>`;
  }
}
function eventsInit() {
  evRender();
  $("#main").onclick = e => {
    const c = e.target.closest("[data-evc]"); if (c) { EV.cat = c.dataset.evc; $$("[data-evc]").forEach(x => x.classList.toggle("on", x === c)); evRender(); }
    const v = e.target.closest("[data-evv]"); if (v) { EV.view = v.dataset.evv; $$("[data-evv]").forEach(x => x.classList.toggle("on", x === v)); evRender(); }
    const cm = e.target.closest("[data-cm]"); if (cm) { let [y, m] = EV.month; m += +cm.dataset.cm; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } EV.month = [y, m]; evRender(); }
  };
}
P.event = id => {
  const e = EVENTS.find(x => x.id === id); if (!e) return P.notfound();
  const d = evDate(e), more = EVENTS.filter(x => x.id !== e.id && !x.rec && x.baseId !== e.baseId).slice(0, 3);
  document.title = e.title + " · The Boardwalk";
  return `${banner(esc(e.title), `${d.full} · ${e.time}`, e.img, ` / <a href="#/events">Events</a> / <span>${esc(e.title)}</span>`)}
  <div class="wrap detail"><div><div class="hero-img">${img(BW.img[e.img], e.title)}</div><h2 style="margin-top:28px">About this event</h2><p style="font-size:1.1rem">${esc(e.desc)}</p>
    <div class="notice">Sample event for mockup purposes — details, dates and prices are placeholders.</div></div>
    <aside><div class="info-box"><h4>Details</h4><dl class="kv"><dt>📅 Date</dt><dd>${d.full}</dd><dt>🕘 Time</dt><dd>${e.time}</dd><dt>📍 Where</dt><dd>${e.where}</dd><dt>🎟️ Price</dt><dd>${e.price}</dd><dt>🏷️ Type</dt><dd>${e.cat}${e.rec ? " · Weekly" : ""}</dd></dl></div>
    <div style="display:grid;gap:10px"><button class="btn btn-sun" data-rsvp="${e.id}">🎟️ I'm going — RSVP</button><button class="btn btn-pri" data-ics="${e.id}">📅 Add to calendar</button><button class="btn btn-out" data-off="♡ Save event" data-fav="e:${e.id}">${isFav("e:" + e.id) ? "♥ Saved" : "♡ Save event"}</button><button class="btn btn-out" data-share>↗ Share</button><a class="btn btn-out" href="#/map">🗺️ Find the venue</a></div></aside></div>
  <div class="wrap" style="padding-bottom:70px"><h2>More to enjoy</h2><div class="grid g3">${more.map(eventCard).join("")}</div></div>`;
};
function ics(e) {
  const [a, b] = e.time.split(" – "), p = t => { const m = t.match(/(\d+):(\d+)\s*(AM|PM)/i); let h = +m[1] % 12; if (/PM/i.test(m[3])) h += 12; return [h, +m[2]]; };
  const [sh, sm] = p(a), [eh, em] = p(b), ds = e.date.replace(/-/g, ""), f = (h, m) => String(h).padStart(2, "0") + String(m).padStart(2, "0") + "00";
  const txt = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Boardwalk Mockup//EN", "BEGIN:VEVENT", `UID:${e.id}@boardwalk.example`, `DTSTAMP:${ds}T000000Z`, `DTSTART;TZID=America/Jamaica:${ds}T${f(sh, sm)}`, `DTEND;TZID=America/Jamaica:${ds}T${f(eh, em)}`, `SUMMARY:${e.title}`, `LOCATION:${e.where}\\, The Boardwalk Shopping Village\\, Negril`, `DESCRIPTION:${e.desc.replace(/,/g, "\\,")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a2 = document.createElement("a"); a2.href = URL.createObjectURL(new Blob([txt], { type: "text/calendar" })); a2.download = e.title.replace(/\W+/g, "-") + ".ics"; a2.click(); toast("📅 Calendar file downloaded");
}

/* ----- Offers ----- */
P.offers = () => `${banner("Offers & Deals", "Show these at the till, or save them to your favorites. Valid while stocks last.", "shells", " / <span>Offers</span>")}
  <div class="wrap" style="padding:40px 22px 80px"><div class="chips" style="margin-bottom:26px" id="ofChips"><button class="chip on" data-of="All">All</button>${[...new Set(BW.offers.map(o => o.tag))].map(t => `<button class="chip" data-of="${t}">${t}</button>`).join("")}</div>
  <div class="grid g3" id="ofGrid">${BW.offers.map(o => offerCard(o)).join("")}</div></div>`;

/* ----- Visit ----- */
P.visit = (sub) => {
  const n = jamNow();
  return `${banner("Plan Your Visit", "Hours, directions, parking, accessibility and everything in between.", "hero-beach", " / <span>Visit</span>")}
  <section class="sec"><div class="wrap split"><div class="reveal"><span class="script">Open daily</span><h2>Opening Hours</h2>
    <div class="info-box"><dl class="kv" style="font-size:1.05rem">${[1, 2, 3, 4, 5, 6, 0].map(d => `<dt class="${d === n.dow ? "today" : ""}">${DOWL[d]}${d === n.dow ? " (today)" : ""}</dt><dd class="${d === n.dow ? "today" : ""}">${fmtH(S.hours[d][0])} – ${fmtH(S.hours[d][1])}</dd>`).join("")}</dl></div>
    <p class="muted">Restaurants, the rum lounge and the Friday Craft Market keep later hours. Holiday hours may vary.</p>
    <div class="notice">Sample hours for mockup — replace with real trading hours.</div></div>
    <div class="reveal">${osm()}</div></div></section>
  <section class="sec alt"><div class="wrap">${secHead("Getting here", "Easy to find, easy to reach", "")}
    <div class="grid g4 reveal">
      <div class="svc"><span class="em">🚗</span><div><h4>By car</h4><p>${S.address}. Free parking for 150+ vehicles.</p></div></div>
      <div class="svc"><span class="em">🚕</span><div><h4>Taxi / JUTA</h4><p>Licensed taxis queue at the main gate. Ask for “Boardwalk Village”.</p></div></div>
      <div class="svc"><span class="em">🚌</span><div><h4>Route taxi</h4><p>Shared route taxis between Negril & Savanna-la-Mar stop at the entrance.</p></div></div>
      <div class="svc"><span class="em">✈️</span><div><h4>From the airport</h4><p>About 75 min from Sangster Int'l (MBJ), 45 min from Negril Aerodrome (NEG).</p></div></div></div></div></section>
  <section class="sec" id="services"><div class="wrap">${secHead("Guest services", "Amenities & Services", "A few things to make your day easier.")}
    <div class="grid g4 reveal">${BW.services.map(s => `<div class="svc"><span class="em">${s.icon}</span><div><h4>${s.title}</h4><p>${s.text}</p></div></div>`).join("")}</div></div></section>
  <section class="sec alt" id="faq"><div class="wrap" style="max-width:860px">${secHead("Good to know", "Frequently Asked Questions", "")}
    <div class="acc reveal">${BW.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
    <p style="margin-top:20px">Still need help? <a class="link" href="#/contact">Contact guest services</a></p></div></section>`;
};

/* ----- Gift ----- */
P.gift = () => `${banner("Boardwalk Gift Cards", "A little slice of Negril, redeemable at every shop, restaurant and service in the village.", "starfish", " / <span>Gift Cards</span>")}
  <div class="wrap split" style="padding:60px 22px 80px"><div><div class="gc"><img src="assets/logo.png" alt=""><div><small>GIFT CARD</small><br><b id="gcAmt">J$5,000</b></div></div>
    <p class="muted" style="margin-top:18px">Digital delivery by email in minutes, or collect a physical card at the Info Kiosk. Mockup only — no payment is taken.</p></div>
  <form class="form panel-card" id="gcForm"><h2 style="font-size:1.8rem;margin:0">Choose an amount</h2>
    <div class="amts" id="gcAmts">${[2500, 5000, 10000, 20000].map((a, i) => `<button type="button" class="chip ${i === 1 ? "on" : ""}" data-amt="${a}">J$${a.toLocaleString()}</button>`).join("")}</div>
    <div class="f2"><label>Recipient name<input class="input" required placeholder="Jane"></label><label>Recipient email<input class="input" type="email" required placeholder="jane@email.com"></label></div>
    <label>Personal message<textarea class="input" placeholder="Enjoy the sunshine!"></textarea></label>
    <button class="btn btn-pri" style="justify-content:center">Purchase gift card</button></form></div>
  <section class="sec alt"><div class="wrap split"><div class="img">${img(BW.img["market-clothes"], "Shopping")}</div><div><span class="script">Earn as you shop</span><h2>Boardwalk Rewards</h2><p>Scan your phone number at any participating store to collect points, unlock birthday treats and get first access to Friday Night Craft Market specials.</p><ul style="padding-left:1.2em"><li>1 point per J$100 spent</li><li>Free dessert on your birthday</li><li>Members-only offers each month</li></ul><button class="btn btn-sun" data-join>Join for free</button></div></div></section>`;

/* ----- About ----- */
P.about = () => `${banner("About The Boardwalk", "An open-air village of local makers, flavours and sunsets in the heart of Negril.", "hero-cliffs", " / <span>About</span>")}
  <section class="sec"><div class="wrap split"><div class="reveal"><span class="script">Our story</span><h2>Built around the boardwalk — and the people who walk it</h2>
    <p>The Boardwalk Shopping Village brings together Negril's craftspeople, restaurateurs and entrepreneurs under one breezy roof of weathered wood and ocean light. Visitors find Jamaican-made treasures; locals find a home for their favourite jerk spot, pharmacy, and Friday-night market.</p>
    <p class="muted">Placeholder copy — replace with the centre's real story, ownership and mission.</p></div><div class="img reveal">${img(BW.img["market-art"], "Local artists")}</div></div></section>
  <section class="sec wood"><div class="wrap"><div class="stats reveal"><div><b>28</b><span>Shops & eateries</span></div><div><b>40+</b><span>Local makers</span></div><div><b>150+</b><span>Parking spaces</span></div><div><b>1</b><span>Great sunset</span></div></div></div></section>
  <section class="sec alt"><div class="wrap split"><div class="reveal"><span class="script">Journey</span><h2>Milestones</h2><div class="timeline"><div><b>Then</b><p style="margin:0">Opening year and founding vision (placeholder).</p></div><div><b>Growth</b><p style="margin:0">Dining terrace and Sunset Stage added.</p></div><div><b>Today</b><p style="margin:0">A vibrant community hub for visitors and locals alike.</p></div></div></div>
    <div class="grid g2 reveal"><div class="svc"><span class="em">🌿</span><div><h4>Local first</h4><p>Priority for Jamaican-owned makers and merchants.</p></div></div><div class="svc"><span class="em">♻️</span><div><h4>Reef-friendly</h4><p>Reef-safe products and plastic-free initiatives.</p></div></div><div class="svc"><span class="em">🎶</span><div><h4>Culture</h4><p>Live music and art every week.</p></div></div><div class="svc"><span class="em">🤝</span><div><h4>Community</h4><p>Supporting Negril schools and causes.</p></div></div></div></div></section>
  <section class="sec"><div class="wrap">${secHead("Explore Negril", "Beyond the boardwalk", "Ask our Info Kiosk or Kingfisher Tours Desk to book any of these.")}
    <div class="grid g4 reveal">${[["Seven Mile Beach", "hero-beach", "Powder-sand beach, five minutes away."], ["West End Cliffs", "hero-cliffs", "Cliff jumping & sunset views."], ["Sunset Sailing", "catamaran", "Catamaran cruises from the beach."], ["Xtabi Caves", "cave", "Sea caves along the cliffs."]].map(([t, k, d]) => `<div class="card"><div class="ph">${img(BW.img[k], t)}</div><div class="bd"><h3>${t}</h3><p class="sm">${d}</p></div></div>`).join("")}</div></div></section>`;

/* ----- Contact / leasing ----- */
P.contact = () => `${banner("Contact Us", "Questions, feedback or lost something? We're here every day.", "street", " / <span>Contact</span>")}
  <div class="wrap detail"><form class="form panel-card" id="contactForm"><h2 style="font-size:1.8rem;margin:0">Send us a message</h2>
    <div class="f2"><label>Name<input class="input" required></label><label>Email<input class="input" type="email" required></label></div>
    <label>Topic<select class="select"><option>General enquiry</option><option>Lost & found</option><option>Events & bookings</option><option>Feedback</option></select></label>
    <label>Message<textarea class="input" required></textarea></label><button class="btn btn-pri" style="justify-content:center">Send message</button></form>
  <aside><div class="info-box"><h4>Guest services</h4><dl class="kv"><dt>📍</dt><dd>${S.address}</dd><dt>📞</dt><dd>${S.phone}</dd><dt>✉️</dt><dd>${S.email}</dd></dl></div><div class="info-box"><h4>Info kiosk</h4><p style="margin:0">Courtyard · open during centre hours. Lost & found, maps, luggage hold and tour bookings.</p></div>${osm()}</aside></div>`;
P.leasing = () => `${banner("Lease With Us", "Bring your brand to Negril's busiest open-air village.", "beach-stalls", " / <span>Leasing</span>")}
  <div class="wrap detail"><div><h2>Available spaces (sample)</h2><div class="grid g2">${[["A11", "420 sq ft", "North boardwalk, corner"], ["B11", "380 sq ft", "South boardwalk, courtyard facing"], ["C9", "650 sq ft", "Waterside terrace, kitchen-ready"], ["Kiosk K1", "80 sq ft", "Courtyard pop-up kiosk"]].map(([u, s, d]) => `<div class="svc"><span class="em">🏬</span><div><h4>${u} · ${s}</h4><p>${d}</p></div></div>`).join("")}</div>
    <p class="muted" style="margin-top:20px">Placeholder spaces — update with real availability.</p></div>
    <form class="form panel-card" id="leaseForm"><h3 style="margin:0">Leasing enquiry</h3><label>Business name<input class="input" required></label><label>Contact email<input class="input" type="email" required></label><label>Type of business<select class="select"><option>Retail</option><option>Food & beverage</option><option>Services</option><option>Pop-up / market</option></select></label><label>Tell us more<textarea class="input"></textarea></label><button class="btn btn-sun" style="justify-content:center">Submit enquiry</button></form></div>`;

P.favorites = () => {
  const f = favs(), ss = f.filter(k => k[0] === "s").map(k => byId(BW.stores, k.slice(2))).filter(Boolean), ee = f.filter(k => k[0] === "e").map(k => EVENTS.find(e => e.id === k.slice(2))).filter(Boolean), oo = f.filter(k => k[0] === "o").map(k => byId(BW.offers, k.slice(2))).filter(Boolean);
  return `${banner("My Favorites", "Your saved stores, events and offers — stored on this device.", "palms", " / <span>Favorites</span>")}
  <div class="wrap" style="padding:40px 22px 80px">${!(ss.length + ee.length + oo.length) ? `<div class="empty"><div class="big">♡</div><h3>Nothing saved yet</h3><p>Tap the heart on any store, event or offer to save it here.</p><a class="btn btn-pri" href="#/stores">Browse stores</a></div>` :
    `${ss.length ? `<h2>Stores</h2><div class="grid g-auto" style="margin-bottom:40px">${ss.map(storeCard).join("")}</div>` : ""}${ee.length ? `<h2>Events</h2><div class="grid g-auto" style="margin-bottom:40px">${ee.map(eventCard).join("")}</div>` : ""}${oo.length ? `<h2>Offers</h2><div class="grid g3">${oo.map(o => offerCard(o)).join("")}</div>` : ""}`}</div>`;
};
P.credits = () => `${banner("Photo Credits", "Mockup imagery sourced from Wikimedia Commons (free-licensed). Replace with the village's own photography before launch.", "coast", " / <span>Credits</span>")}
  <div class="wrap" style="padding:40px 22px 80px"><p>Each image links to its Commons page for the photographer, licence and required attribution (typically Creative Commons). The logo is the property of The Boardwalk Shopping Village.</p>
  <div class="grid g-auto">${BW.credits.map(([f, t]) => `<div class="svc"><img src="assets/img/${f}" alt="" style="width:70px;height:56px;object-fit:cover;border-radius:8px"><div><h4>${f}</h4><p><a class="link" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(t.replace(/ /g, "_"))}">${esc(t)}</a></p></div></div>`).join("")}</div></div>`;
P.privacy = () => `${banner("Privacy & Terms", "Placeholder legal page for the mockup.", "driftwood", " / <span>Privacy</span>")}<div class="wrap" style="padding:40px 22px 80px;max-width:820px"><p>This is a design mockup. No data is collected or transmitted. Favorites are stored only in your browser's local storage. Replace this page with real privacy and terms content before launch.</p></div>`;
P.notfound = () => `<div class="wrap empty" style="padding:120px 22px"><div class="big">🌊</div><h1 style="font-size:2.4rem">Page washed out to sea</h1><p>We couldn't find that page.</p><a class="btn btn-pri" href="#/">Back to home</a></div>`;

/* ---------- Router ---------- */
function parse() {
  const h = location.hash.replace(/^#\/?/, ""), [path, qs] = h.split("?"), parts = path.split("/").filter(Boolean), q = {};
  new URLSearchParams(qs || "").forEach((v, k) => q[k] = v);
  return { parts, q };
}
function route() {
  const { parts, q } = parse(), main = $("#main"), r = parts[0] || "home", arg = parts[1];
  EVENTS = EVENTS.length ? EVENTS : buildEvents();
  document.title = "The Boardwalk Shopping Village · Negril, Jamaica";
  let html;
  const fn = { home: P.home, stores: P.stores, dining: P.dining, store: () => P.store(arg), map: () => P.map(q), events: P.events, event: () => P.event(decodeURIComponent(arg || "")), offers: P.offers, visit: () => P.visit(arg), gift: P.gift, about: P.about, contact: P.contact, leasing: P.leasing, favorites: P.favorites, credits: P.credits, privacy: P.privacy }[r];
  html = fn ? fn(q) : P.notfound();
  main.onclick = null; main.innerHTML = `<div class="fade">${html}</div>`;
  const titles = { stores: "Store Directory", dining: "Dining", map: "Village Map", events: "Events", offers: "Offers", visit: "Plan Your Visit", gift: "Gift Cards", about: "About", contact: "Contact", leasing: "Lease With Us", favorites: "My Favorites", credits: "Photo Credits", privacy: "Privacy & Terms" };
  if (titles[r]) document.title = titles[r] + " · The Boardwalk Shopping Village";
  if (r === "stores") dirInit(BW.cats.map(c => c.id)); if (r === "dining") dirInit(["dining", "cafe"]);
  if (r === "map") mapInit(q); if (r === "events") eventsInit(); if (r === "home") heroInit();
  $$("nav.primary a").forEach(a => a.classList.toggle("on", a.dataset.nav === (r === "store" ? "stores" : r === "event" ? "events" : r)));
  closeAll();
  if ((r === "visit") && (arg === "faq" || arg === "services")) setTimeout(() => $("#" + arg).scrollIntoView({ behavior: "smooth" }), 60); else window.scrollTo(0, 0);
  observe();
}
let heroT;
function heroInit() {
  const sl = $$(".hero-slide"), dots = $$("[data-slide]"); let i = 0;
  const go = n => { i = (n + sl.length) % sl.length; sl.forEach((s, k) => s.classList.toggle("on", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k === i)); };
  clearInterval(heroT); heroT = setInterval(() => { if (!$(".hero")) return clearInterval(heroT); go(i + 1); }, 6500);
  dots.forEach(d => d.onclick = () => { go(+d.dataset.slide); });
  $("#heroSearch").onsubmit = e => { e.preventDefault(); location.hash = "#/stores?q=" + encodeURIComponent(new FormData(e.target).get("q")); };
}
function observe() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
  $$(".reveal").forEach(el => io.observe(el));
}

/* ---------- Search overlay ---------- */
function runSearch(q) {
  q = q.trim().toLowerCase(); const out = $("#sRes");
  if (!q) { out.innerHTML = '<p class="muted" style="padding:10px">Start typing to search stores, dining, events and offers.</p>'; return; }
  const m = t => t.toLowerCase().includes(q);
  const st = BW.stores.filter(s => m(s.name + " " + s.desc + " " + s.tags.join(" ") + " " + catName(s.cat) + " " + s.unit)).slice(0, 8);
  const ev = EVENTS.filter(e => !e.rec && m(e.title + " " + e.desc + " " + e.cat)).slice(0, 4);
  const of = BW.offers.filter(o => m(o.title + " " + o.detail + " " + o.tag)).slice(0, 3);
  const pages = [["Opening hours", "#/visit"], ["Parking & directions", "#/visit"], ["Gift cards", "#/gift"], ["FAQs", "#/visit/faq"], ["Contact", "#/contact"], ["Lease with us", "#/leasing"], ["Village map", "#/map"]].filter(p => m(p[0]));
  out.innerHTML = [...st.map(s => `<a class="s-item" href="#/store/${s.id}">${img(storeImg(s), "")}<div><b>${esc(s.name)}</b><br><small>${catName(s.cat)} · Unit ${s.unit}</small></div></a>`),
    ...ev.map(e => `<a class="s-item" href="#/event/${e.id}">${img(BW.img[e.img], "")}<div><b>${esc(e.title)}</b><br><small>Event · ${evDate(e).m} ${evDate(e).d}</small></div></a>`),
    ...of.map(o => `<a class="s-item" href="#/offers"><div style="width:54px;text-align:center;font-size:1.8rem">🏷️</div><div><b>${esc(o.title)}</b><br><small>Offer</small></div></a>`),
    ...pages.map(p => `<a class="s-item" href="${p[1]}"><div style="width:54px;text-align:center;font-size:1.8rem">📄</div><div><b>${p[0]}</b><br><small>Page</small></div></a>`)].join("") || '<div class="empty"><div class="big">🔎</div>No results for “' + esc(q) + '”.</div>';
}
function closeAll() { $("#drawer").classList.remove("open"); $("#searchOv").classList.remove("open"); document.body.style.overflow = ""; }

/* ---------- Global events ---------- */
document.addEventListener("click", e => {
  const t = e.target;
  const fv = t.closest("[data-fav]"); if (fv) { e.preventDefault(); e.stopPropagation(); const k = fv.dataset.fav, on = toggleFav(k); if (fv.classList.contains("fav")) { fv.classList.toggle("on", on); fv.textContent = on ? "♥" : "♡"; } else fv.textContent = on ? "♥ Saved" : (fv.dataset.off || "♡ Save"); if (parse().parts[0] === "favorites" && !on) route(); return; }
  if (t.closest("[data-close]")) { closeModal(); closeAll(); }
  if (t.id === "modal") closeModal();
  if (t.closest("#btnBurger")) { $("#drawer").classList.add("open"); }
  if (t.closest("#btnSearch")) { $("#searchOv").classList.add("open"); document.body.style.overflow = "hidden"; setTimeout(() => $("#sInput").focus(), 50); runSearch($("#sInput").value); }
  if (t.id === "searchOv") closeAll();
  if (t.closest("#drawer a")) closeAll();
  const chip = t.closest("[data-sq]"); if (chip) { $("#sInput").value = chip.dataset.sq; runSearch(chip.dataset.sq); }
  if (t.closest("#sRes a")) closeAll();
  const ic = t.closest("[data-ics]"); if (ic) ics(EVENTS.find(x => x.id === ic.dataset.ics));
  const rs = t.closest("[data-rsvp]"); if (rs) { const ev = EVENTS.find(x => x.id === rs.dataset.rsvp); openModal(`<h2 style="font-size:1.7rem">RSVP · ${esc(ev.title)}</h2><form class="form" id="rsvpForm"><label>Your name<input class="input" required></label><label>Email<input class="input" type="email" required></label><label>Guests<select class="select"><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></label><button class="btn btn-sun" style="justify-content:center">Confirm RSVP</button></form>`); }
  if (t.closest("[data-share]")) { const u = location.href; if (navigator.share) navigator.share({ title: document.title, url: u }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => toast("🔗 Link copied")); else toast("Copy the page URL to share"); }
  const ct = t.closest("[data-contact]"); if (ct) { const s = byId(BW.stores, ct.dataset.contact); openModal(`<h2 style="font-size:1.6rem">Message ${esc(s.name)}</h2><form class="form" id="msgForm"><label>Your email<input class="input" type="email" required></label><label>Message<textarea class="input" required placeholder="Ask about stock, sizes, bookings…"></textarea></label><button class="btn btn-pri" style="justify-content:center">Send</button></form>`); }
  if (t.closest("[data-join]")) openModal(`<h2 style="font-size:1.6rem">Join Boardwalk Rewards</h2><form class="form" id="joinForm"><label>Name<input class="input" required></label><label>Mobile / email<input class="input" required></label><button class="btn btn-sun" style="justify-content:center">Create free account</button></form>`);
  const soon = t.closest("[data-soon]"); if (soon) { e.preventDefault(); toast("Social links go live at launch"); }
  const of = t.closest("[data-of]"); if (of) { $$("[data-of]").forEach(x => x.classList.toggle("on", x === of)); const l = of.dataset.of === "All" ? BW.offers : BW.offers.filter(o => o.tag === of.dataset.of); $("#ofGrid").innerHTML = l.map(o => offerCard(o)).join(""); }
  const am = t.closest("[data-amt]"); if (am) { $$("[data-amt]").forEach(x => x.classList.toggle("on", x === am)); $("#gcAmt").textContent = "J$" + (+am.dataset.amt).toLocaleString(); }
  if (t.id === "toTop") window.scrollTo({ top: 0, behavior: "smooth" });
});
document.addEventListener("submit", e => {
  const f = e.target, id = f.id; if (!id) return; e.preventDefault();
  const msgs = { newsForm: "🌴 Welcome aboard! Check your inbox (mock).", contactForm: "✉️ Message sent — we'll reply soon (mock).", leaseForm: "🏬 Enquiry received — our team will be in touch (mock).", gcForm: "🎁 Gift card ordered (mock — no payment taken).", rsvpForm: "🎟️ You're on the list! See you there.", msgForm: "✉️ Message sent to the store (mock).", joinForm: "🎉 Welcome to Boardwalk Rewards (mock)." };
  if (msgs[id]) { closeModal(); toast(msgs[id]); f.reset(); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); closeAll(); } if ((e.key === "/" ) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $("#btnSearch").click(); } });
$("#sInput").addEventListener("input", e => runSearch(e.target.value));
$("#sChips").innerHTML = ["jerk", "souvenirs", "spa", "tours", "coffee", "live music", "sandals"].map(c => `<button class="chip" data-sq="${c}">${c}</button>`).join("");
window.addEventListener("scroll", () => $("#toTop").classList.toggle("show", scrollY > 700), { passive: true });
window.addEventListener("hashchange", route);

/* Shop dropdown */
$("#ddShop").innerHTML = `<a href="#/stores"><b>🛍️ All stores</b></a>` + BW.cats.filter(c => c.id !== "dining" && c.id !== "cafe").map(c => `<a href="#/stores?cat=${c.id}">${c.icon} ${c.name}</a>`).join("");

/* Open status + weather */
function status() {
  const n = jamNow(), [o, c] = S.hours[n.dow], open = n.hr >= o && n.hr < c;
  $("#openPill").classList.toggle("closed", !open); $("#openTxt").textContent = open ? "Open now" : "Closed now";
  $("#todayHrs").textContent = `Today ${fmtH(o)} – ${fmtH(c)}`;
}
status(); setInterval(status, 60000);
fetch("https://api.open-meteo.com/v1/forecast?latitude=18.28&longitude=-78.35&current=temperature_2m,weather_code").then(r => r.json()).then(d => { const t = Math.round(d.current.temperature_2m), c = d.current.weather_code, ic = c === 0 ? "☀️" : c < 4 ? "⛅" : c < 70 ? "🌧️" : "⛈️"; $("#wx").textContent = `${ic} ${t}°C in Negril`; }).catch(() => {});
updFavCount(); route();
})();
