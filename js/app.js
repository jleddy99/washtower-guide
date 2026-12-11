/* Laundry Guide: a tiny hash-routed reference app. Content lives in data.js. */
(function () {
  "use strict";
  const D = window.DATA;
  const view = document.getElementById("view");

  // ---------- helpers ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ul = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const icon = (name, cls = "") =>
    `<svg class="ic ${cls}" viewBox="0 -960 960 960" aria-hidden="true"><path d="${window.ICONS[name] || ""}"/></svg>`;
  let snackTimer = null;
  function snackbar(msg, warn) {
    let el = document.getElementById("snackbar");
    if (!el) {
      el = document.createElement("div");
      el.id = "snackbar"; el.className = "snackbar"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle("warn", !!warn);
    el.classList.add("show");
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => el.classList.remove("show"), Math.max(3000, msg.length * 55));
  }
  const allowedList = (allowed, scale) => (allowed === "all" ? scale.slice() : allowed.slice());
  const machineName = (m) => (m === "both" ? "Washer & dryer" : m === "washer" ? "Washer" : "Dryer");
  const footer = `<footer class="src">Unofficial personal guide, written from the
    <a href="${D.manualUrl}" target="_blank" rel="noopener">LG owner's manual</a> (MFL71996109).
    Not affiliated with LG. When in doubt, the manual and your care labels win.</footer>`;

  // ---------- pages ----------
  const pages = {};

  const listItem = (href, ic, title, sub) =>
    `<a class="m3-li state" href="${href}"><span class="m3-av">${icon(ic)}</span><span class="m3-li-text"><span class="m3-li-head">${esc(title)}</span>${sub ? `<span class="m3-li-sub">${esc(sub)}</span>` : ""}</span>${icon("chevron_right", "m3-li-trail")}</a>`;

  pages.home = () => {
    const groups = [
      ["Learn & use", [
        ["#/detergent", "soap", "Detergent & drawer", "What goes where"],
        ["#/loading", "apparel", "Sorting & loading", "Avoid shaking and lint"],
        ["#/panel/washer", "tune", "Buttons & panel", "Practice, find hidden features"],
        ["#/cycles/washer", "view_list", "All cycles", "Settings each one allows"],
        ["#/start", "format_list_numbered", "Step by step", "Run a load start to finish"],
      ]],
      ["Troubleshooting & maintenance", [
        ["#/fix", "handyman", "Something's off", "Smells, noises, leaks"],
        ["#/codes", "dialpad", "Error codes", "What the display means"],
        ["#/care", "cleaning_services", "Care & cleaning", "Tub Clean, filters, vent"],
      ]],
    ];
    return `
      <h1 class="home-h1">Laundry, sorted.</h1>
      <div role="search" aria-label="Laundry guide">
      <label class="m3-search">
        ${icon("search")}
        <input id="homeSearch" type="search" placeholder="Search codes, problems, cycles" aria-label="Search" autocomplete="off" autocorrect="off" spellcheck="false">
        <button type="button" class="m3-search-clear state hidden" id="homeClear" aria-label="Clear search">${icon("close")}</button>
      </label>
      </div>
      <div id="homeResults"></div>
      <div id="homeBrowse">
        <a class="m3-hero state" href="#/pick">
          ${icon("checkroom", "m3-hero-ic")}
          <span class="m3-hero-body">
            <span class="t-title-l">What am I washing?</span>
            <span class="t-body-m">Pick a load type to get the washer and dryer settings.</span>
            <span class="m3-btn filled">Choose a load</span>
          </span>
        </a>
        <section class="m3-tip">
          <h2 class="m3-tip-head">${icon("lightbulb")}<span>Good to know</span></h2>
          <ul class="t-body-m">${D.goodToKnow.slice(0, 2).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <a class="m3-btn text state" href="#/about">See all tips</a>
        </section>
        ${groups.map(([title, items]) => `
          <h2 class="m3-section">${title}</h2>
          <div class="m3-list">${items.map((i) => listItem(...i)).join("")}</div>`).join("")}
      </div>
      ${footer}`;
  };
  pages.home.after = () => {
    const input = document.getElementById("homeSearch");
    const clear = document.getElementById("homeClear");
    const out = document.getElementById("homeResults");
    const browse = document.getElementById("homeBrowse");
    const idx = searchIndex();
    const run = () => {
      const q = input.value.trim().toLowerCase();
      clear.classList.toggle("hidden", !input.value);
      if (!q) { out.innerHTML = ""; browse.classList.remove("hidden"); return; }
      browse.classList.add("hidden");
      const words = q.split(/\s+/);
      const hits = idx
        .map((e) => ({ e, score: scoreEntry(e, q, words) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);
      out.innerHTML = hits.length
        ? `<div class="m3-list">${hits.map(({ e }) => listItem(e.href, e.ic, e.title, e.sub)).join("")}</div>`
        : `<p class="on-variant t-body-m">Nothing found. Try a different word, like a code (OE) or a problem (smell).</p>`;
    };
    input.addEventListener("input", run);
    clear.addEventListener("click", () => { input.value = ""; run(); input.focus(); });
  };

  function searchIndex() {
    const idx = [];
    D.codes.forEach((c) => idx.push({ ic: "dialpad", title: `${c.code}: ${c.title}`, sub: machineName(c.machine), href: `#/codes/${encodeURIComponent(c.code.split(" ")[0])}`, keys: [c.code, ...(c.aliases || [])].map((k) => k.toLowerCase()), text: [c.title, ...c.causes, ...c.fix].join(" ") }));
    D.symptoms.forEach((s, i) => idx.push({ ic: "handyman", title: s.q, sub: machineName(s.machine), href: `#/fix/${i}`, keys: [], text: s.q + " " + s.a.join(" ") }));
    D.loads.forEach((l) => idx.push({ ic: l.icon, title: l.name, sub: l.sub, href: `#/pick/${l.id}`, keys: [], text: [l.name, l.sub, l.wash?.cycle, l.dry?.cycle, ...(l.tips || [])].join(" ") }));
    D.washerCycles.forEach((c) => idx.push({ ic: "local_laundry_service", title: `Washer: ${c.name}`, sub: c.what, href: `#/cycles/washer`, keys: [], text: c.name + " " + c.what + " " + c.notes.join(" ") }));
    D.dryerCycles.forEach((c) => idx.push({ ic: "mode_heat", title: `Dryer: ${c.name}`, sub: c.what, href: `#/cycles/dryer`, keys: [], text: c.name + " " + c.what + " " + c.notes.join(" ") }));
    D.care.forEach((c) => idx.push({ ic: "cleaning_services", title: c.title, sub: "Care & cleaning", href: `#/care/${c.id}`, keys: [], text: c.title + " " + c.steps.join(" ") + " " + (c.note || "") }));
    D.hiddenHolds.forEach(([what, w, d]) => idx.push({ ic: "tune", title: what, sub: `Hold 3 sec: washer ${w}${d !== "—" ? `, dryer ${d}` : ""}`, href: `#/panel/washer`, keys: [], text: what + " hold" }));
    idx.push({ ic: "soap", title: "Detergent & dispenser drawer", sub: "HE only, pods, bleach, softener", href: "#/detergent", keys: [], text: "detergent pods bleach softener dispenser drawer HE powder liquid " + D.detergentRules.join(" ") });
    idx.push({ ic: "apparel", title: "Sorting & loading", sub: "Colors, lint, balance", href: "#/loading", keys: [], text: "sort sorting load loading lint colors overload balance " + D.loading.washer.join(" ") });
    return idx;
  }
  function scoreEntry(e, q, words) {
    if (e.keys.includes(q)) return 100;
    if (e.keys.some((k) => k.startsWith(q))) return 60;
    const hay = (e.title + " " + e.text).toLowerCase();
    if (!words.every((w) => hay.includes(w))) return 0;
    return e.title.toLowerCase().includes(q) ? 30 : 10;
  }

  // ---------- shared M3 building blocks ----------
  const head = (title, lede) => `<h1 class="page-h1">${esc(title)}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}`;
  const seg = (base, which) => `<nav class="m3-seg" aria-label="Machine">${["washer", "dryer"].map((m) =>
    `<a class="state ${m === which ? "on" : ""}" href="#/${base}/${m}" ${m === which ? 'aria-current="page"' : ""}>${m === which ? icon("check") : ""}${m === "washer" ? "Washer" : "Dryer"}</a>`).join("")}</nav>`;
  const staticRow = (title, sub, ic, over) =>
    `<div class="m3-li static">${ic ? `<span class="m3-av">${icon(ic)}</span>` : ""}<span class="m3-li-text">${over ? `<span class="m3-li-over">${esc(over)}</span>` : ""}<span class="m3-li-head">${esc(title)}</span>${sub ? `<span class="m3-li-sub">${esc(sub)}</span>` : ""}</span></div>`;
  const callout = (kind, ic, html) => `<div class="m3-callout ${kind}">${icon(ic)}<div>${html}</div></div>`;
  const expander = (id, title, bodyHtml, open, ic) => `
    <details class="m3-exp" id="${id}" ${open ? "open" : ""}>
      <summary class="state">${ic ? `<span class="m3-av">${icon(ic)}</span>` : ""}<span class="grow">${esc(title)}</span>${icon("keyboard_arrow_down", "exp-ic")}</summary>
      <div class="exp-body ${ic ? "indent" : ""}">${bodyHtml}</div>
    </details>`;
  const steps = (items) => `<ol class="steps">${items.map((i) => `<li><span>${esc(i)}</span></li>`).join("")}</ol>`;
  const SEV = { info: ["info", "Not a problem"], diy: ["build", "You can fix it"], service: ["support_agent", "Call for service"], danger: ["warning", "Act now"] };

  // ---------- What am I washing? ----------
  pages.pick = (id) => {
    if (id) return pickDetail(D.loads.find((l) => l.id === id));
    return `
      ${head("What are you washing?", "Pick one to see which washer and dryer cycles to use.")}
      <div class="m3-list">${D.loads.map((l) => listItem(`#/pick/${l.id}`, l.icon, l.name, l.sub)).join("")}</div>
      <p class="lede" style="margin-top:12px">Suggestions based on the manual's cycle descriptions. A garment's care label always wins.</p>
      ${footer}`;
  };
  function pickDetail(l) {
    if (!l) return notFound();
    const card = (label, ic, x) => x ? `
      <div class="m3-card tonal ws-card">
        <div class="over">${icon(ic)}${label}</div>
        <div class="cyc">${esc(x.cycle)}</div>
        ${x.settings ? `<div class="set">${esc(x.settings)}</div>` : ""}
      </div>` : "";
    return `
      <div class="load-head"><span class="m3-av">${icon(l.icon)}</span><div><h1 class="page-h1" style="padding:0;margin:0">${esc(l.name)}</h1><div class="lede" style="margin:0">${esc(l.sub)}</div></div></div>
      ${card("Wash", "local_laundry_service", l.wash)}
      ${card("Dry", "mode_heat", l.dry)}
      ${l.tips && l.tips.length ? `<div class="m3-card outlined"><div class="card-head">${icon("lightbulb")}<h2 class="h-title">Tips</h2></div>${ul(l.tips)}</div>` : ""}
      <a class="m3-btn tonal state" href="#/panel/washer">${icon("tune")}Practice it on the panel</a>
      ${footer}`;
  }

  // ---------- All cycles ----------
  pages.cycles = (which) => {
    which = which === "dryer" ? "dryer" : "washer";
    const chips = (setting, scale) => {
      if (!setting.def) return `<span class="machine">Not adjustable</span>`;
      const ok = allowedList(setting.allowed, scale);
      return `<div class="v-chips">${ok.map((v) => `<span class="v-chip ${v === setting.def ? "def" : ""}">${v === setting.def ? icon("check") : ""}${esc(v)}</span>`).join("")}</div>`;
    };
    const opts = (list) => `<div class="v-chips">${list.map((o) => `<span class="v-chip">${esc(o)}</span>`).join("")}</div>`;
    const notes = (n) => (n.length ? `<div class="notes">${ul(n)}</div>` : "");
    let body;
    if (which === "washer") {
      body = D.washerCycles.map((c) => `
        <div class="m3-card outlined">
          <h2 class="h-title">${esc(c.name)}</h2>
          <p class="t-body-m on-variant">${esc(c.what)}</p>
          <dl class="set-rows">
            <dt>Temp</dt><dd>${chips(c.temp, D.scales.washTemp)}</dd>
            <dt>Spin</dt><dd>${chips(c.spin, D.scales.spin)}</dd>
            <dt>Soil</dt><dd>${chips(c.soil, D.scales.soil)}</dd>
            <dt>Options</dt><dd>${opts([c.steam && "Steam", c.prewash && "Pre-wash", "Extra Rinse", "Delay Wash"].filter(Boolean))}</dd>
          </dl>
          ${notes(c.notes)}
        </div>`).join("") + `
        <h2>Hidden cycles</h2>
        <div class="m3-list">${D.washerSpecial.map((s) => staticRow(s.name, `${s.what} ${s.how}.`, "touch_app")).join("")}</div>
        <h2>Options</h2>
        <div class="m3-list">${D.washerOptions.map((o) => staticRow(o.name, o.what)).join("")}</div>`;
    } else {
      body = D.dryerCycles.map((c) => `
        <div class="m3-card outlined">
          <h2 class="h-title">${esc(c.name)}</h2>
          <p class="t-body-m on-variant">${esc(c.what)}</p>
          <dl class="set-rows">
            <dt>Heat</dt><dd><div class="v-chips"><span class="v-chip def">${icon("check")}${esc(c.temp)}</span><span class="machine">set by the cycle</span></div></dd>
            <dt>Dry level</dt><dd>${chips(c.dry, D.scales.dryLevel)}</dd>
            <dt>Options</dt><dd>${opts([c.wrinkle && "Wrinkle Care", c.energySaver && "Energy Saver (on)", "Time Dry"].filter(Boolean))}</dd>
          </dl>
          ${notes(c.notes)}
        </div>`).join("") + `
        <h2>Options</h2>
        <div class="m3-list">${D.dryerOptions.map((o) => staticRow(o.name, o.what)).join("")}</div>`;
    }
    return `${head("All cycles", "Each cycle's choices. The filled chip with a check is its default.")}${seg("cycles", which)}${body}${footer}`;
  };

  // ---------- Error codes ----------
  pages.codes = (pre) => `
    ${head("Error codes", "Type what the display shows.")}
    <div role="search" aria-label="Error codes">
    <label class="m3-search">
      ${icon("search")}
      <input id="codeSearch" type="search" placeholder="Search codes, like OE or d80" aria-label="Search error codes" value="${esc(pre ? decodeURIComponent(pre) : "")}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false">
      <button type="button" class="m3-search-clear state hidden" id="codeClear" aria-label="Clear search">${icon("close")}</button>
    </label>
    </div>
    <div class="m3-chips" id="codeChips" role="group" aria-label="Filter">
      ${[["all", "All"], ["washer", "Washer"], ["dryer", "Dryer"]].map(([m, l], i) => `<button type="button" class="m3-chip state ${i ? "" : "on"}" data-m="${m}" aria-pressed="${!i}">${i ? "" : icon("check")}${l}</button>`).join("")}
    </div>
    <div id="codeList"></div>
    <p class="lede" style="margin-top:12px">No code but something's wrong? <a href="#/fix">Check Fix</a>.</p>
    ${footer}`;
  pages.codes.after = () => {
    const input = document.getElementById("codeSearch");
    const clear = document.getElementById("codeClear");
    const list = document.getElementById("codeList");
    const chipsEl = document.getElementById("codeChips");
    let machine = "all";
    const norm = (s) => s.toLowerCase().replace(/\s+/g, "");
    const render = () => {
      clear.classList.toggle("hidden", !input.value);
      const q = norm(input.value);
      const rows = D.codes.filter((c) => {
        if (machine !== "all" && c.machine !== machine && c.machine !== "both") return false;
        if (!q) return true;
        const keys = [c.code, ...(c.aliases || [])].map(norm);
        // treat letter O and digit 0 as the same: the display makes them look alike
        const qq = q.replace(/o/g, "0");
        return keys.some((k) => k.startsWith(q) || k.replace(/o/g, "0").startsWith(qq)) || c.title.toLowerCase().includes(input.value.trim().toLowerCase());
      });
      // Auto-open when a search narrows to one or two codes, so the answer shows at once.
      const open = q && rows.length <= 2;
      list.innerHTML = rows.length ? CODE_ORDER.map((lvl) => {
          const g = rows.filter((c) => c.level === lvl);
          return g.length ? `<h2 class="code-group ${lvl}">${icon(SEV[lvl][0])}${SEV[lvl][1]}<span class="count">${g.length}</span></h2>
            <div class="m3-list">${g.map((c) => codeRow(c, open)).join("")}</div>` : "";
        }).join("")
        : `<p class="lede">No matching code. Check for letters that look like numbers (O vs 0, S vs 5), or look in <a href="#/fix">Fix</a>.</p>`;
    };
    chipsEl.addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      machine = b.dataset.m;
      chipsEl.querySelectorAll("button").forEach((x) => {
        const on = x === b;
        x.classList.toggle("on", on); x.setAttribute("aria-pressed", on);
        x.innerHTML = (on ? icon("check") : "") + x.textContent;
      });
      render();
    });
    input.addEventListener("input", render);
    clear.addEventListener("click", () => { input.value = ""; render(); input.focus(); });
    render();
  };
  // Most urgent first, then the ones you can handle yourself.
  const CODE_ORDER = ["danger", "diy", "service", "info"];
  function codeRow(c, open) {
    return `<details class="m3-exp code-exp" ${open ? "open" : ""}>
      <summary class="state">
        <span class="codebox ${c.code.length > 4 ? "long" : ""}">${esc(c.code)}</span>
        <span class="grow"><span class="code-title">${esc(c.title)}</span><span class="machine">${machineName(c.machine)}</span></span>
        ${icon("keyboard_arrow_down", "exp-ic")}
      </summary>
      <div class="exp-body">
        <div class="lbl">Why</div>${ul(c.causes)}
        <div class="lbl">What to do</div>${ul(c.fix)}
      </div>
    </details>`;
  }

  // ---------- Something's off ----------
  pages.fix = (openIdx) => {
    const groups = [["washer", "Washer"], ["dryer", "Dryer"], ["both", "Both"]];
    return `
      ${head("Something's off?", `Common problems with no error code. Showing a code? <a href="#/codes">Look it up</a>.`)}
      ${groups.map(([m, label]) => `
        <h2>${label}</h2>
        <div class="m3-list">${D.symptoms.map((s, i) => s.machine !== m ? "" : expander(`fix-${i}`, s.q, ul(s.a), String(i) === openIdx)).join("")}</div>`).join("")}
      ${footer}`;
  };
  pages.fix.after = (openIdx) => scrollToId(openIdx != null ? `fix-${openIdx}` : null);

  // ---------- Detergent ----------
  const DISP_ICON = { "Pre-wash": "timer", "Main wash": "soap", "Bleach": "sanitizer", "Fabric softener": "spa" };
  pages.detergent = () => `
    ${head("Detergent & the drawer")}
    ${callout("warn", "warning", "<b>HE detergent only</b>, and less than you think: under half of the bottle's max line for a normal load.")}
    <h2>What goes in each compartment</h2>
    <div class="m3-list">${D.dispenser.map((d) => staticRow(d.name, d.what, DISP_ICON[d.name] || "soap")).join("")}</div>
    <h2>Rules of thumb</h2>
    <div class="m3-card tonal">${ul(D.detergentRules)}</div>
    ${footer}`;

  // ---------- Sorting & loading ----------
  pages.loading = () => `
    ${head("Sorting & loading")}
    <h2>Sort by</h2>
    <div class="m3-list">${D.loading.sort.map(([a, b]) => staticRow(a, b)).join("")}</div>
    <h2>Loading the washer</h2>
    <div class="m3-card tonal">${ul(D.loading.washer)}</div>
    ${callout("warn", "warning", "<b>Waterproof items</b> (rain jackets, mattress protectors, mats) only on the <b>Bedding</b> cycle. Other cycles can make the washer shake violently.")}
    <h2>Loading the dryer</h2>
    <div class="m3-card tonal">${ul(D.loading.dryer)}</div>
    ${footer}`;

  // ---------- Step by step ----------
  pages.start = () => `
    ${head("Step by step")}
    <div class="m3-card tonal"><div class="card-head">${icon("local_laundry_service")}<h2 class="h-title">Washing a load</h2></div>${steps(D.quickStart.washer)}</div>
    <div class="m3-card tonal"><div class="card-head">${icon("mode_heat")}<h2 class="h-title">Drying a load</h2></div>${steps(D.quickStart.dryer)}</div>
    ${callout("tip", "tune", `Practice on the <a href="#/panel/washer">interactive panel</a>: it lights up the settings just like the real thing.`)}
    ${footer}`;

  // ---------- Care ----------
  const CARE_ICON = { tubclean: "local_laundry_service", seal: "mop", drawer: "soap", drain: "filter_alt", inlet: "water_drop", lint: "filter_list", vent: "air", scale: "waves", cold: "ac_unit" };
  pages.care = (openId) => `
    ${head("Care & cleaning")}
    <h2>How often</h2>
    <div class="m3-list">${D.careSchedule.map(([a, b]) => staticRow(b, null, null, a)).join("")}</div>
    <h2>How to</h2>
    <div class="m3-list">${D.care.map((c) => expander(`care-${c.id}`, c.title,
      steps(c.steps) + (c.note ? callout("tip", "lightbulb", esc(c.note)) : ""), c.id === openId, CARE_ICON[c.id])).join("")}</div>
    ${callout("warn", "warning", "Unplug before cleaning anything inside, and never spray water into the machine.")}
    ${footer}`;
  pages.care.after = (openId) => scrollToId(openId ? `care-${openId}` : null);

  // ---------- Good to know ----------
  pages.about = () => `
    ${head("Good to know")}
    <div class="m3-card tonal">${ul(D.goodToKnow)}</div>
    <h2>Hidden "hold 3 seconds" features</h2>
    ${holdsList()}
    <h2>Specs</h2>
    <div class="m3-list">${D.specs.map(([a, b]) => staticRow(b, null, null, a)).join("")}</div>
    <h2>Add to your home screen</h2>
    <div class="m3-card tonal t-body-m">On iPhone, open this page in <b>Safari</b>, tap <b>Share</b>, then <b>Add to Home Screen</b>. It opens like an app and works offline after the first visit.</div>
    ${footer}`;

  function holdsList() {
    return `<div class="m3-list">${D.hiddenHolds.map(([a, w, d]) =>
      staticRow(a, `Washer: ${w}${d !== "—" ? ` · Dryer: ${d}` : ""}`, "touch_app")).join("")}</div>`;
  }

  // ---------- Interactive panel ----------
  pages.panel = (which) => {
    which = which === "dryer" ? "dryer" : "washer";
    const P = D.panels[which];
    const dispIcons = which === "washer"
      ? ["wifi:Wi-Fi", "remote:Remote", "door:Door lock", "signal:Sound", "ai:AI DD"]
      : ["wifi:Wi-Fi", "remote:Remote", "lint:Lint", "signal:Sound", "ai:AI Dry", "wrinkle:Wrinkle"];
    return `
      ${head("Buttons & panel", `A practice copy of the ${which} controls. <b>Tap</b> a button to use it; <b>press and hold</b> to try its ✱ hidden feature. Nothing here talks to the real machine.`)}
      ${seg("panel", which)}
      <div class="sim" id="sim" data-which="${which}">
        <div class="sim-top">
          <button class="sim-power" data-k="power" aria-label="Power">${icon("power_settings_new")}${which.toUpperCase()}</button>
          <div class="sim-display" aria-live="polite">
            <div class="icons">${dispIcons.map((x) => { const [k, l] = x.split(":"); return `<span data-ind="${k}">${l}<span class="sr-only"> (off)</span></span>`; }).join("")}</div>
            <div class="readout off" id="readout" aria-hidden="true">88:88</div>
            <div class="caption" id="caption"></div>
          </div>
        </div>
        <div class="sim-cycles">${P.cycles.map((c) => `<button data-k="cycle" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div>
        <div class="sim-mods">${P.modifiers.map((m) => `
          <button class="sim-mod" data-k="${m.key}">
            <span class="end">${esc(m.top)}</span>
            <span class="dots">${"<i></i>".repeat(5)}</span>
            <span class="end">${esc(m.bottom)}</span>
            <span class="name">${esc(m.label)}</span>
            <span class="val"></span>
            ${m.hold ? `<span class="hold">${esc(m.hold)}</span>` : ""}
          </button>`).join("")}
        </div>
        <div class="sim-opts">${P.options.map((o) => `
          <button class="sim-opt" data-k="${o.key}">
            <span class="name">${esc(o.label)}</span>
            <span class="val"></span>
            ${o.hold ? `<span class="hold">${esc(o.hold)}</span>` : ""}
            <span class="led"></span>
          </button>`).join("")}
        </div>
        <button class="sim-start" data-k="start">${icon("play_pause")}Start / Pause</button>
      </div>

      <div class="m3-card tonal explain" id="explain" style="margin-top:12px">
        <div class="sim-msg hidden" id="simMsg"></div>
        <div class="what" id="what"><h2 class="h-title">Start with Power</h2><p class="t-body-m on-variant">Then tap any button to see what it does. What the machine does shows here.</p></div>
      </div>

      <h2>All the hidden "hold 3 seconds" features</h2>
      ${holdsList()}
      <h2>Display lights</h2>
      <div class="m3-list">${P.indicators.map(([a, b]) => staticRow(a, b)).join("")}</div>
      ${footer}`;
  };
  pages.panel.after = (which) => initSim(which === "dryer" ? "dryer" : "washer");

  function initSim(which) {
    const root = document.getElementById("sim");
    const P = D.panels[which];
    const what = document.getElementById("what");
    const readout = document.getElementById("readout");
    const caption = document.getElementById("caption");
    const isW = which === "washer";
    const cycles = isW ? D.washerCycles : D.dryerCycles;
    const byName = (n) => cycles.find((c) => c.name === n);
    const special = isW ? { Sanitary: true, "Tub Clean": true } : {};

    // Persistent settings survive power-off (as on the real machine for Control Lock).
    const st = { on: false, cycle: null, running: false, lock: false, signal: true, wifi: false, remote: false };
    const resetCycle = (name) => {
      st.cycle = name; st.running = false;
      const c = byName(name);
      if (isW) {
        Object.assign(st, { temp: c?.temp.def ?? null, spin: c?.spin.def ?? null, soil: c?.soil.def ?? null, steam: false, prewash: false, rinse: false, delay: 0 });
      } else {
        Object.assign(st, { dry: c?.dry.def ?? null, time: null, wrinkle: false, saver: !!c?.energySaver });
      }
    };

    // The snackbar announces the message; this copy stays on the page so it can be read at any pace.
    const simMsg = document.getElementById("simMsg");
    const say = (msg, warn) => {
      simMsg.classList.remove("hidden"); simMsg.classList.toggle("warn", !!warn);
      simMsg.innerHTML = `${icon(warn ? "warning" : "info")}<div><div class="lbl">${warn ? "The machine says no" : "What happened"}</div><p class="t-body-m">${esc(msg)}</p></div>`;
      snackbar(msg, warn);
    };
    const explain = (key) => {
      let title, press, hold, holdKey = null;
      if (key === "power") { title = "Power"; press = "Turns the machine on or off. Turning it off mid-cycle cancels the cycle."; }
      else if (key === "start") { title = "Start / Pause"; press = "Press and HOLD to start. Press again to pause without losing settings. If you don't start within a while, the machine switches itself off and forgets your settings."; }
      else if (key === "cycle") { title = "Cycle buttons"; press = "Pick a cycle. Its usual settings light up, and you can change them before starting."; }
      else {
        const m = [...P.modifiers, ...P.options].find((x) => x.key === key);
        title = m.label; press = m.press; hold = m.holdDesc; holdKey = m.hold ? key : null;
      }
      what.innerHTML = `<h2 class="h-title">${esc(title)}</h2>
        <div class="lbl">Tap</div><p class="t-body-m">${esc(press)}</p>
        ${hold ? `<div class="lbl">Hold 3 seconds</div><p class="t-body-m">${esc(hold)}</p><button class="m3-btn tonal state" data-tryhold="${holdKey}">${icon("touch_app")}Try the hold</button>` : ""}`;
    };
    what.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-tryhold]"); if (b) act(b.dataset.tryhold, null, true);
    });

    const stepIn = (list, cur) => list[(list.indexOf(cur) + 1) % list.length];

    function act(key, val, hold) {
      if (key !== "cycle") explain(key);
      if (key === "power") {
        if (hold) return;
        st.on = !st.on;
        if (st.on) { resetCycle(P.cycles[0]); st.remote = false; say(`On. ${P.cycles[0]} is selected with its default settings.`); }
        else { st.cycle = null; st.running = false; say("Off. Settings cleared" + (st.lock ? ", but Control Lock stays on." : ".")); }
        return render();
      }
      if (!st.on) { say("The machine is off. Press Power first.", true); return render(); }

      const lockKey = isW ? "soil" : "time";
      if (st.lock && !(hold && key === lockKey)) {
        say(`Locked: the real display shows CL and beeps. Hold ${isW ? "Soil" : "Time Dry"} for 3 seconds to unlock.`, true);
        return render();
      }
      if (st.running && key !== "start" && !hold) {
        say("It's running. Press Start/Pause to pause before changing settings.", true);
        return render();
      }

      if (hold && st.running && (key === "steam" || key === "delay")) {
        say("Pause first: you can't switch cycles while it's running.", true);
        return render();
      }
      if (hold) return doHold(key);

      const c = byName(st.cycle);
      if (key === "cycle") {
        explain("cycle");
        resetCycle(val);
        const cc = byName(val);
        say(`${val}: ${cc.what}`);
        return render();
      }
      if (key === "start") {
        if (st.remote && !st.running) { say("Remote Start is on, so a cycle can only be started from the LG ThinQ app. Hold " + (isW ? "Spin" : "Dry Level") + " 3 sec to turn it off.", true); return render(); }
        st.running = !st.running;
        say(st.running
          ? (isW ? (st.delay ? `Delay countdown started: the wash begins in ${st.delay} h.` : "Started. The door locks and the washer tumbles briefly to weigh the load. (Real machine: press and HOLD.)")
                 : "Started. Opening the door also pauses it. (Real machine: press and HOLD.)")
          : "Paused. Settings are kept. Press again to resume.");
        return render();
      }
      if (special[st.cycle]) {
        say(`The manual doesn't list adjustable settings for ${st.cycle}. Just press Start/Pause.`, true);
        return render();
      }

      if (isW) {
        if (key === "temp" || key === "spin" || key === "soil") {
          const scale = { temp: D.scales.washTemp, spin: D.scales.spin, soil: D.scales.soil }[key];
          const allowed = allowedList(c[key].allowed, scale);
          if (allowed.length <= 1) { say(`Double beep: ${st.cycle} doesn't allow changing ${key === "temp" ? "temperature" : key}.`, true); return render(); }
          st[key] = stepIn(allowed, st[key]);
          say(`${P.modifiers.find((m) => m.key === key).label} → ${st[key]}`);
        } else if (key === "steam" || key === "prewash") {
          if (!c[key]) { say(`Double beep: ${key === "steam" ? "Steam" : "Pre-wash"} isn't available on ${st.cycle}.`, true); return render(); }
          st[key] = !st[key];
          say(`${key === "steam" ? "Steam" : "Pre-wash"} ${st[key] ? "on" : "off"}.` + (key === "prewash" && st.prewash ? " Put half a detergent dose in the pre-wash compartment." : ""));
        } else if (key === "rinse") {
          st.rinse = !st.rinse; say(`Extra Rinse ${st.rinse ? "on" : "off"}.`);
        } else if (key === "delay") {
          st.delay = st.delay >= 19 ? 0 : st.delay + 1;
          say(st.delay ? `Delay ${st.delay} h. Each press adds an hour (max 19). Then press Start/Pause.` : "Delay off.");
        }
      } else {
        if (key === "temp") { say(`${st.cycle} always dries at ${c.temp} heat on this model.`, true); }
        else if (key === "dry") {
          const allowed = allowedList(c.dry.allowed, D.scales.dryLevel);
          if (st.time) { st.time = null; st.dry = c.dry.def; say(`Back to sensor drying, dry level ${st.dry}.`); }
          else { st.dry = stepIn(allowed, st.dry); say(`Dry Level → ${st.dry}`); }
        } else if (key === "time") {
          const t = D.scales.timeDry;
          st.time = st.time == null ? t[0] : (t.indexOf(st.time) === -1 || st.time >= 60 ? null : t[t.indexOf(st.time) + 1]);
          say(st.time ? `Time Dry ${st.time} min. Keep tapping for 30, 40, 50, 60.` : "Time Dry off; back to sensor drying.");
        } else if (key === "more" || key === "less") {
          if (!st.time) { say(`${key === "more" ? "More" : "Less"} Time only works with Time Dry. Tap Time Dry first.`, true); return render(); }
          st.time = Math.max(5, st.time + (key === "more" ? 5 : -5));
          say(`Time Dry ${st.time} min.`);
        } else if (key === "wrinkle") {
          if (!c.wrinkle) { say(`Double beep: Wrinkle Care isn't available on ${st.cycle}.`, true); return render(); }
          st.wrinkle = !st.wrinkle; say(`Wrinkle Care ${st.wrinkle ? "on: it'll tumble now and then after the cycle until you open the door." : "off."}`);
        } else if (key === "saver") {
          if (!c.energySaver) { say(`Double beep: Energy Saver is only for the Normal cycle.`, true); return render(); }
          st.saver = !st.saver; say(`Energy Saver ${st.saver ? "on (slower, starts with unheated air)." : "off (faster)."}`);
        }
      }
      render();
    }

    function doHold(key) {
      const m = [...P.modifiers, ...P.options].find((x) => x.key === key);
      if (!m || !m.hold) { say("Nothing special happens when you hold this one.", true); return render(); }
      const h = m.hold;
      if (h === "Wi-Fi") { st.wifi = true; say("Wi-Fi pairing started. On the real machine, finish setup in the LG ThinQ app (2.4 GHz Wi-Fi only)."); }
      else if (h === "Remote") { st.remote = !st.remote; say(st.remote ? "Remote Start on. Start the cycle from the app; the door must stay closed." : "Remote Start off."); }
      else if (h === "Control Lock") { st.lock = !st.lock; say(st.lock ? "Control Lock on. Every button except Power is locked; the door is not." : "Control Lock off (chime)."); }
      else if (h === "Signal") { st.signal = !st.signal; say(`Beeps and end-of-cycle melody ${st.signal ? "on" : "off"}.`); }
      else if (h === "Sanitary" || h === "Tub Clean") {
        resetCycle(h);
        say(h === "Sanitary" ? "Sanitary selected: a high-temperature wash. Check care labels." : "Tub Clean selected. Empty drum, cleaner in the drawer or drum, then Start/Pause.");
      }
      render();
    }

    function render() {
      root.querySelector(".sim-power").classList.toggle("lit", st.on);
      root.querySelector(".sim-start").classList.toggle("lit", st.on && st.running);
      root.querySelectorAll(".sim-cycles button").forEach((b) => b.classList.toggle("sel", st.on && b.dataset.v === st.cycle));
      const c = byName(st.cycle);
      const sp = special[st.cycle];

      // modifiers: dots top = highest
      P.modifiers.forEach((m) => {
        const el = root.querySelector(`.sim-mod[data-k="${m.key}"]`);
        let scale, allowed = [], cur = null;
        if (isW) {
          scale = { temp: D.scales.washTemp, spin: D.scales.spin, soil: D.scales.soil }[m.key];
          if (st.on && c && !sp) { allowed = allowedList(c[m.key].allowed, scale); cur = st[m.key]; }
        } else if (m.key === "temp") {
          scale = D.scales.dryTemp; if (st.on && c) { allowed = [c.temp]; cur = c.temp; }
        } else if (m.key === "dry") {
          scale = D.scales.dryLevel; if (st.on && c && !st.time) { allowed = allowedList(c.dry.allowed, scale); cur = st.dry; }
        } else {
          scale = D.scales.timeDry; if (st.on) { allowed = scale.slice(); cur = st.time; }
        }
        const dots = el.querySelectorAll(".dots i");
        scale.slice().reverse().forEach((v, i) => {
          dots[i].className = (allowed.includes(v) ? "allowed " : "") + (v === cur ? "cur" : "");
        });
        el.querySelector(".val").textContent = st.on && cur != null ? (m.key === "time" ? `${cur} min` : cur) : "";
      });

      // options
      P.options.forEach((o) => {
        const el = root.querySelector(`.sim-opt[data-k="${o.key}"]`);
        let lit = false, val = "";
        if (st.on) {
          if (o.key === "delay") { lit = st.delay > 0; val = st.delay ? `${st.delay} h` : ""; }
          else if (o.key === "more" || o.key === "less") { lit = false; }
          else lit = !!st[o.key];
        }
        el.classList.toggle("lit", lit);
        el.querySelector(".val").textContent = val;
      });

      // display
      const ind = (k, on) => {
        const s = root.querySelector(`[data-ind="${k}"]`); if (!s) return;
        s.classList.toggle("on", !!on);
        s.querySelector(".sr-only").textContent = on ? " (lit)" : " (off)";
      };
      ind("wifi", st.on && st.wifi);
      ind("remote", st.on && st.remote);
      ind("signal", st.on && st.signal);
      ind("door", st.on && st.running);
      ind("lint", st.on && !st.running);
      ind("wrinkle", st.on && st.wrinkle);
      ind("ai", st.on && c && (isW ? (c.id === "normal" && st.temp === "Warm") : (c.id === "normal" && st.dry === "Normal" && !st.saver && !st.time)));
      readout.classList.toggle("off", !st.on);
      readout.setAttribute("aria-hidden", st.on ? "false" : "true");
      if (!st.on) { readout.textContent = "88:88"; caption.textContent = ""; return; }
      if (st.lock) { readout.textContent = "CL"; }
      else if (isW && st.delay && !st.running) { readout.textContent = `${st.delay}:00`; }
      else if (!isW && st.time) { readout.textContent = `${Math.floor(st.time / 60)}:${String(st.time % 60).padStart(2, "0")}`; }
      else { readout.textContent = st.running ? "▶ run" : "--:--"; }
      caption.textContent = [st.cycle, isW && st.delay ? "delay start" : "", st.running ? "running" : ""].filter(Boolean).join(" · ");
    }

    // Tap vs. press-and-hold. Holding for ~0.7 s triggers the hidden feature.
    let timer = null, held = false, downEl = null;
    const clear = () => { clearTimeout(timer); timer = null; if (downEl) downEl.classList.remove("holding", "pressed"); };
    root.addEventListener("contextmenu", (e) => e.preventDefault());
    root.addEventListener("pointerdown", (e) => {
      const b = e.target.closest("button[data-k]"); if (!b) return;
      held = false; downEl = b; b.classList.add("pressed", "holding");
      timer = setTimeout(() => { held = true; b.classList.remove("holding"); act(b.dataset.k, b.dataset.v, true); }, 700);
    });
    root.addEventListener("pointerup", (e) => {
      const b = e.target.closest("button[data-k]");
      const wasHeld = held; clear();
      if (b && b === downEl && !wasHeld) act(b.dataset.k, b.dataset.v, false);
      downEl = null;
    });
    root.addEventListener("pointercancel", () => { clear(); downEl = null; });
    root.addEventListener("pointerleave", () => { clear(); downEl = null; });
    root.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const b = e.target.closest("button[data-k]"); if (!b) return;
      e.preventDefault(); act(b.dataset.k, b.dataset.v, e.shiftKey);
    });
    // Mouse/keyboard "click" is handled above; stop the default click from doing anything else.
    root.addEventListener("click", (e) => e.preventDefault());

    render();
  }

  // ---------- router ----------
  function notFound() { return `<h1>Not found</h1><p><a href="#/">Go home</a></p>`; }
  function scrollToId(id) {
    if (!id) return;
    const el = document.getElementById(id);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: "center" }));
  }
  const tabFor = { home: "home", pick: "pick", panel: "panel", codes: "codes", fix: "fix" };

  function route() {
    const parts = (location.hash.replace(/^#\/?/, "") || "home").split("/");
    const name = parts[0] || "home";
    const arg = parts[1];
    const page = pages[name];
    view.innerHTML = page ? page(arg) : notFound();
    window.scrollTo(0, 0);
    if (page && page.after) page.after(arg);
    const activeTab = tabFor[name] || "";
    document.querySelectorAll(".tabbar a").forEach((a) => {
      const on = a.dataset.tab === activeTab;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      a.querySelector(".pill").innerHTML = icon(on ? a.dataset.icon + "-fill" : a.dataset.icon);
    });
    document.body.classList.toggle("is-home", name === "home");
    // Back arrow goes to the parent screen: a load's detail → the load list, everything else → home.
    backBtn.href = name === "pick" && arg ? "#/pick" : "#/";
    const h1 = view.querySelector("h1");
    document.title = (h1 && name !== "home" ? h1.textContent.trim() + " · " : "") + "Laundry Guide";
    topTitle.textContent = h1 ? h1.textContent.trim() : "Laundry Guide";
    const sb = document.getElementById("snackbar"); if (sb) sb.classList.remove("show");
    onScroll();
  }
  const backBtn = document.getElementById("backBtn");
  backBtn.innerHTML = icon("arrow_back");
  const topbar = document.querySelector(".topbar");
  const topTitle = topbar.querySelector(".title");
  // M3 top app bar: tint on scroll, and show the page title once the big heading has scrolled under the bar.
  function onScroll() {
    topbar.classList.toggle("scrolled", window.scrollY > 4);
    const h1 = view.querySelector("h1");
    topbar.classList.toggle("show-title", !!h1 && h1.getBoundingClientRect().bottom < topbar.offsetHeight);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("hashchange", route);
  route();

  // ---------- offline support ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
