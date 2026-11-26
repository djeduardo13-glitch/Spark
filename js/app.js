/* =========================================================================
   SPARK DOC HUB — APP LOGIC
   Non serve modificare questo file per aggiungere contenuti: usa js/data.js
   ========================================================================= */

const state = {
  lang: "it",
  fw: FW_VERSIONS[0].id,
  view: "home",
  detail: null // pagina di dettaglio aperta: { type: "procedure"|"sn"|"component"|"sequence", id }
};

/* ---------------------------------------------------------------------
   CRONOLOGIA DI NAVIGAZIONE (tasto "indietro")
   Ogni cambio di pagina interna (sezione, scheda del Tecnico, dettaglio)
   viene registrato nella cronologia del browser: il tasto indietro del
   telefono/browser torna alla pagina precedente invece di uscire dall'app.
   ------------------------------------------------------------------- */
const nav = { applying: false, timer: null, backIntent: false };

function currentRoute() {
  return {
    view: state.view,
    simMode: state.view === "simulator" ? (state.simMode || "panel") : null,
    detail: state.detail ? { type: state.detail.type, id: state.detail.id } : null
  };
}

function sameRoute(a, b) {
  return !!a && !!b && JSON.stringify(a) === JSON.stringify(b);
}

function currentScroll() {
  const c = document.querySelector(".content");
  return Math.max(window.scrollY || 0, c ? c.scrollTop : 0);
}

// Raggruppa i cambi fatti nello stesso clic in un'unica voce di cronologia
function scheduleHistorySync() {
  if (nav.applying) return;
  clearTimeout(nav.timer);
  nav.timer = setTimeout(syncHistory, 0);
}

function syncHistory() {
  const route = currentRoute();
  const cur = history.state;
  if (!cur || !cur.route) {
    history.replaceState({ route, prev: null }, "");
    return;
  }
  const backIntent = nav.backIntent;
  nav.backIntent = false;
  if (sameRoute(cur.route, route)) return;
  // Pulsante "Torna a..." verso la pagina precedente: equivale al tasto indietro
  if (backIntent && sameRoute(cur.prev, route)) {
    history.back();
    return;
  }
  history.replaceState(Object.assign({}, cur, { scroll: currentScroll() }), "");
  history.pushState({ route, prev: cur.route, scroll: 0 }, "");
}

function applyRoute(route) {
  nav.applying = true;
  try {
    goToView(route.view);
    if (route.view === "simulator" && route.simMode && route.simMode !== state.simMode) switchSimMode(route.simMode);
    closeProcedureDetail();
    closeSnFolder();
    closeComponentDetail();
    closeSequenceDetail();
    closeFwTable();
    closeDiagnostic();
    if (typeof closeIssueViews === "function") closeIssueViews();
    const d = route.detail;
    if (d) {
      if (d.type === "procedure") openProcedureDetail(d.id);
      else if (d.type === "issue") openIssueDetail(d.id);
      else if (d.type === "issueform") openIssueForm(d.id);
      else if (d.type === "sn") openSnFolder(d.id);
      else if (d.type === "component") openComponentDetail(d.id);
      else if (d.type === "fwtable") openFwTable();
      else if (d.type === "diaglist") openDiagList(d.id);
      else if (d.type === "diagstep") openDiagStep(d.id);
      else if (d.type === "diagerror") openDiagError(d.id);
      // Logica di funzionamento unita alla Diagnostica: vecchie voci di cronologia
      else if (d.type === "sequence") openDiagStep(d.id);
    }
  } finally {
    nav.applying = false;
  }
}

// Da usare per i pulsanti "Torna a..." dentro l'app
function navBack(closeFn) {
  nav.backIntent = true;
  closeFn();
}

window.addEventListener("popstate", (e) => {
  if (!e.state || !e.state.route) return;
  applyRoute(e.state.route);
  const y = e.state.scroll || 0;
  requestAnimationFrame(() => {
    window.scrollTo(0, y);
    document.querySelector(".content").scrollTo?.(0, y);
  });
});

/* ---------------------------------------------------------------------
   I18N
   ------------------------------------------------------------------- */
function applyI18n() {
  const dict = I18N[state.lang] || I18N.it;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.setAttribute("placeholder", dict[key]);
  });
}

document.getElementById("langSwitch").addEventListener("click", (e) => {
  const btn = e.target.closest(".lang-pill");
  if (!btn || btn.disabled) return;
  document.querySelectorAll(".lang-pill").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  state.lang = btn.dataset.lang;
  applyI18n();
});

/* ---------------------------------------------------------------------
   NAVIGAZIONE TRA VIEW
   ------------------------------------------------------------------- */
function goToView(viewId) {
  state.view = viewId;
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.getElementById("view-" + viewId).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.view === viewId));
  closeDrawer();
  if (viewId === "checklist" && typeof closeProcedureDetail === "function") closeProcedureDetail();
  if (viewId === "checklist" && typeof closeSnFolder === "function") closeSnFolder();
  if (viewId === "documents" && typeof closeFwTable === "function") closeFwTable();
  if (viewId === "issues" && typeof closeIssueViews === "function") closeIssueViews();
  if (viewId !== "simulator" && typeof closeComponentDetail === "function") closeComponentDetail();
  if (viewId !== "simulator" && typeof closeSequenceDetail === "function") closeSequenceDetail();
  if (viewId !== "simulator" && typeof closeDiagnostic === "function") closeDiagnostic();
  document.querySelector(".content").scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  scheduleHistorySync();
}

document.getElementById("sidebarNav").addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-item");
  if (!btn) return;
  goToView(btn.dataset.view);
});

document.querySelectorAll("[data-goto]").forEach(el => {
  el.addEventListener("click", () => goToView(el.dataset.goto));
});

/* ---------------------------------------------------------------------
   DRAWER MOBILE
   ------------------------------------------------------------------- */
const appShell = document.getElementById("appShell");
const drawerBackdrop = document.getElementById("drawerBackdrop");

function openDrawer() {
  appShell.classList.add("drawer-open");
  drawerBackdrop.classList.add("open");
}
function closeDrawer() {
  appShell.classList.remove("drawer-open");
  drawerBackdrop.classList.remove("open");
}

document.getElementById("menuToggle").addEventListener("click", openDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

/* ---------------------------------------------------------------------
   FW SWITCH
   ------------------------------------------------------------------- */
function renderFwSwitch() {
  const el = document.getElementById("fwSwitch");
  el.innerHTML = "";
  FW_VERSIONS.forEach(fw => {
    const btn = document.createElement("button");
    btn.className = "fw-pill" + (fw.id === state.fw ? " active" : "");
    btn.textContent = fw.label;
    btn.addEventListener("click", () => {
      state.fw = fw.id;
      renderFwSwitch();
      updateSimulatorAvailability();
      renderMaintenance();
      renderDocuments();
      renderDevice();
      refreshErrorViewsForFw();
    });
    el.appendChild(btn);
  });
}

/* Dopo il cambio FW ridisegna ciò che mostra errori (lista Errori, ricerca
   e scheda errore della Diagnostica, scheda componente, passaggio) senza
   aggiungere voci alla cronologia. */
function refreshErrorViewsForFw() {
  nav.applying = true;
  try {
    if (state.simMode === "errors") renderErrors();
    const diagSearch = document.getElementById("diagErrorSearch");
    if (diagSearch && diagSearch.value) renderDiagErrorResults();
    const d = state.detail;
    if (d && d.type === "diagerror") {
      if (findError(d.id)) openDiagError(d.id); else closeDiagError();
    } else if (d && d.type === "component") openComponentDetail(d.id);
    else if (d && d.type === "diagstep") openDiagStep(d.id);
  } finally {
    nav.applying = false;
  }
  if (history.state && history.state.route) {
    history.replaceState(Object.assign({}, history.state, { route: currentRoute() }), "");
  }
}

function matchesFw(entryFw) {
  return entryFw === null || entryFw === undefined || entryFw === state.fw;
}

/* ---------------------------------------------------------------------
   LIVELLI DI ACCESSO (mostrati in cima al Simulatore)
   ------------------------------------------------------------------- */
function renderAccessLevels() {
  const el = document.getElementById("accessLevels");
  if (!el || typeof ACCESS_LEVELS === "undefined" || ACCESS_LEVELS.length === 0) return;
  const dict = I18N[state.lang] || I18N.it;
  const rows = ACCESS_LEVELS.map(l => `
    <tr>
      <td class="al-level">${l.level}</td>
      <td class="al-pass">${l.password}</td>
      <td>${l.permessi}</td>
    </tr>
  `).join("");
  el.innerHTML = `
    <h4>${dict.access_title || "Livelli di accesso"}</h4>
    <table class="access-table"><tbody>${rows}</tbody></table>
  `;
}

/* ---------------------------------------------------------------------
   PROCEDURE GUIDATE (Manutenzione)
   ------------------------------------------------------------------- */
function renderProcedures() {
  const container = document.getElementById("proceduresContainer");
  if (!container) return;

  if (typeof PROCEDURES === "undefined" || PROCEDURES.length === 0) {
    container.innerHTML = "";
    return;
  }

  const dict = I18N[state.lang] || I18N.it;
  const CATEGORY_ORDER = [
    { key: "calibrazioni", label: dict.proc_cat_calibrazioni },
    { key: "regolazioni", label: dict.proc_cat_regolazioni },
    { key: "sostituzioni", label: dict.proc_cat_sostituzioni },
    { key: "diagnostica", label: dict.proc_cat_diagnostica }
  ];

  function tileHtml(proc) {
    return `
      <button class="procedure-tile" data-proc-id="${proc.id}">
        <span class="procedure-tile-text">
          <span class="procedure-title">${proc.title}</span>
        </span>
        <svg class="procedure-tile-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
      </button>
    `;
  }

  let html = "";
  CATEGORY_ORDER.forEach(cat => {
    const items = PROCEDURES.filter(p => p.category === cat.key);
    if (items.length === 0) return;
    html += `<h4 class="category-heading">${cat.label}</h4>`;
    html += items.map(tileHtml).join("");
  });

  const uncategorized = PROCEDURES.filter(p => !CATEGORY_ORDER.some(c => c.key === p.category));
  if (uncategorized.length > 0) {
    html += uncategorized.map(tileHtml).join("");
  }

  container.innerHTML = html;
  container.querySelectorAll("[data-proc-id]").forEach(tile => {
    tile.addEventListener("click", () => openProcedureDetail(tile.dataset.procId));
  });
}

/* Valori inseriti nelle procedure guidate (es. taratura peso): restano
   su questo dispositivo finché non si premono "Azzera i valori inseriti". */
function loadProcValues(procId) {
  try { return JSON.parse(localStorage.getItem("sparkProcValues:" + procId) || "{}") || {}; }
  catch (e) { return {}; }
}
function saveProcValues(procId, values) {
  try { localStorage.setItem("sparkProcValues:" + procId, JSON.stringify(values)); } catch (e) {}
}
function parseProcNumber(raw) {
  const t = String(raw || "").trim().replace(/\s/g, "").replace(",", ".");
  if (t === "") return null;
  return /^[-+]?\d*\.?\d+$/.test(t) ? parseFloat(t) : NaN;
}

/* Calcolo GAIN/OFFSET (formule di "00. Gain_e_Offset_Calculator.html"),
   mostrato con 2 decimali come la risoluzione dei parametri. */
function updateProcCalc(proc) {
  if (proc.calc !== "gainOffset") return;
  const box = document.getElementById("procedureDetailSteps");
  const v = loadProcValues(proc.id);
  const n = {};
  ["kg1", "pg1", "pt1", "kg2", "pg2", "pt2"].forEach(k => { n[k] = parseProcNumber(v[k]); });

  const warn = box.querySelector('[data-proc-check="kg2Double"]');
  if (warn) {
    warn.textContent = (n.kg1 > 0 && typeof n.kg2 === "number" && !isNaN(n.kg2) && n.kg2 < 2 * n.kg1)
      ? `KG2 deve essere almeno il doppio di KG1 (almeno ${(2 * n.kg1).toString().replace(".", ",")} kg).` : "";
  }
  const offEl = box.querySelector('[data-proc-result="offset"]');
  const gainEl = box.querySelector('[data-proc-result="gain"]');
  const errEl = box.querySelector("[data-proc-error]");
  if (!offEl) return;
  const show = (off, gain, err) => {
    offEl.textContent = off; gainEl.textContent = gain; errEl.textContent = err || "";
    offEl.classList.toggle("empty", off === "–"); gainEl.classList.toggle("empty", gain === "–");
  };
  const keys = Object.keys(n);
  const missing = keys.filter(k => n[k] === null);
  if (missing.length) { show("–", "–", ""); return; }
  if (keys.some(k => isNaN(n[k]))) { show("–", "–", "Controlla i valori inseriti: uno o più campi non sono numeri."); return; }
  if (n.kg1 === n.kg2) { show("–", "–", "KG1 e KG2 devono essere diversi."); return; }
  const den = n.kg2 - n.kg1;
  const s1 = n.pg1 + n.pt1, s2 = n.pg2 + n.pt2;
  const fmt = x => { const r = x.toFixed(2); return r === "-0.00" ? "0.00" : r; };
  show(fmt((n.kg2 * s1 - n.kg1 * s2) / den), fmt((s2 - s1) / den), "");
}

function openProcedureDetail(procId) {
  const proc = PROCEDURES.find(p => p.id === procId);
  if (!proc) return;

  document.getElementById("procedureDetailTitle").textContent = proc.title;
  document.getElementById("procedureDetailIntro").textContent = proc.intro;

  const values = loadProcValues(proc.id);
  const fieldHtml = f => `
    <label class="proc-field">
      <span class="proc-field-label">${escapeHtml(f.label)}</span>
      <span class="proc-field-input">
        <input type="text" inputmode="decimal" autocomplete="off" data-proc-field="${escapeHtml(f.key)}" value="${escapeHtml(values[f.key] || "")}">
        ${f.unit ? `<span class="proc-field-unit">${escapeHtml(f.unit)}</span>` : ""}
      </span>
    </label>`;
  const stepsHtml = proc.steps.map((s, i) => `
    <div class="procedure-step">
      <div class="step-num">${i + 1}</div>
      <div class="step-body">
        <h4>${s.title}</h4>
        <p>${s.detail}</p>
        ${s.img ? `<img class="procedure-step-img" src="${s.img}" alt="${s.title}">` : ""}
        ${s.fields ? `<div class="proc-fields">${s.fields.map(fieldHtml).join("")}</div>` : ""}
        ${s.check ? `<div class="proc-msg warn" data-proc-check="${escapeHtml(s.check)}"></div>` : ""}
        ${s.result ? `
          <div class="proc-result">
            <div class="proc-result-item"><span class="proc-result-label">WEIGHT OFFSET</span><span class="proc-result-value" data-proc-result="offset">–</span></div>
            <div class="proc-result-item"><span class="proc-result-label">WEIGHT GAIN</span><span class="proc-result-value" data-proc-result="gain">–</span></div>
          </div>
          <div class="proc-msg err" data-proc-error></div>
          <button type="button" class="proc-reset-btn" id="procResetBtn">Azzera i valori inseriti</button>` : ""}
      </div>
    </div>
  `).join("");
  const hasFields = proc.steps.some(s => s.fields);
  const stepsBox = document.getElementById("procedureDetailSteps");
  stepsBox.innerHTML = stepsHtml;
  if (hasFields) {
    stepsBox.querySelectorAll("[data-proc-field]").forEach(inp => {
      inp.addEventListener("input", () => {
        const v = loadProcValues(proc.id);
        v[inp.dataset.procField] = inp.value;
        saveProcValues(proc.id, v);
        updateProcCalc(proc);
      });
    });
    const resetBtn = document.getElementById("procResetBtn");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      saveProcValues(proc.id, {});
      stepsBox.querySelectorAll("[data-proc-field]").forEach(inp => { inp.value = ""; });
      updateProcCalc(proc);
    });
    updateProcCalc(proc);
  }

  document.getElementById("maintenanceListView").style.display = "none";
  document.getElementById("procedureDetailView").style.display = "block";
  document.querySelector(".content").scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  state.detail = { type: "procedure", id: procId };
  scheduleHistorySync();
}

function closeProcedureDetail() {
  document.getElementById("procedureDetailView").style.display = "none";
  document.getElementById("maintenanceListView").style.display = "block";
  if (state.detail && state.detail.type === "procedure") state.detail = null;
  scheduleHistorySync();
}

document.getElementById("procedureBackBtn").addEventListener("click", () => navBack(closeProcedureDetail));
// Manutenzione → "Taratura peso": apre la procedura guidata
document.getElementById("weightCalBtn").addEventListener("click", () => openProcedureDetail("taratura-peso"));

/* ---------------------------------------------------------------------
   MANUTENZIONE — cronologia per SN
   Unisce due sorgenti:
   - MAINTENANCE_RECORDS in data.js (PDF pubblicati sul sito, statici)
   - i PDF salvati dal form su questo dispositivo (IndexedDB, js/storage.js)
   ------------------------------------------------------------------- */
function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
}

function formatDateIt(value) {
  const d = new Date(value);
  if (isNaN(d)) return String(value || "");
  const hasTime = String(value).includes("T");
  return d.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" }) +
    (hasTime ? " · " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }) : "");
}

// Tiene i file locali già letti, per aprirli/scaricarli senza rileggere il DB.
const localMaintFiles = new Map();

const DOC_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5"/></svg>';
const TRASH_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14"/></svg>';

const FOLDER_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>';
const CHEVRON_SVG = '<svg class="procedure-tile-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';

let maintRenderSeq = 0;
let maintFolders = {}; // { SN: [voci ordinate dalla più recente] }

async function loadMaintenanceFolders() {
  let localFolders = {};
  if (typeof sparkGetAllFolders === "function") {
    try { localFolders = await sparkGetAllFolders(); }
    catch (err) { console.warn("Impossibile leggere l'archivio locale:", err); }
  }
  const folders = {};
  Object.keys(MAINTENANCE_RECORDS).forEach(sn => {
    folders[sn] = (folders[sn] || []).concat(MAINTENANCE_RECORDS[sn].map(rec => ({
      source: "static", title: rec.title, date: rec.date, url: rec.url
    })));
  });
  localMaintFiles.clear();
  Object.keys(localFolders).forEach(sn => {
    folders[sn] = (folders[sn] || []).concat(localFolders[sn].map(f => {
      localMaintFiles.set(f.id, f);
      return { source: "local", id: f.id, title: f.filename, date: f.addedAt, size: f.blob && f.blob.size };
    }));
  });
  // Ogni SPARK-UC del parco ha la sua cartella, anche senza report
  if (typeof SPARK_FLEET !== "undefined") {
    SPARK_FLEET.forEach(u => {
      const key = sparkSnKey(u.sn);
      if (key && !folders[key]) folders[key] = [];
    });
  }
  Object.keys(folders).forEach(sn => folders[sn].sort((a, b) => (a.date < b.date ? 1 : -1)));
  return folders;
}

function maintRowHtml(item) {
  const dict = I18N[state.lang] || I18N.it;
  if (item.source === "static") {
    return `
      <a class="doc-row" href="${escapeHtml(item.url)}" target="_blank" rel="noopener" style="text-decoration:none;">
        <span class="doc-icon">${DOC_ICON_SVG}</span>
        <span class="doc-meta">
          <span class="doc-title">${escapeHtml(item.title)}</span><br>
          <span class="doc-type">${escapeHtml(formatDateIt(item.date))}</span>
        </span>
        <span class="doc-action">${escapeHtml(dict.maint_open || "Apri")}</span>
      </a>`;
  }
  const meta = [formatDateIt(item.date), formatFileSize(item.size), dict.maint_local_badge || "su questo dispositivo"]
    .filter(Boolean).join(" · ");
  return `
    <div class="doc-row">
      <span class="doc-icon">${DOC_ICON_SVG}</span>
      <span class="doc-meta">
        <span class="doc-title">${escapeHtml(item.title)}</span><br>
        <span class="doc-type">${escapeHtml(meta)}</span>
      </span>
      <span class="doc-row-actions">
        <button type="button" class="doc-action" data-maint-open="${item.id}">${escapeHtml(dict.maint_open || "Apri")}</button>
        <button type="button" class="doc-action doc-action-secondary" data-maint-download="${item.id}">${escapeHtml(dict.maint_download || "Scarica")}</button>
        <button type="button" class="doc-icon-btn" data-maint-delete="${item.id}" title="${escapeHtml(dict.maint_delete || "Elimina")}" aria-label="${escapeHtml(dict.maint_delete || "Elimina")}">${TRASH_ICON_SVG}</button>
      </span>
    </div>`;
}

/* Elenco cartelle S/N (una per seriale, dalla più recente) */
async function renderMaintenance() {
  const container = document.getElementById("checklistContainer");
  if (!container) return;
  const dict = I18N[state.lang] || I18N.it;
  const seq = ++maintRenderSeq;

  const folders = await loadMaintenanceFolders();
  if (seq !== maintRenderSeq) return; // è partito un render più recente
  maintFolders = folders;

  // Prima le cartelle con report (dal più recente), poi le altre per cliente
  const lastDate = sn => (folders[sn][0] ? folders[sn][0].date : "");
  const unitOf = sn => (typeof sparkFindUnit === "function" ? sparkFindUnit(sn) : null);
  const sns = Object.keys(folders).sort((a, b) => {
    const da = lastDate(a), db = lastDate(b);
    if (da !== db) return da < db ? 1 : -1;
    const ca = (unitOf(a) || {}).cliente || "~", cb = (unitOf(b) || {}).cliente || "~";
    return ca.localeCompare(cb) || a.localeCompare(b);
  });
  if (sns.length === 0) {
    container.innerHTML = `<div class="empty-state">${escapeHtml(dict.maint_empty || dict.empty_state)}</div>`;
  } else {
    container.innerHTML = sns.map(sn => {
      const unit = unitOf(sn);
      const n = folders[sn].length;
      const sub = [unit && (unit.cliente + (unit.paese ? " (" + unit.paese + ")" : "")), n ? n + " report" : (dict.maint_no_reports || "nessun report")]
        .filter(Boolean).join(" · ");
      return `
      <button class="procedure-tile sn-folder-tile" data-sn-folder="${escapeHtml(sn)}">
        <span class="sn-folder-icon">${FOLDER_ICON_SVG}</span>
        <span class="procedure-tile-text">
          <span class="procedure-title">${escapeHtml(unit ? unit.sn : sn)}</span>
          <span class="procedure-intro">${escapeHtml(sub)}</span>
        </span>
        ${CHEVRON_SVG}
      </button>`;
    }).join("");
  }

  // Se una cartella è aperta, aggiorna anche il suo contenuto
  if (state.detail && state.detail.type === "sn") renderSnFolderFiles(state.detail.id);
}

/* Scheda anagrafica del singolo SPARK (dati da js/fleet.js) + pulsante nuova manutenzione */
const SPARK_PARAM_LABELS = {
  weightOffset: "Weight offset", weightGain: "Weight gain", laserPosRef: "Laser pos ref",
  horizWindow: "Horizz alling window", horizCentro: "Horizz alling centro", legSens: "Leg position sens model",
  actVerWork: "Act ver work pos", actVerIdle: "Act ver idle pos", actHorWork: "Act hor work pos",
  actHorIdle: "Act hor idle pos", uloadInclOffset: "Uload inclination offset",
  heavyLoadSpeed: "Heavy load speed", heavyLoadPress: "Heavy load press"
};
const SPARK_SCHEDE_LABELS = {
  rostro: "Scheda rostro (DIS0016202)", hmi: "Scheda HMI (DIS0016201)",
  motore1: "Scheda motore 1 (DIS0016204)", motore2: "Scheda motore 2 (DIS0016204)",
  fusibili: "Scheda fusibili (DIS0016203)", gateway: "Scheda gateway (DIS0020986)",
  caricabatteria: "Scheda caricabatteria (DIS0015828)", contattiera: "Scheda contattiera FS (DIS0016901)",
  pannello: "Pannello comandi (DIS0019668)"
};

function snUnitCardHtml(sn) {
  const dict = I18N[state.lang] || I18N.it;
  const unit = typeof sparkFindUnit === "function" ? sparkFindUnit(sn) : null;
  const newBtn = `
    <a class="new-maint-btn" href="manutenzione-form.html?sn=${encodeURIComponent(unit ? unit.sn : sn)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>
      <span>${escapeHtml(dict.new_maint_sn_btn || "Nuova manutenzione per questo SN")}</span>
    </a>`;
  if (!unit) return newBtn;
  const row = (label, value) => value
    ? `<div class="sn-unit-row"><span class="sn-unit-label">${escapeHtml(label)}</span><span class="sn-unit-value">${escapeHtml(value)}</span></div>`
    : "";
  const section = (title, rows) => rows.trim()
    ? `<div class="sn-unit-section">${escapeHtml(title)}</div>${rows}`
    : "";
  const fold = (title, rows) => rows.trim()
    ? `<details class="sn-unit-fold"><summary>${escapeHtml(title)}</summary>${rows}</details>`
    : "";
  const withSn = (tipo, s) => [tipo, s ? "SN " + s : ""].filter(Boolean).join(" · ");
  const barellini = (unit.barellini || []).map(b => withSn(b.tipo, b.sn)).join(" / ");
  const prod = unit.produzione || {};
  const coll = unit.collaudo || {};
  const incl = unit.inclinazione || {};
  const par = unit.parametri || {};
  const sch = unit.schede || {};
  const cicli = unit.cicli || {};
  const inclTxt = (incl.pos || incl.neg) ? [incl.pos && "positiva " + incl.pos, incl.neg && "negativa " + incl.neg].filter(Boolean).join(" · ") : "";
  const cicliTxt = (cicli.carico || cicli.scarico) ? [cicli.carico && cicli.carico + " carichi", cicli.scarico && cicli.scarico + " scarichi"].filter(Boolean).join(" · ") : "";

  const ident =
    row("Cliente", unit.cliente) +
    row("Cliente (relazione parco)", unit.clienteRelazione) +
    row("Paese", unit.paese) +
    row("SPARK-UC", unit.sn) +
    row("Versione FW", unit.fw);
  const comp =
    row("SPARK-FS", unit.fs) +
    row("Supporto", unit.supporto ? withSn(unit.supporto.tipo, unit.supporto.sn) : "") +
    row("Barellino", barellini) +
    row("Power-Pack189", unit.powerPack) +
    row("B-Charger", unit.bCharger) +
    row("Elementi aggiuntivi", (unit.extra || []).join(", "));
  const prodColl =
    row("Ordine di produzione", prod.ordine) +
    row("Data di produzione", prod.data) +
    row("Montatore", prod.montatore) +
    row("Data collaudo", coll.data) +
    row("Collaudatore", coll.collaudatore) +
    row("Inclinazione carico/scarico", inclTxt) +
    row("Cicli", cicliTxt);
  const parRows = Object.keys(SPARK_PARAM_LABELS).map(k => row(SPARK_PARAM_LABELS[k], par[k])).join("");
  const schRows = Object.keys(SPARK_SCHEDE_LABELS).map(k => row(SPARK_SCHEDE_LABELS[k], sch[k])).join("");
  const note = unit.note ? `<div class="sn-unit-note">${escapeHtml(unit.note)}</div>` : "";

  return `
    <div class="sn-unit-card">
      ${section("Identificazione", ident)}
      ${section("Componenti", comp)}
      ${section("Produzione e collaudo", prodColl)}
      ${fold("Parametri di collaudo", parRows)}
      ${fold("Schede elettroniche (lotto)", schRows)}
      ${note}
    </div>` + newBtn;
}

function renderSnFolderFiles(sn) {
  const dict = I18N[state.lang] || I18N.it;
  const files = maintFolders[sn] || [];
  const box = document.getElementById("snFolderFiles");
  if (files.length === 0) {
    box.innerHTML = snUnitCardHtml(sn) +
      `<div class="empty-state">${escapeHtml(dict.maint_folder_empty || dict.empty_state)}</div>`;
    return;
  }
  const hasLocal = files.some(f => f.source === "local");
  box.innerHTML = snUnitCardHtml(sn) + files.map(maintRowHtml).join("") +
    (hasLocal ? `<p class="maint-storage-note">${escapeHtml(dict.maint_storage_note || "")}</p>` : "");
}

function openSnFolder(sn) {
  const unit = typeof sparkFindUnit === "function" ? sparkFindUnit(sn) : null;
  document.getElementById("snFolderTitle").textContent = "S/N " + (unit ? unit.sn : sn);
  renderSnFolderFiles(sn);
  document.getElementById("maintenanceListView").style.display = "none";
  document.getElementById("procedureDetailView").style.display = "none";
  document.getElementById("snFolderView").style.display = "block";
  document.querySelector(".content").scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  state.detail = { type: "sn", id: sn };
  scheduleHistorySync();
}

function closeSnFolder() {
  document.getElementById("snFolderView").style.display = "none";
  if (document.getElementById("procedureDetailView").style.display !== "block") {
    document.getElementById("maintenanceListView").style.display = "block";
  }
  if (state.detail && state.detail.type === "sn") state.detail = null;
  scheduleHistorySync();
}

document.getElementById("snFolderBackBtn").addEventListener("click", () => navBack(closeSnFolder));

document.getElementById("checklistContainer").addEventListener("click", (e) => {
  const tile = e.target.closest("[data-sn-folder]");
  if (tile) openSnFolder(tile.dataset.snFolder);
});

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

document.getElementById("snFolderFiles").addEventListener("click", async (e) => {
  const dict = I18N[state.lang] || I18N.it;
  const openBtn = e.target.closest("[data-maint-open]");
  const dlBtn = e.target.closest("[data-maint-download]");
  const delBtn = e.target.closest("[data-maint-delete]");

  if (openBtn) {
    const f = localMaintFiles.get(Number(openBtn.dataset.maintOpen));
    if (!f) return;
    const url = URL.createObjectURL(f.blob);
    const win = window.open(url, "_blank");
    if (!win) downloadBlob(f.blob, f.filename); // popup bloccato: scarica
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } else if (dlBtn) {
    const f = localMaintFiles.get(Number(dlBtn.dataset.maintDownload));
    if (f) downloadBlob(f.blob, f.filename);
  } else if (delBtn) {
    const id = Number(delBtn.dataset.maintDelete);
    const f = localMaintFiles.get(id);
    if (!f) return;
    const msg = (dict.maint_delete_confirm || "Eliminare {file}?").replace("{file}", f.filename);
    if (!confirm(msg)) return;
    try {
      await sparkDeleteFile(id);
    } catch (err) {
      alert("Errore durante l'eliminazione: " + (err && err.message ? err.message : err));
    }
    await renderMaintenance();
    // Cartella rimasta vuota: torna all'elenco S/N
    if (state.detail && state.detail.type === "sn" && !maintFolders[state.detail.id]) navBack(closeSnFolder);
  }
});

// Aggiorna la cronologia quando il form salva un PDF, o quando si torna all'app.
if ("BroadcastChannel" in window) {
  new BroadcastChannel("spark-maintenance").addEventListener("message", () => renderMaintenance());
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") renderMaintenance();
});
window.addEventListener("pageshow", (e) => { if (e.persisted) renderMaintenance(); });

/* ---------------------------------------------------------------------
   COLLAUDO
   La sezione "Collaudo" non è più una view autonoma (riorganizzazione
   navigazione). Funzione e dati (COLLAUDO in data.js) restano qui
   intatti e inutilizzati, pronti per essere richiamati da Documenti
   quando il collaudo diventerà un documento scaricabile.
   ------------------------------------------------------------------- */
function renderCollaudo() {
  const container = document.getElementById("collaudoContainer");
  const procedures = COLLAUDO.filter(c => matchesFw(c.fw));

  if (procedures.length === 0) {
    container.innerHTML = `<div class="empty-state">${(I18N[state.lang] || I18N.it).empty_state}</div>`;
    return;
  }

  container.innerHTML = "";
  procedures.forEach(proc => {
    const card = document.createElement("div");
    card.className = "collaudo-card";
    const steps = proc.steps.map((s, i) => `
      <div class="collaudo-step">
        <div class="step-num">${i + 1}</div>
        <div class="step-body">
          <h4>${s.title}</h4>
          <p>${s.detail}</p>
        </div>
      </div>
    `).join("");
    card.innerHTML = `<h3>${proc.title}</h3><div class="collaudo-steps">${steps}</div>`;
    container.appendChild(card);
  });
}

/* ---------------------------------------------------------------------
   DOCUMENTI
   ------------------------------------------------------------------- */
// Cartella "Versioni FW": sempre in cima, vale per tutti i firmware
function fwFolderTileHtml() {
  const dict = I18N[state.lang] || I18N.it;
  return `
    <button class="procedure-tile sn-folder-tile" id="fwFolderTile">
      <span class="sn-folder-icon">${FOLDER_ICON_SVG}</span>
      <span class="procedure-tile-text"><span class="procedure-title">${dict.fw_table_title}</span></span>
      ${CHEVRON_SVG}
    </button>`;
}

function renderDocuments() {
  const container = document.getElementById("documentsContainer");
  const docs = DOCUMENTS[state.fw] || [];

  if (docs.length === 0) {
    container.innerHTML = fwFolderTileHtml() + `<div class="empty-state">${(I18N[state.lang] || I18N.it).empty_state}</div>`;
    return;
  }

  const dict = I18N[state.lang] || I18N.it;
  const CATEGORY_ORDER = [
    { key: "manuali", label: dict.doc_cat_manuali },
    { key: "tecnica", label: dict.doc_cat_tecnica },
    { key: "firmware", label: dict.doc_cat_firmware },
    { key: "schemi", label: dict.doc_cat_schemi }
  ];

  function rowHtml(doc) {
    return `
      <a class="doc-row" href="${doc.url}" target="_blank" rel="noopener" style="text-decoration:none;">
        <span class="doc-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5"/></svg></span>
        <span class="doc-meta">
          <span class="doc-title">${doc.title}</span><br>
          <span class="doc-type">${doc.type}</span>
        </span>
        <span class="doc-action">Apri</span>
      </a>
    `;
  }

  let html = fwFolderTileHtml();
  CATEGORY_ORDER.forEach(cat => {
    const items = docs.filter(d => d.category === cat.key);
    if (items.length === 0) return;
    html += `<h4 class="category-heading">${cat.label}</h4>`;
    html += items.map(rowHtml).join("");
  });

  const uncategorized = docs.filter(d => !CATEGORY_ORDER.some(c => c.key === d.category));
  if (uncategorized.length > 0) {
    html += `<h4 class="category-heading">${dict.doc_cat_altro}</h4>`;
    html += uncategorized.map(rowHtml).join("");
  }

  container.innerHTML = html;
}

/* Tabella Versioni FW: una riga per workcode, colonna Workcode fissa
   (su telefono le altre colonne scorrono in orizzontale). */
function renderFwTable() {
  const dict = I18N[state.lang] || I18N.it;
  const cell = v => v
    ? `<td>${escapeHtml(v)}</td>`
    : `<td class="fw-not-tracked">${escapeHtml(dict.fw_table_not_tracked)}</td>`;
  const head = `<tr><th scope="col">${escapeHtml(dict.fw_table_workcode)}</th>` +
    FW_COMPONENT_COLUMNS.map(c => `<th scope="col">${escapeHtml(c.label)}</th>`).join("") + `</tr>`;
  const body = FW_COMPONENT_VERSIONS.map(r =>
    `<tr><th scope="row">${escapeHtml(r.workcode)}</th>` + FW_COMPONENT_COLUMNS.map(c => cell(r[c.key])).join("") + `</tr>`
  ).join("");
  document.getElementById("fwTableContainer").innerHTML =
    `<div class="fw-table-wrap"><table class="fw-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

function openFwTable() {
  renderFwTable();
  document.getElementById("documentsListView").style.display = "none";
  document.getElementById("fwTableView").style.display = "block";
  document.querySelector(".content").scrollTo?.(0, 0);
  window.scrollTo(0, 0);
  state.detail = { type: "fwtable", id: "fw" };
  scheduleHistorySync();
}

function closeFwTable() {
  document.getElementById("fwTableView").style.display = "none";
  document.getElementById("documentsListView").style.display = "block";
  if (state.detail && state.detail.type === "fwtable") state.detail = null;
  scheduleHistorySync();
}

document.getElementById("documentsContainer").addEventListener("click", (e) => {
  if (e.target.closest("#fwFolderTile")) openFwTable();
});
document.getElementById("fwTableBackBtn").addEventListener("click", () => navBack(closeFwTable));

/* ---------------------------------------------------------------------
   SIMULATORE
   ------------------------------------------------------------------- */

Object.assign(state, { simScreen: "boot", simCategory: null, simMotorSide: "motori-sx", simInfoId: null });

const SIM_ICONS = {
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m14.5 9.5-2 5-5 2 2-5 5-2Z"/></svg>',
  motor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  rostro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h13"/><path d="m12 6 6 6-6 6"/><circle cx="19" cy="12" r="2"/></svg>',
  hmi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>',
  workpanel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  params: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="10" cy="18" r="1.5" fill="currentColor" stroke="none"/></svg>',
  faults: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/></svg>',
  power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v8"/><path d="M6.3 6.3a9 9 0 1 0 11.4 0"/></svg>'
};

function simIconMarkup(iconKey) {
  const imgSrc = (typeof SIMULATOR_ICON_IMAGES !== "undefined") ? SIMULATOR_ICON_IMAGES[iconKey] : null;
  if (imgSrc) return `<img src="${imgSrc}" alt="" class="sim-icon-img">`;
  return SIM_ICONS[iconKey] || "";
}

function simIconButton(item) {
  const imgSrc = (typeof SIMULATOR_ICON_IMAGES !== "undefined") ? SIMULATOR_ICON_IMAGES[item.icon] : null;
  const cls = "sim-icon-btn" + (imgSrc ? " has-img" : "");
  return `<button class="${cls}" data-sim-action="${item.id}" title="${item.label}">${simIconMarkup(item.icon)}</button>`;
}

/* ---------------------------------------------------------------------
   DISPONIBILITÀ SIMULATORE — solo FW 8.2.x.x
   ------------------------------------------------------------------- */
const SIMULATOR_FW = "8.2";

function isSimulatorAvailable() {
  return state.fw === SIMULATOR_FW;
}

function updateSimulatorAvailability() {
  const available = isSimulatorAvailable();
  const lockMsg = document.getElementById("simFwLock");
  const deviceWrap = document.getElementById("simDeviceWrap");

  if (lockMsg) lockMsg.style.display = available ? "none" : "block";
  if (deviceWrap) deviceWrap.style.display = available ? "flex" : "none";
  // Nota: la Mappa Componenti (fisica) non dipende dalla versione FW,
  // quindi la sezione Simulatore resta sempre accessibile: qui blocchiamo
  // solo il contenuto della modalità "Pannello Spark".
}

/* ---------------------------------------------------------------------
   MAPPA COMPONENTI
   ------------------------------------------------------------------- */
Object.assign(state, { simMode: "panel", mapViewIndex: 0 });

function switchSimMode(mode) {
  // La Logica di funzionamento è stata unita alla Diagnostica
  if (mode === "sequence") mode = "diagnostic";
  state.simMode = mode;
  scheduleHistorySync();
  // La Mappa è una sotto-sezione di Componenti
  const pillMode = mode === "map" ? "components" : mode;
  document.querySelectorAll(".sim-mode-pill").forEach(p => p.classList.toggle("active", p.dataset.simMode === pillMode));
  document.querySelectorAll(".comp-sub-pill").forEach(p => p.classList.toggle("active", p.dataset.subMode === mode));
  document.getElementById("simPanelMode").style.display = mode === "panel" ? "block" : "none";
  document.getElementById("simMapMode").style.display = mode === "map" ? "block" : "none";
  document.getElementById("simParamsMode").style.display = mode === "params" ? "block" : "none";
  document.getElementById("simErrorsMode").style.display = mode === "errors" ? "block" : "none";
  document.getElementById("simComponentsMode").style.display = mode === "components" ? "block" : "none";
  document.getElementById("simSequenceMode").style.display = mode === "sequence" ? "block" : "none";
  document.getElementById("simDiagnosticMode").style.display = mode === "diagnostic" ? "block" : "none";
  if (mode !== "diagnostic" && typeof closeDiagnostic === "function") closeDiagnostic();
  if (mode !== "components" && typeof closeComponentDetail === "function") closeComponentDetail();
  if (mode !== "sequence" && typeof closeSequenceDetail === "function") closeSequenceDetail();
  if (mode === "map") renderMapView();
  if (mode === "params") renderParameters();
  if (mode === "errors") renderErrors();
  if (mode === "components") renderComponents();
  if (mode === "sequence") renderSequence();
  if (mode === "diagnostic" && !state.diagType) renderDiagStart();
  updateCompSubSwitch();
}

// Mostra "Elenco / Mappa" solo in Componenti, e non dentro la scheda di un componente
function updateCompSubSwitch() {
  const el = document.getElementById("compSubSwitch");
  if (!el) return;
  const inComponents = state.simMode === "components" || state.simMode === "map";
  const inDetail = state.detail && state.detail.type === "component";
  el.style.display = inComponents && !inDetail ? "inline-flex" : "none";
}

document.getElementById("compSubSwitch").addEventListener("click", (e) => {
  const btn = e.target.closest(".comp-sub-pill");
  if (!btn || btn.dataset.subMode === state.simMode) return;
  switchSimMode(btn.dataset.subMode);
});

document.getElementById("simModeSwitch").addEventListener("click", (e) => {
  const btn = e.target.closest(".sim-mode-pill");
  if (!btn) return;
  switchSimMode(btn.dataset.simMode);
});

function renderParamDesc(desc) {
  return desc.map(block => {
    if (block.t === "p") return `<p class="param-p">${block.h}</p>`;
    if (block.t === "ul") return `<ul class="param-ul">${block.items.map(i => `<li>${i}</li>`).join("")}</ul>`;
    if (block.t === "img") return `<figure class="param-figure"><img src="${block.src}" alt="${block.caption}"><figcaption>${block.caption}</figcaption></figure>`;
    if (block.t === "formula") return `<div class="param-formula">${block.lines.map(l => `<div>${l}</div>`).join("")}</div>`;
    return "";
  }).join("");
}

/* Testo tradotto con ripiego sull'italiano (fr/es sono vuoti). */
function tr(key) {
  return ((I18N[state.lang] || {})[key]) || I18N.it[key] || key;
}

/* Riga valori del parametro (visibile solo a riga aperta):
   "Default 3500 · Min 500 · Max 4000 · rpm · Ris. 1". Le voci vuote si saltano. */
function paramValuesHtml(pr) {
  const has = v => v !== null && v !== undefined && String(v).trim() !== "" && String(v).trim() !== "-";
  const parts = [];
  if (has(pr.default)) parts.push(`${tr("param_default")} <strong class="pv-default">${escapeHtml(pr.default)}</strong>`);
  if (has(pr.min)) parts.push(`${tr("param_min")} <strong>${escapeHtml(pr.min)}</strong>`);
  if (has(pr.max)) parts.push(`${tr("param_max")} <strong>${escapeHtml(pr.max)}</strong>`);
  if (has(pr.unit)) parts.push(`<span class="pv-unit">${escapeHtml(pr.unit)}</span>`);
  if (has(pr.res)) parts.push(`${tr("param_res")} <strong>${escapeHtml(pr.res)}</strong>`);
  return parts.length ? `<div class="param-values">${parts.join('<span class="pv-sep"> · </span>')}</div>` : "";
}

/* Raggruppa i parametri per pagina del menu HMI (PARAM_PAGES), nell'ordine
   della pagina. Eventuali parametri non presenti in nessuna pagina finiscono
   in "Altri parametri". */
function paramGroups(items) {
  const byName = new Map(items.map(pr => [pr.name, pr]));
  const used = new Set();
  const groups = [];
  Object.keys(PARAM_PAGES || {}).forEach(page => {
    const list = PARAM_PAGES[page].map(n => byName.get(n)).filter(Boolean);
    list.forEach(pr => used.add(pr.name));
    if (list.length) groups.push({ title: tr("param_page_title").replace("{n}", page), items: list });
  });
  const rest = items.filter(pr => !used.has(pr.name));
  if (rest.length) groups.push({ title: tr("param_page_other"), items: rest });
  return groups;
}

function renderParameters(filterText) {
  const list = document.getElementById("paramList");
  const query = (filterText || "").trim().toLowerCase();
  const items = PARAMETERS.filter(pr =>
    query === "" ||
    pr.name.toLowerCase().includes(query) ||
    (PARAM_SHORT_DESC[pr.name] || "").toLowerCase().includes(query)
  );

  if (items.length === 0) {
    list.innerHTML = `<div class="empty-state">${tr("empty_state")}</div>`;
    return;
  }

  list.innerHTML = "";
  paramGroups(items).forEach(group => {
    const title = document.createElement("h4");
    title.className = "error-section-title";
    title.textContent = group.title;
    list.appendChild(title);

    const block = document.createElement("div");
    block.className = "code-list";
    list.appendChild(block);

    group.items.forEach(pr => {
      const short = PARAM_SHORT_DESC[pr.name] || "";
      const row = document.createElement("div");
      row.className = "param-row";
      row.innerHTML = `
        <button class="param-question">
          <span class="param-q-left">
            <span class="param-name">${pr.name}</span>
            ${short ? `<span class="row-sub">${escapeHtml(short)}</span>` : ""}
          </span>
          <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div class="param-answer">${paramValuesHtml(pr)}${renderParamDesc(pr.desc)}</div>
      `;
      const comps = PARAM_COMPONENTS[pr.name] || [];
      if (comps.length) {
        row.querySelector(".param-answer").appendChild(buildRelationBlock(
          tr("relation_components_title"),
          comps.map(id => ({ code: id, name: displayName(UTENZE[id] || id), onClick: () => goToComponent(id) })),
          "", "list"
        ));
      }
      block.appendChild(row);
    });
  });
  /* Un solo parametro aperto alla volta, anche tra pagine diverse. */
  bindAccordion(list, ".param-row", ".param-question");
}


/* ---------------------------------------------------------------------
   ERRORI
   ------------------------------------------------------------------- */
const CAT_COLOR = { L: "cat-l", W: "cat-w", E: "cat-e" };

/* Ordine di visualizzazione delle sezioni (solo presentazione).
   Le categorie sono quelle già presenti in ERRORS (cat/catLabel), non rinominate.
   Eventuali categorie future non elencate qui vengono accodate in fondo. */
const ERROR_SECTION_ORDER = ["E", "L", "W"];

/* Errori per versione FW: con FW 7.9 si usa ERRORS_79 (data.js), con
   8.2.x.x ERRORS. Ogni voce 7.9 ha "ref" = codice equivalente 8.2, da cui
   si leggono componenti e diagnostica: tutto il resto resta identico. */
const ERRORS_BY_FW = { "7.9": typeof ERRORS_79 !== "undefined" ? ERRORS_79 : null };

function activeErrors() {
  return ERRORS_BY_FW[state.fw] || ERRORS;
}

// Codice 8.2 su cui sono costruite le relazioni (ERROR_COMPONENTS/DIAGNOSTICS)
function errRef(er) {
  return (er && er.ref) || (er && er.code);
}

/* Converte un codice (anche dell'altra versione, es. da cronologia o cambio
   FW) nel codice della versione attiva. null se non esiste in questa versione. */
function resolveErrorCode(code) {
  const list = activeErrors();
  if (list.some(e => e.code === code)) return code;
  const all = [ERRORS].concat(Object.values(ERRORS_BY_FW).filter(Boolean));
  let ref = code;
  all.forEach(l => { const hit = l.find(e => e.code === code); if (hit) ref = errRef(hit); });
  const hit = list.find(e => errRef(e) === ref);
  return hit ? hit.code : null;
}

function findError(code) {
  const c = resolveErrorCode(code);
  return c ? activeErrors().find(e => e.code === c) : null;
}

function errorMatchesQuery(er, q) {
  return er.code.toLowerCase().includes(q) || er.text.toLowerCase().includes(q) ||
    (!!er.en && er.en.toLowerCase().includes(q));
}

function renderErrors(filterText) {
  const list = document.getElementById("errorList");
  const dict = I18N[state.lang] || I18N.it;
  const query = (filterText || "").trim().toLowerCase();
  const items = activeErrors().filter(er => query === "" || errorMatchesQuery(er, query));

  if (items.length === 0) {
    list.innerHTML = `<div class="empty-state">${dict.empty_state}</div>`;
    return;
  }

  const extraCats = [...new Set(items.map(er => er.cat))].filter(c => !ERROR_SECTION_ORDER.includes(c));
  const sections = [...ERROR_SECTION_ORDER, ...extraCats];

  list.innerHTML = "";
  // Versione FW a cui si riferisce l'elenco (selettore in alto)
  const fwInfo = FW_VERSIONS.find(f => f.id === state.fw);
  const note = document.createElement("p");
  note.className = "diag-errors-hint errors-fw-note";
  note.textContent = (dict.errors_fw_note || I18N.it.errors_fw_note)
    .replace("{fw}", fwInfo ? fwInfo.label : state.fw)
    .replace("{n}", activeErrors().length);
  list.appendChild(note);
  sections.forEach(cat => {
    const group = items.filter(er => er.cat === cat);
    if (group.length === 0) return;

    const title = document.createElement("h4");
    title.className = "error-section-title";
    title.textContent = group[0].catLabel;
    list.appendChild(title);

    const block = document.createElement("div");
    block.className = "code-list";
    list.appendChild(block);

    group.forEach(er => {
      // Errori = ricerca: la riga apre la scheda dell'errore nella Diagnostica
      const row = document.createElement("div");
      row.className = "param-row";
      row.dataset.errorCode = er.code;
      row.innerHTML = `
        <button class="param-question" type="button">
          <span class="param-q-left">
            <span class="error-headline"><span class="param-name error-code">${er.code}</span><span class="error-sep"> — </span><span class="error-desc">${er.text}</span></span>
          </span>
          <svg class="chev chev-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      `;
      row.querySelector(".param-question").addEventListener("click", () => goToError(er.code));
      block.appendChild(row);
    });
  });
}


/* ---------------------------------------------------------------------
   RELAZIONI COMPONENTI ↔ PARAMETRI ↔ ERRORI
   Le uniche fonti sono PARAM_COMPONENTS e ERROR_COMPONENTS (data.js).
   Tutto il resto è calcolato qui a runtime, senza copiare dati.
   ------------------------------------------------------------------- */
function getErrorComponents(code) {
  const er = findError(code);
  return ERROR_COMPONENTS[er ? errRef(er) : code] || [];
}

function getComponentErrors(id) {
  return activeErrors().filter(er => (ERROR_COMPONENTS[errRef(er)] || []).includes(id)).map(er => er.code);
}

function getComponentParams(id) {
  return PARAMETERS.filter(pr => (PARAM_COMPONENTS[pr.name] || []).includes(id)).map(pr => pr.name);
}

/* Blocco "titolo + elenco cliccabile" riusato in dettaglio errore e dettaglio
   componente. items: [{label, onClick}] oppure [{code, name, onClick}]
   (in modalità "list" il codice è in evidenza: "E_3 — Scheda motore DX"). mode: "chips" (compatto) | "list" (una per riga). */
/* Componente -> passaggi della sequenza: letto a runtime da OPERATION_SEQUENCE
   (solo l'array "componenti" di ogni passaggio, nessuna tabella duplicata). */
function getComponentSequenceSteps(id) {
  if (typeof OPERATION_SEQUENCE === "undefined") return [];
  return OPERATION_SEQUENCE.filter(step => (step.componenti || []).includes(id));
}

/* ---------------------------------------------------------------------
   RELAZIONI DIAGNOSTICHE VALIDATE (ERROR_DIAGNOSTICS, Fase 9.5B)
   errore → fase/passaggi, errore → parametri da controllare / su cui
   intervenire. Solo lettura dei dati validati: nessuna deduzione a runtime.
   Mai "valore attuale": del parametro si mostra solo il default come
   riferimento.
   ------------------------------------------------------------------- */
function getErrorDiagnostics(code) {
  const er = findError(code);
  return (typeof ERROR_DIAGNOSTICS !== "undefined" && ERROR_DIAGNOSTICS[er ? errRef(er) : code]) || null;
}

// Errori la cui fase validata comprende il passaggio indicato
function getStepValidatedErrors(stepId) {
  if (typeof ERROR_DIAGNOSTICS === "undefined") return [];
  return activeErrors().filter(er => {
    const d = ERROR_DIAGNOSTICS[errRef(er)];
    return d && d.fase && d.fase.passaggi.includes(stepId);
  });
}

function stepNumberOf(stepId) {
  const st = OPERATION_SEQUENCE.find(s => s.id === stepId);
  return st ? st.numero : stepId;
}

function errorPhaseSummary(fase) {
  const dict = I18N[state.lang] || I18N.it;
  const tipo = fase.tipo === "carico" ? dict.sequence_carico : dict.sequence_scarico;
  const nums = fase.passaggi.map(stepNumberOf);
  const tpl = fase.collegamento === "transizione" ? dict.err_phase_transition
    : (nums.length > 1 ? dict.err_phase_range : dict.err_phase_single);
  return tpl.replace("{tipo}", tipo).replace("{a}", nums[0]).replace("{b}", nums[nums.length - 1]);
}

function paramReferenceText(name) {
  const dict = I18N[state.lang] || I18N.it;
  const p = PARAMETERS.find(x => x.name === name);
  if (!p || p.default === undefined || p.default === null || p.default === "") return dict.err_params_ref_none;
  const unit = p.unit && p.unit !== "N.A." ? " " + p.unit : "";
  return dict.err_params_ref.replace("{v}", p.default + unit);
}

// Apre un passaggio nella Diagnostica (stessa UI della Fase 9)
function goToDiagStep(stepId) {
  switchSimMode("diagnostic");
  openDiagStep(stepId);
}

function addRelationHint(block, text) {
  const hint = document.createElement("p");
  hint.className = "diag-errors-hint";
  hint.textContent = text;
  block.insertBefore(hint, block.children[1] || null);
}

// Blocchi aggiuntivi nella riga aperta di un errore (solo se validati)
function buildErrorDiagnosticBlocks(code) {
  const dict = I18N[state.lang] || I18N.it;
  const d = getErrorDiagnostics(code);
  const out = [];
  if (!d) return out;
  if (d.fase) {
    const b = buildRelationBlock(
      dict.err_phase_title,
      d.fase.passaggi.map(id => {
        const st = OPERATION_SEQUENCE.find(s => s.id === id);
        const desc = st ? st.descrizione : "";
        return {
          code: `${dict.sequence_step_label} ${st ? st.numero : id}`,
          name: desc.length > 90 ? desc.slice(0, 87).trimEnd() + "…" : desc,
          onClick: () => goToDiagStep(id)
        };
      }),
      "",
      "list"
    );
    addRelationHint(b, `${errorPhaseSummary(d.fase)}. ${dict.err_validated_hint}`);
    b.classList.add("err-diag-block");
    out.push(b);
  }
  if (d.parametriControllo && d.parametriControllo.length) {
    const b = buildRelationBlock(
      dict.err_params_check_title,
      d.parametriControllo.map(name => ({ code: name, name: paramReferenceText(name), onClick: () => goToParameter(name) })),
      "",
      "list"
    );
    b.classList.add("err-diag-block");
    out.push(b);
  }
  if (d.parametriIntervento && d.parametriIntervento.length) {
    const b = buildRelationBlock(
      dict.err_params_act_title,
      d.parametriIntervento.map(name => ({ label: name, onClick: () => goToParameter(name) })),
      "",
      "chips"
    );
    addRelationHint(b, dict.err_params_act_hint);
    b.classList.add("err-diag-block");
    out.push(b);
  }
  return out;
}

function buildRelationBlock(title, items, emptyText, mode) {
  const block = document.createElement("div");
  block.className = "relation-block";

  const label = document.createElement("span");
  label.className = "relation-label";
  label.textContent = title;
  block.appendChild(label);

  if (items.length === 0) {
    const none = document.createElement("span");
    none.className = "relation-none";
    none.textContent = emptyText;
    block.appendChild(none);
    return block;
  }

  const wrap = document.createElement("div");
  wrap.className = mode === "list" ? "relation-list" : "relation-chips";
  items.forEach(it => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = mode === "list" ? "relation-link" : "relation-chip";
    const label = it.label || (it.code ? `${it.code} — ${it.name || ""}` : "");
    if (mode === "list" && it.code) {
      btn.innerHTML = `<span class="rel-text"><span class="row-code">${escapeHtml(it.code)}</span> — ${escapeHtml(it.name || "")}</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>`;
    } else {
      btn.textContent = label;
    }
    btn.addEventListener("click", (e) => { e.stopPropagation(); it.onClick(); });
    wrap.appendChild(btn);
  });
  block.appendChild(wrap);
  return block;
}

/* Apre un errore nella schermata Errori (un solo dettaglio aperto). */
function goToError(code) {
  // Errori = ricerca; la scheda dell'errore è nella Diagnostica
  switchSimMode("diagnostic");
  openDiagError(code);
}

function goToErrorRowLegacy(code) {
  const search = document.getElementById("errorSearch");
  if (search) search.value = "";
  switchSimMode("errors");
  const row = document.querySelector(`#errorList [data-error-code="${code}"]`);
  if (row) {
    row.classList.add("open");
    row.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* Apre un parametro nella schermata Parametri. */
function goToParameter(name) {
  const search = document.getElementById("paramSearch");
  if (search) search.value = "";
  switchSimMode("params");
  const row = Array.from(document.querySelectorAll("#paramList .param-row"))
    .find(r => r.querySelector(".param-name").textContent === name);
  if (row) {
    row.classList.add("open");
    row.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* Apre la scheda di un componente in Tecnico → Componenti. */
function goToComponent(id) {
  switchSimMode("components");
  openComponentDetail(id);
}

/* ---------------------------------------------------------------------
   TECNICO → LOGICA DI FUNZIONAMENTO
   Legge OPERATION_SEQUENCE (e OPERATION_SEQUENCE_NOTES per la premessa
   di carico). Componenti/parametri citati sono risolti a runtime tramite
   goToComponent/goToParameter già usate da Componenti ed Errori.
   ------------------------------------------------------------------- */
state.sequenceType = "carico";

function renderSequence() {
  const container = document.getElementById("sequenceContainer");
  if (!container || typeof OPERATION_SEQUENCE === "undefined") return;
  const dict = I18N[state.lang] || I18N.it;
  const steps = OPERATION_SEQUENCE.filter(s => s.tipo === state.sequenceType);

  container.innerHTML = "";
  steps.forEach(step => {
    const tile = document.createElement("button");
    tile.className = "procedure-tile";
    tile.dataset.stepId = step.id;
    tile.innerHTML = `
      <span class="procedure-tile-text">
        <span class="procedure-title">${dict.sequence_step_label} ${step.numero}</span>
        <span class="procedure-intro">${step.descrizione}</span>
      </span>
      <svg class="procedure-tile-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
    `;
    tile.addEventListener("click", () => openSequenceDetail(step.id));
    container.appendChild(tile);
  });
}

// Allinea il selettore Carico/Scarico al passaggio aperto, così "Torna alla
// sequenza" mostra la lista giusta
function syncSequenceType(tipo) {
  if (!tipo || state.sequenceType === tipo) return;
  state.sequenceType = tipo;
  document.querySelectorAll("#sequenceTypeRow .filter-chip").forEach(c => c.classList.toggle("active", c.dataset.seq === tipo));
  renderSequence();
}

function goToSequenceStep(stepId) {
  // Logica di funzionamento unita alla Diagnostica: un solo posto per ogni passaggio
  return goToDiagStep(stepId);
}

function goToSequenceStepLegacy(stepId) {
  const step = OPERATION_SEQUENCE.find(s => s.id === stepId);
  if (!step) return;
  switchSimMode("sequence");
  syncSequenceType(step.tipo);
  openSequenceDetail(stepId);
  document.querySelector(".content").scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}

function openSequenceDetail(stepId) {
  const step = OPERATION_SEQUENCE.find(s => s.id === stepId);
  if (!step) return;
  const dict = I18N[state.lang] || I18N.it;

  document.getElementById("sequenceDetailTitle").textContent = `${dict.sequence_step_label} ${step.numero}`;
  document.getElementById("sequenceDetailSub").textContent = step.tipo === "carico" ? dict.sequence_carico : dict.sequence_scarico;

  const fields = document.getElementById("sequenceDetailFields");
  let html = `<div class="component-field"><span class="component-field-value">${step.descrizione}</span></div>`;

  const note = (step.numero === 0 && step.tipo === "carico") ? OPERATION_SEQUENCE_NOTES.carico : null;
  if (note) {
    html += `<div class="component-field"><span class="component-field-label">${dict.sequence_field_condizione}</span><span class="component-field-value">${note.testo}</span></div>`;
  }
  fields.innerHTML = html;

  const componentIds = [...step.componenti, ...(note ? note.componenti : [])].filter((v, i, a) => a.indexOf(v) === i);
  fields.appendChild(buildRelationBlock(
    dict.sequence_field_componenti,
    componentIds.map(id => ({ label: `${id} — ${displayName(UTENZE[id] || id)}`, onClick: () => goToComponent(id) })),
    dict.sequence_no_componenti,
    "chips"
  ));
  fields.appendChild(buildRelationBlock(
    dict.sequence_field_parametri,
    step.parametri.map(name => ({ label: name, onClick: () => goToParameter(name) })),
    dict.sequence_no_parametri,
    "chips"
  ));

  document.getElementById("sequenceListView").style.display = "none";
  document.getElementById("sequenceDetailView").style.display = "block";
  state.detail = { type: "sequence", id: stepId };
  scheduleHistorySync();
}

function closeSequenceDetail() {
  document.getElementById("sequenceDetailView").style.display = "none";
  document.getElementById("sequenceListView").style.display = "block";
  if (state.detail && state.detail.type === "sequence") state.detail = null;
  scheduleHistorySync();
}

document.getElementById("sequenceBackBtn").addEventListener("click", () => navBack(closeSequenceDetail));

document.getElementById("sequenceTypeRow").addEventListener("click", (e) => {
  const chip = e.target.closest(".filter-chip");
  if (!chip) return;
  state.sequenceType = chip.dataset.seq;
  document.querySelectorAll("#sequenceTypeRow .filter-chip").forEach(c => c.classList.toggle("active", c === chip));
  closeSequenceDetail();
  renderSequence();
});

/* ---------------------------------------------------------------------
   TECNICO → DIAGNOSTICA GUIDATA
   Percorso di consultazione: Carico/Scarico → passaggio → componenti →
   parametri collegati → errori dei componenti.
   Nessun dato è duplicato: tutto è letto a runtime da OPERATION_SEQUENCE
   (+ OPERATION_SEQUENCE_NOTES), UTENZE, PARAM_COMPONENTS / ERROR_COMPONENTS
   (tramite getComponentErrors). Le relazioni sono SOLO:
       passaggio → componenti / parametri   (dati della sequenza)
       componente → errori                  (ERROR_COMPONENTS)
   Non esiste, e qui non viene presentata, una relazione passaggio → errori.
   Il clic su componente/parametro/errore riusa goToComponent,
   goToParameter e goToError già presenti.
   ------------------------------------------------------------------- */
state.diagType = null;

function diagTypeLabel(tipo) {
  const dict = I18N[state.lang] || I18N.it;
  return tipo === "carico" ? dict.sequence_carico : dict.sequence_scarico;
}

function diagShowView(which) {
  document.getElementById("diagStartView").style.display = which === "start" ? "block" : "none";
  document.getElementById("diagErrorView").style.display = which === "error" ? "block" : "none";
  document.getElementById("diagListView").style.display = which === "list" ? "block" : "none";
  document.getElementById("diagStepView").style.display = which === "step" ? "block" : "none";
}

function diagScrollTop() {
  document.querySelector(".content").scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}

function renderDiagStart() {
  const dict = I18N[state.lang] || I18N.it;
  const box = document.getElementById("diagTypeTiles");
  box.innerHTML = "";
  ["carico", "scarico"].forEach(tipo => {
    const n = OPERATION_SEQUENCE.filter(s => s.tipo === tipo).length;
    const tile = document.createElement("button");
    tile.className = "procedure-tile";
    tile.dataset.diagType = tipo;
    tile.innerHTML = `
      <span class="procedure-tile-text">
        <span class="procedure-title">${diagTypeLabel(tipo)}</span>
        <span class="procedure-intro">${dict.diag_steps_count.replace("{n}", n)}</span>
      </span>${CHEVRON_SVG}`;
    tile.addEventListener("click", () => openDiagList(tipo));
    box.appendChild(tile);
  });
}

function renderDiagList() {
  const container = document.getElementById("diagStepsContainer");
  const dict = I18N[state.lang] || I18N.it;
  document.querySelectorAll("#diagTypeRow .filter-chip").forEach(c =>
    c.classList.toggle("active", c.dataset.diagType === state.diagType));
  container.innerHTML = "";
  OPERATION_SEQUENCE.filter(s => s.tipo === state.diagType).forEach(step => {
    const tile = document.createElement("button");
    tile.className = "procedure-tile";
    tile.dataset.stepId = step.id;
    tile.innerHTML = `
      <span class="procedure-tile-text">
        <span class="procedure-title">${dict.sequence_step_label} ${step.numero}</span>
        <span class="procedure-intro">${step.descrizione}</span>
      </span>${CHEVRON_SVG}`;
    tile.addEventListener("click", () => openDiagStep(step.id));
    container.appendChild(tile);
  });
}

function openDiagList(tipo) {
  state.diagType = tipo;
  renderDiagList();
  diagShowView("list");
  diagScrollTop();
  state.detail = { type: "diaglist", id: tipo };
  scheduleHistorySync();
}

function closeDiagList() {
  state.diagType = null;
  diagShowView("start");
  if (state.detail && state.detail.type === "diaglist") state.detail = null;
  scheduleHistorySync();
}

function openDiagStep(stepId) {
  const step = OPERATION_SEQUENCE.find(s => s.id === stepId);
  if (!step) return;
  const dict = I18N[state.lang] || I18N.it;
  state.diagType = step.tipo;
  renderDiagList(); // così "Torna ai passaggi" mostra la sequenza giusta

  document.getElementById("diagStepTitle").textContent = `${dict.sequence_step_label} ${step.numero}`;
  document.getElementById("diagStepSub").textContent = diagTypeLabel(step.tipo);

  const fields = document.getElementById("diagStepFields");
  // Cosa dovrebbe succedere + eventuale condizione già presente nei dati
  // (stessa regola della Logica di funzionamento: premessa del Carico al passaggio 0)
  const note = (step.numero === 0 && step.tipo === "carico") ? OPERATION_SEQUENCE_NOTES.carico : null;
  let html = `<div class="component-field"><span class="component-field-value">${step.descrizione}</span></div>`;
  if (note) {
    html += `<div class="component-field"><span class="component-field-label">${dict.sequence_field_condizione}</span><span class="component-field-value">${note.testo}</span></div>`;
  }
  fields.innerHTML = html;

  // PASSAGGIO → COMPONENTI
  const componentIds = [...step.componenti, ...(note ? note.componenti : [])].filter((v, i, a) => a.indexOf(v) === i);
  fields.appendChild(buildRelationBlock(
    dict.diag_components_title,
    componentIds.map(id => ({ code: id, name: displayName(UTENZE[id] || id), onClick: () => goToComponent(id) })),
    dict.diag_no_components,
    "list"
  ));

  // PASSAGGIO → PARAMETRI (solo quelli esplicitamente indicati nel passaggio)
  fields.appendChild(buildRelationBlock(
    dict.diag_params_title,
    step.parametri.map(name => ({ label: name, onClick: () => goToParameter(name) })),
    dict.diag_no_params,
    "chips"
  ));

  // ERRORE → PASSAGGIO (relazione validata, ERROR_DIAGNOSTICS). Blocco
  // separato e mostrato solo se esistono errori validati per il passaggio.
  const validated = getStepValidatedErrors(stepId);
  if (validated.length) {
    const vb = buildRelationBlock(
      dict.diag_validated_errors_title,
      validated.map(er => {
        const f = ERROR_DIAGNOSTICS[errRef(er)].fase;
        const nums = f.passaggi.map(stepNumberOf);
        const pre = f.collegamento === "transizione"
          ? `(${dict.diag_transition_note.replace("{a}", nums[0]).replace("{b}", nums[nums.length - 1])}) ` : "";
        return { code: er.code, name: pre + er.text, onClick: () => goToError(er.code) };
      }),
      "",
      "list"
    );
    addRelationHint(vb, dict.diag_validated_errors_hint);
    vb.classList.add("diag-validated");
    fields.appendChild(vb);
  }

  // COMPONENTE → ERRORI ASSOCIATI (separati per componente, mai "errori del passaggio")
  const errBlock = document.createElement("div");
  errBlock.className = "relation-block";
  const errLabel = document.createElement("span");
  errLabel.className = "relation-label";
  errLabel.textContent = dict.diag_errors_title;
  errBlock.appendChild(errLabel);
  const hint = document.createElement("p");
  hint.className = "diag-errors-hint";
  hint.textContent = dict.diag_errors_hint;
  errBlock.appendChild(hint);
  if (componentIds.length === 0) {
    const none = document.createElement("span");
    none.className = "relation-none";
    none.textContent = dict.diag_errors_no_components;
    errBlock.appendChild(none);
  } else {
    componentIds.forEach(id => {
      const sub = buildRelationBlock(
        `${dict.diag_component_label} ${id} — ${displayName(UTENZE[id] || id)}`,
        getComponentErrors(id).map(code => ({ label: code, onClick: () => goToError(code) })),
        dict.diag_no_errors,
        "chips"
      );
      sub.classList.add("diag-nested");
      errBlock.appendChild(sub);
    });
  }
  fields.appendChild(errBlock);

  diagShowView("step");
  diagScrollTop();
  state.detail = { type: "diagstep", id: stepId };
  scheduleHistorySync();
}

function closeDiagStep() {
  diagShowView("list");
  state.detail = { type: "diaglist", id: state.diagType };
  scheduleHistorySync();
}

// Azzera la Diagnostica (uscendo dalla modalità o dalla sezione Tecnico)
function closeDiagnostic() {
  state.diagType = null;
  diagShowView("start");
  if (state.detail && ["diaglist", "diagstep", "diagerror"].includes(state.detail.type)) state.detail = null;
}

/* ---------------------------------------------------------------------
   DIAGNOSTICA → PARTO DA UN ERRORE
   Ricerca per codice o parola e scheda dell'errore: componenti
   (ERROR_COMPONENTS) + relazioni validate (ERROR_DIAGNOSTICS).
   È l'unica scheda dell'errore nell'app: ci portano la lista Errori,
   la ricerca globale, la scheda componente e i passaggi.
   ------------------------------------------------------------------- */
function renderDiagErrorResults() {
  const dict = I18N[state.lang] || I18N.it;
  const box = document.getElementById("diagErrorResults");
  const q = document.getElementById("diagErrorSearch").value.trim().toLowerCase();
  box.innerHTML = "";
  if (!q) return;
  const hits = activeErrors().filter(er => errorMatchesQuery(er, q)).slice(0, 12);
  if (!hits.length) {
    const none = document.createElement("p");
    none.className = "relation-none";
    none.textContent = dict.diag_error_no_results;
    box.appendChild(none);
    return;
  }
  const list = buildRelationBlock("", hits.map(er => ({ code: er.code, name: er.text, onClick: () => openDiagError(er.code) })), "", "list");
  list.classList.add("diag-error-hits");
  box.appendChild(list);
}

function openDiagError(code) {
  const er = findError(code);
  if (!er) return;
  code = er.code;
  const dict = I18N[state.lang] || I18N.it;
  document.getElementById("diagErrorTitle").textContent = er.code;
  document.getElementById("diagErrorSub").textContent = er.catLabel || "";
  const fields = document.getElementById("diagErrorFields");
  fields.innerHTML = `<div class="component-field"><span class="component-field-value">${er.text}</span></div>`;
  fields.appendChild(buildRelationBlock(
    dict.relation_components_title,
    getErrorComponents(er.code).map(id => ({ code: id, name: displayName(UTENZE[id] || id), onClick: () => goToComponent(id) })),
    dict.relation_no_components,
    "list"
  ));
  buildErrorDiagnosticBlocks(er.code).forEach(b => fields.appendChild(b));
  diagShowView("error");
  diagScrollTop();
  state.detail = { type: "diagerror", id: code };
  scheduleHistorySync();
}

function closeDiagError() {
  diagShowView(state.diagType ? "list" : "start");
  if (state.detail && state.detail.type === "diagerror") {
    state.detail = state.diagType ? { type: "diaglist", id: state.diagType } : null;
  }
  scheduleHistorySync();
}

document.getElementById("diagErrorSearch").addEventListener("input", renderDiagErrorResults);
// "Indietro": torna da dove si è arrivati (Errori, componente, passaggio…)
document.getElementById("diagErrorBackBtn").addEventListener("click", () => {
  if (history.state && history.state.prev) history.back();
  else closeDiagError();
});

document.getElementById("diagListBackBtn").addEventListener("click", () => navBack(closeDiagList));
document.getElementById("diagStepBackBtn").addEventListener("click", () => navBack(closeDiagStep));
document.getElementById("diagTypeRow").addEventListener("click", (e) => {
  const chip = e.target.closest(".filter-chip");
  if (!chip || chip.dataset.diagType === state.diagType) return;
  openDiagList(chip.dataset.diagType);
});


/* ---------------------------------------------------------------------
   TECNICO → COMPONENTI
   Legge da COMPONENTS (id+categoria) unendo UTENZE (nome) e
   SENSOR_DETAILS (cavo/tipo/intro/bullets/dove). Nessun dato duplicato.
   ------------------------------------------------------------------- */
const CAT_LABEL_KEY = {
  magnetici: "cat_magnetici", finecorsa: "cat_finecorsa", laser: "cat_laser",
  potenziometri: "cat_potenziometri", angolari: "cat_angolari", pressione: "cat_pressione",
  comandi: "cat_comandi", motori: "cat_motori", attuatori: "cat_attuatori",
  elettrovalvole: "cat_elettrovalvole", freni: "cat_freni", illuminazione: "cat_illuminazione",
  alimentazione: "cat_alimentazione", segnalazione: "cat_segnalazione",
  comunicazione: "cat_comunicazione", altrisensori: "cat_altrisensori",
  schede: "cat_schede"
};

/* Filtri della lista componenti: raggruppano le categorie fini di
   COMPONENTS.categoria (che restano invariate e continuano a comparire
   come sottotitolo di ogni componente). Per spostare una categoria basta
   cambiarla di gruppo qui. */
const COMPONENT_FILTER_GROUPS = {
  sensori:     { label: "grp_sensori",     cats: ["magnetici", "finecorsa", "laser", "potenziometri", "angolari", "pressione", "altrisensori"] },
  movimento:   { label: "grp_movimento",   cats: ["motori", "attuatori", "elettrovalvole", "freni"] },
  interfaccia: { label: "grp_interfaccia", cats: ["comandi", "illuminazione", "segnalazione"] },
  elettronica: { label: "grp_elettronica", cats: ["schede", "alimentazione", "comunicazione"] }
};
function componentGroupOf(categoria) {
  return Object.keys(COMPONENT_FILTER_GROUPS).find(g => COMPONENT_FILTER_GROUPS[g].cats.includes(categoria)) || null;
}

state.componentCategory = "all";

/* Nomi componenti (UTENZE sono in maiuscolo): mostrati con solo l'iniziale
   maiuscola, lasciando intatte sigle e parole con cifre (DX, SX, ON/OFF,
   LCD, RFID, 10G, 7"). Per tornare al maiuscolo: NAME_SENTENCE_CASE = false. */
const NAME_SENTENCE_CASE = true;
const NAME_KEEP_UPPER = ["DX", "SX", "ON/OFF", "LCD", "RFID", "IMU", "ECU", "CAN", "HMI", "SPARK"];
function displayName(nome) {
  if (!nome || !NAME_SENTENCE_CASE) return nome || "";
  const out = String(nome).split(/(\s+)/).map(tok => {
    const core = tok.replace(/^[(\[]+|[)\],.:;]+$/g, "");
    if (NAME_KEEP_UPPER.includes(core) || /\d/.test(core)) return tok;
    return tok.toLowerCase();
  }).join("");
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function renderComponents(filterText) {
  const container = document.getElementById("componentsContainer");
  if (!container || typeof COMPONENTS === "undefined") return;
  const dict = I18N[state.lang] || I18N.it;
  const query = (filterText || "").trim().toLowerCase();

  const items = COMPONENTS.filter(c => {
    if (state.componentCategory !== "all" && componentGroupOf(c.categoria) !== state.componentCategory) return false;
    if (query === "") return true;
    const nome = (UTENZE[c.id] || "").toLowerCase();
    const det = SENSOR_DETAILS[c.id] || {};
    const grp = COMPONENT_FILTER_GROUPS[componentGroupOf(c.categoria)];
    const catLabel = ((dict[CAT_LABEL_KEY[c.categoria]] || c.categoria) + " " + (grp ? (dict[grp.label] || "") : "")).toLowerCase();
    const haystack = [c.id, nome, det.tipo || "", det.cavo || "", det.cablato || "", det.modello || "", det.codice || "", det.dove || "", det.codiceScheda || "", catLabel].join(" ").toLowerCase();
    return haystack.includes(query);
  });

  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state">${dict.empty_state}</div>`;
    return;
  }

  /* Elenco unico per gruppo (stesso stile di Errori e Parametri):
     "R_1 — Reed magnetico sfera", sotto la categoria (+ badge configurazione). */
  container.innerHTML = "";
  Object.keys(COMPONENT_FILTER_GROUPS).forEach(g => {
    const group = items.filter(c => componentGroupOf(c.categoria) === g);
    if (group.length === 0) return;

    const title = document.createElement("h4");
    title.className = "error-section-title";
    title.textContent = tr(COMPONENT_FILTER_GROUPS[g].label);
    container.appendChild(title);

    const block = document.createElement("div");
    block.className = "code-list";
    container.appendChild(block);

    group.forEach(c => {
      const nome = displayName(UTENZE[c.id] || c.id);
      const det = SENSOR_DETAILS[c.id] || {};
      const catLabel = dict[CAT_LABEL_KEY[c.categoria]] || c.categoria;
      const sub = det.badge ? `${catLabel} · ${det.badge}` : catLabel;
      const row = document.createElement("button");
      row.type = "button";
      row.className = "list-row";
      row.dataset.componentId = c.id;
      row.innerHTML = `
        <span class="param-q-left">
          <span class="row-title"><span class="row-code">${escapeHtml(c.id)}</span> — ${escapeHtml(nome)}</span>
          <span class="row-sub">${escapeHtml(sub)}</span>
        </span>
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
      `;
      row.addEventListener("click", () => openComponentDetail(c.id));
      block.appendChild(row);
    });
  });
  /* Componenti senza gruppo (categoria non mappata): in fondo, senza titolo. */
  const orphans = items.filter(c => !componentGroupOf(c.categoria));
  if (orphans.length) console.warn("Componenti senza gruppo filtro:", orphans.map(c => c.id));
}

/* Trova la prima occorrenza di un componente tra gli hotspot della mappa.
   Associazione SOLO per ID identico (nessuna interpretazione/somiglianza). */
function findComponentHotspot(id) {
  for (let vi = 0; vi < MAP_VIEWS.length; vi++) {
    const hi = MAP_VIEWS[vi].hotspots.findIndex(h => h.id === id);
    if (hi !== -1) return { viewIndex: vi, hotspotIndex: hi };
  }
  return null;
}

function goToComponentOnMap(id) {
  const loc = findComponentHotspot(id);
  if (!loc) return;
  switchSimMode("map");
  state.mapViewIndex = loc.viewIndex;
  renderMapView();
  const hotspotBtn = document.getElementById("mapHotspots").children[loc.hotspotIndex];
  if (hotspotBtn) {
    hotspotBtn.click();
    hotspotBtn.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* Colori dei fili (sigle IEC 60757 usate nello schema elettrico). */
const WIRE_COLORS = {
  BK: "#1f1f1f", BN: "#8a5a2b", BU: "#1f6fd1", WH: "#ffffff", GY: "#9aa0a6", RD: "#d93025",
  YE: "#f2c200", GN: "#2e9d4a", OG: "#f28c1b", PK: "#f48fb1", VT: "#8e44ad"
};
function wireSwatch(code) {
  const parts = String(code || "").split("/").map(c => WIRE_COLORS[c]).filter(Boolean);
  const bg = parts.length > 1 ? `linear-gradient(90deg, ${parts[0]} 50%, ${parts[1]} 50%)` : (parts[0] || "transparent");
  return `<span class="cd-wire"><span class="cd-wire-dot" style="background:${bg}"></span>${escapeHtml(code || "")}</span>`;
}

function openComponentDetail(id) {
  const comp = COMPONENTS.find(c => c.id === id);
  if (!comp) return;
  const dict = I18N[state.lang] || I18N.it;
  const nome = UTENZE[id] || id;
  const det = SENSOR_DETAILS[id] || {};
  const catLabel = dict[CAT_LABEL_KEY[comp.categoria]] || comp.categoria;

  const t = k => dict[k] || I18N.it[k] || k;

  // Intestazione: sigla grande + nome, sotto i badge (tipo, configurazione)
  document.getElementById("componentDetailTitle").innerHTML =
    `<span class="cd-id">${escapeHtml(id)}</span><span class="cd-name">${escapeHtml(displayName(nome))}</span>`;
  // Se il tipo è generico ("Analogico") lo si affianca al tipo di sensore
  const TIPO_PREFIX = { angolari: "Sensore angolare", pressione: "Sensore di pressione" };
  let sub = det.tipo ? det.tipo.replace(/\s+/g, " ").trim() : catLabel;
  if (det.tipo && sub.toLowerCase() === "analogico" && TIPO_PREFIX[comp.categoria]) sub = TIPO_PREFIX[comp.categoria] + " · " + sub;
  let badges = `<span class="cd-badge">${escapeHtml(sub)}</span>`;
  if (det.badge) badges += `<span class="cd-badge ok">${escapeHtml(det.badge)}</span>`;
  document.getElementById("componentDetailSub").innerHTML = `<span class="cd-badges">${badges}</span>`;

  const fields = document.getElementById("componentDetailFields");
  fields.innerHTML = "";

  // ---- Scheda rapida: modello, codice, cablato, cavo, scheda + funzione ----
  // Collegato al cavo: cablaggio principale a cui si collega il componente
  //   (da `collegamenti`, con il connettore Xnn sotto); senza `collegamenti`
  //   si mostra `cavo` così com'è.
  // Cablato / prolunga: cablato o prolunga propria del componente (`cablato`).
  // Collegato a: `dove` così com'è ("Scheda Rostro - DIS0018007").
  const cavoStr = (det.cavo || "").trim();
  const parenMatch = cavoStr.match(/\(([^)]+)\)/);
  const codiceInterno = det.codice || (parenMatch ? parenMatch[1].trim() : "");
  const collegato = (det.dove || "").trim();
  const colls = det.collegamenti || [];
  let cavoHtml = "";
  if (colls.length) {
    cavoHtml = colls.map(c =>
      `<span class="cd-cable"><span class="cd-cable-name">${escapeHtml(c.cavo)}</span><span class="cd-cable-conn">${escapeHtml(c.connettore)}</span></span>`).join("");
  } else if (cavoStr) {
    cavoHtml = escapeHtml(cavoStr);
  }
  const facts = [];
  if (det.codiceScheda) facts.push({ k: t("comp_fact_codice_scheda"), v: escapeHtml(det.codiceScheda), wide: true });
  if (det.modello) facts.push({ k: t("comp_fact_modello"), v: det.modello, wide: true });
  if (codiceInterno) facts.push({ k: t("comp_fact_codice_interno"), v: escapeHtml(codiceInterno), wide: true });
  if (det.cablato) facts.push({ k: t("comp_fact_cablato"), v: escapeHtml(det.cablato), wide: true });
  if (cavoHtml) facts.push({ k: t("component_field_codice"), v: cavoHtml, wide: true });
  if (collegato) facts.push({ k: t("comp_fact_collegato"), v: escapeHtml(collegato), wide: true });

  if (facts.length || det.intro) {
    const card = document.createElement("div");
    card.className = "cd-card";
    let h = "";
    if (facts.length) {
      h += `<div class="cd-facts">` + facts.map(f =>
        `<div class="cd-fact${f.wide ? " wide" : ""}"><span class="cd-k">${f.k}</span><span class="cd-v">${f.v}</span></div>`).join("") + `</div>`;
    }
    if (det.intro) h += `<div class="cd-func${facts.length ? "" : " solo"}">${det.intro}</div>`;
    card.innerHTML = h;
    fields.appendChild(card);
  }

  // ---- Schede: Configura | Ciclo | Errori | Doc (solo quelle con contenuto) ----
  const tabs = [];

  // Configura
  if (det.configurazione && det.configurazione.length) {
    const p = document.createElement("div");
    let h = `<span class="cd-sec">${t("comp_config_title")}</span><div class="cd-card">`;
    det.configurazione.forEach(c => {
      if (typeof c === "string") { h += `<div class="cd-step"><div class="cd-step-body">${c}</div></div>`; return; }
      const leds = (c.led || []).map(l => {
        const col = l.colore === "verde" ? "g" : l.colore === "giallo" ? "y" : "off";
        const cls = l.stato === "spento" ? "off" : col + (l.stato === "lampeggia" ? " blink" : "");
        return `<span class="cd-led"><span class="cd-dot ${cls}"></span>${l.colore} ${l.stato}</span>`;
      }).join("");
      h += `<div class="cd-step">
        ${c.passo ? `<span class="cd-step-letter">${escapeHtml(c.passo)}</span>` : ""}
        <div class="cd-step-body">
          <span class="cd-step-title">${c.titolo || ""}</span>
          <span class="cd-step-val">${c.valore || ""}</span>
          ${leds ? `<span class="cd-leds">${leds}</span>` : ""}
        </div></div>`;
    });
    h += `</div>`;
    if (det.configurazioneNota) h += `<div class="cd-warn">${det.configurazioneNota}</div>`;
    p.innerHTML = h;
    tabs.push({ key: "cfg", label: t("comp_tab_config"), panel: p });
  }

  // Ciclo: passaggi di carico/scarico + dettagli logica + parametri
  const steps = getComponentSequenceSteps(id);
  const params = getComponentParams(id);
  const hasBullets = det.bullets && det.bullets.length;
  if (steps.length || hasBullets || params.length) {
    const p = document.createElement("div");
    if (steps.length) {
      const sec = document.createElement("span");
      sec.className = "cd-sec"; sec.textContent = t("comp_cycle_title");
      p.appendChild(sec);
      const card = document.createElement("div");
      card.className = "cd-card cd-flow";
      steps.forEach(st => {
        const r = (det.cicloRiassunto || {})[st.id];
        const row = document.createElement("button");
        row.type = "button";
        row.className = "cd-flow-row";
        row.innerHTML = `
          <span class="cd-phase ${st.tipo}">${st.tipo === "carico" ? t("sequence_carico") : t("sequence_scarico")}<br>${t("comp_step_short")} ${st.numero}</span>
          <span class="cd-flow-text">
            <span class="cd-flow-what${r ? "" : " clamp"}">${r ? r.cosa : st.descrizione}</span>
            ${r && r.dettaglio ? `<span class="cd-flow-why">${r.dettaglio}</span>` : ""}
          </span>
          <span class="cd-go">›</span>`;
        row.addEventListener("click", () => goToSequenceStep(st.id));
        card.appendChild(row);
      });
      p.appendChild(card);
    }
    if (hasBullets) {
      const card = document.createElement("div");
      card.className = "cd-card";
      const list = `<ul class="cd-list">${det.bullets.map(b => `<li>${b}</li>`).join("")}</ul>`;
      card.innerHTML = steps.length
        ? `<details class="cd-details"><summary>${t("comp_logic_details")}</summary>${list}</details>`
        : `<span class="cd-sec inner">${t("component_field_logica")}</span>${list}`;
      p.appendChild(card);
    }
    if (params.length) {
      p.appendChild(buildRelationBlock(
        t("relation_params_title"),
        params.map(name => ({ label: name, onClick: () => goToParameter(name) })),
        "", "chips"
      ));
    }
    tabs.push({ key: "cycle", label: t("comp_tab_cycle"), panel: p });
  }

  // Errori: codice + descrizione, tocco → apre l'errore
  const errCodes = getComponentErrors(id);
  if (errCodes.length) {
    const p = document.createElement("div");
    const sec = document.createElement("span");
    sec.className = "cd-sec"; sec.textContent = t("comp_errors_title").replace("{id}", id);
    p.appendChild(sec);
    const card = document.createElement("div");
    card.className = "cd-card";
    errCodes.forEach(code => {
      const er = findError(code) || {};
      const row = document.createElement("button");
      row.type = "button";
      row.className = "cd-err";
      row.innerHTML = `<span class="cd-err-code">${escapeHtml(code)}</span><span class="cd-err-txt">${er.text || ""}</span><span class="cd-go">›</span>`;
      row.addEventListener("click", () => goToError(code));
      card.appendChild(row);
    });
    p.appendChild(card);
    tabs.push({ key: "err", label: t("comp_tab_errors"), count: errCodes.length, panel: p });
  }

  // Pin: un riquadro per ogni connettore (pin, filo, pin scheda, segnale)
  if (colls.some(c => c.pin && c.pin.length)) {
    const p = document.createElement("div");
    let h = `<span class="cd-sec">${t("comp_pin_title")}</span>`;
    colls.forEach(c => {
      if (!c.pin || !c.pin.length) return;
      const hasSig = c.pin.some(r => r[3]);
      h += `<div class="cd-card cd-pins">
        <div class="cd-pins-head"><span class="cd-pins-conn">${escapeHtml(c.connettore)}</span><span class="cd-pins-cable">${escapeHtml(c.cavo)}</span></div>
        <table class="cd-pin-table"><thead><tr>
          <th>${t("comp_pin_h_pin")}</th><th>${t("comp_pin_h_filo")}</th><th>${t("comp_pin_h_scheda")}</th>${hasSig ? `<th>${t("comp_pin_h_segnale")}</th>` : ""}
        </tr></thead><tbody>` +
        c.pin.map(r => `<tr>
          <td class="cd-pin-n">${escapeHtml(r[0])}</td>
          <td>${wireSwatch(r[1])}</td>
          <td><span class="cd-pin-to">${escapeHtml(r[2])}</span>${r[4] ? `<span class="cd-pin-note">${escapeHtml(r[4])}</span>` : ""}</td>
          ${hasSig ? `<td class="cd-pin-sig">${escapeHtml(r[3] || "")}</td>` : ""}
        </tr>`).join("") +
        `</tbody></table></div>`;
    });
    h += `<p class="cd-pin-foot">${t("comp_pin_note")}</p>`;
    p.innerHTML = h;
    tabs.push({ key: "pin", label: t("comp_tab_pin"), panel: p });
  }

  // Doc: schede tecniche allegate (assets/docs/componenti)
  if (det.allegati && det.allegati.length) {
    const p = document.createElement("div");
    let h = `<span class="cd-sec">${t("comp_docs_title")}</span>`;
    det.allegati.forEach(a => {
      h += `
      <a class="doc-row" href="${escapeHtml(a.url)}" target="_blank" rel="noopener" style="text-decoration:none;margin-bottom:8px;">
        <span class="doc-icon">${DOC_ICON_SVG}</span>
        <span class="doc-meta"><span class="doc-title">${escapeHtml(a.title)}</span><br><span class="doc-type">${escapeHtml(a.type || "PDF")}</span></span>
        <span class="doc-action">${escapeHtml(t("maint_open"))}</span>
      </a>`;
    });
    p.innerHTML = h;
    tabs.push({ key: "doc", label: t("comp_tab_docs"), count: det.allegati.length, panel: p });
  }

  if (tabs.length === 1) {
    // Una sola scheda: niente barra, il contenuto si mostra direttamente
    tabs[0].panel.className = "cd-panel on";
    fields.appendChild(tabs[0].panel);
  } else if (tabs.length) {
    const bar = document.createElement("div");
    bar.className = "cd-tabs";
    bar.setAttribute("role", "tablist");
    const panels = document.createElement("div");
    tabs.forEach((tb, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cd-tab" + (i === 0 ? " on" : "");
      b.setAttribute("role", "tab");
      b.innerHTML = escapeHtml(tb.label) + (tb.count ? `<span class="cd-n">${tb.count}</span>` : "");
      tb.panel.className = "cd-panel" + (i === 0 ? " on" : "");
      b.addEventListener("click", () => {
        bar.querySelectorAll(".cd-tab").forEach(x => x.classList.toggle("on", x === b));
        panels.querySelectorAll(".cd-panel").forEach(x => x.classList.toggle("on", x === tb.panel));
      });
      bar.appendChild(b);
      panels.appendChild(tb.panel);
    });
    fields.appendChild(bar);
    fields.appendChild(panels);
  }

  if (!fields.children.length) fields.innerHTML = `<div class="empty-state">${dict.component_no_details}</div>`;

  const mapLinkWrap = document.getElementById("componentMapLinkWrap");
  if (findComponentHotspot(id)) {
    mapLinkWrap.style.display = "block";
    mapLinkWrap.querySelector("#componentMapLinkBtn").onclick = () => goToComponentOnMap(id);
  } else {
    mapLinkWrap.style.display = "none";
  }
  if (typeof issuesRenderComponentBlock === "function") issuesRenderComponentBlock(id);

  document.getElementById("componentsListView").style.display = "none";
  document.getElementById("componentDetailView").style.display = "block";
  state.detail = { type: "component", id: id };
  updateCompSubSwitch();
  scheduleHistorySync();
}

/* "Utilizzo nella logica": passaggi di Carico/Scarico in cui compare il
   componente, raggruppati per tipo. Il clic apre il passaggio nella
   Logica di funzionamento (stessa UI di sempre). */
function buildSequenceUsageBlock(id) {
  const dict = I18N[state.lang] || I18N.it;
  const steps = getComponentSequenceSteps(id);
  const block = document.createElement("div");
  block.className = "relation-block";

  const label = document.createElement("span");
  label.className = "relation-label";
  label.textContent = dict.relation_sequence_title;
  block.appendChild(label);

  if (steps.length === 0) {
    const none = document.createElement("span");
    none.className = "relation-none";
    none.textContent = dict.relation_no_sequence;
    block.appendChild(none);
    return block;
  }

  [["carico", dict.sequence_carico], ["scarico", dict.sequence_scarico]].forEach(([tipo, tipoLabel]) => {
    const group = steps.filter(st => st.tipo === tipo);
    if (group.length === 0) return;
    const head = document.createElement("span");
    head.className = "relation-group-title";
    head.textContent = tipoLabel;
    block.appendChild(head);

    const list = document.createElement("div");
    list.className = "relation-list";
    group.forEach(st => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "relation-link relation-step";
      btn.innerHTML = `<span class="relation-step-num">${dict.sequence_step_label} ${st.numero}</span><span class="relation-step-desc">${st.descrizione}</span>`;
      btn.addEventListener("click", (e) => { e.stopPropagation(); goToSequenceStep(st.id); });
      list.appendChild(btn);
    });
    block.appendChild(list);
  });
  return block;
}

function closeComponentDetail() {
  document.getElementById("componentDetailView").style.display = "none";
  document.getElementById("componentsListView").style.display = "block";
  if (state.detail && state.detail.type === "component") state.detail = null;
  updateCompSubSwitch();
  scheduleHistorySync();
}

document.getElementById("componentBackBtn").addEventListener("click", () => navBack(closeComponentDetail));


document.getElementById("componentFilterRow").addEventListener("click", (e) => {
  const chip = e.target.closest(".filter-chip");
  if (!chip) return;
  state.componentCategory = chip.dataset.cat;
  document.querySelectorAll("#componentFilterRow .filter-chip").forEach(c => c.classList.toggle("active", c === chip));
  renderComponents();
});

/* ---------------------------------------------------------------------
   RICERCA GLOBALE (errori + parametri)
   ------------------------------------------------------------------- */
(function setupGlobalSearch() {
  const input = document.getElementById("globalSearch");
  const results = document.getElementById("globalSearchResults");

  function closeResults() {
    results.style.display = "none";
    results.innerHTML = "";
  }

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    if (query === "") { closeResults(); return; }

    const dict = I18N[state.lang] || I18N.it;
    const errorMatches = activeErrors().filter(er => errorMatchesQuery(er, query)).slice(0, 8);
    const paramMatches = PARAMETERS.filter(pr =>
      pr.name.toLowerCase().includes(query)
    ).slice(0, 8);
    // Componenti (sostituisce la ricerca che c'era dentro Componenti):
    // stessi campi di prima — ID, nome, codice cavo, tipo, categoria
    const componentMatches = (typeof COMPONENTS === "undefined" ? [] : COMPONENTS).filter(c => {
      const det = SENSOR_DETAILS[c.id] || {};
      const catLabel = dict[CAT_LABEL_KEY[c.categoria]] || c.categoria;
      return [c.id, UTENZE[c.id] || "", det.tipo || "", det.cavo || "", det.cablato || "", det.codice || "", det.dove || "", det.codiceScheda || "", catLabel].join(" ").toLowerCase().includes(query);
    }).slice(0, 8);

    if (errorMatches.length === 0 && paramMatches.length === 0 && componentMatches.length === 0) {
      results.innerHTML = `<div class="gsr-empty">${dict.global_search_no_results || "Nessun risultato"}</div>`;
      results.style.display = "block";
      return;
    }

    let html = "";
    errorMatches.forEach(er => {
      html += `
        <button class="gsr-item" data-gsr-type="error" data-gsr-key="${er.code}">
          <span class="gsr-tag error">${dict.global_search_error_tag || "Errore"}</span>
          <span class="gsr-title">${er.code}</span>
          <span class="gsr-snippet">${er.text}</span>
        </button>`;
    });
    paramMatches.forEach(pr => {
      html += `
        <button class="gsr-item" data-gsr-type="param" data-gsr-key="${pr.name}">
          <span class="gsr-tag param">${dict.global_search_param_tag || "Parametro"}</span>
          <span class="gsr-title">${pr.name}</span>
          <span class="gsr-snippet">Default ${pr.default} ${pr.unit}</span>
        </button>`;
    });
    componentMatches.forEach(c => {
      html += `
        <button class="gsr-item" data-gsr-type="component" data-gsr-key="${c.id}">
          <span class="gsr-tag component">${dict.global_search_component_tag || "Componente"}</span>
          <span class="gsr-title">${c.id}</span>
          <span class="gsr-snippet">${escapeHtml(displayName(UTENZE[c.id] || ""))}</span>
        </button>`;
    });
    results.innerHTML = html;
    results.style.display = "block";

    results.querySelectorAll(".gsr-item").forEach(btn => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.gsrType;
        const key = btn.dataset.gsrKey;
        closeResults();
        input.value = "";
        if (type === "param") goToParameter(key);
        else if (type === "error") goToError(key);
        else if (type === "component") goToComponent(key);
      });
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#globalSearchBox")) closeResults();
  });
})();

function renderMapViewSwitch() {
  const el = document.getElementById("mapViewSwitch");
  el.innerHTML = "";
  MAP_VIEWS.forEach((v, i) => {
    const btn = document.createElement("button");
    btn.className = "map-view-pill" + (i === state.mapViewIndex ? " active" : "");
    btn.textContent = v.label;
    btn.addEventListener("click", () => {
      state.mapViewIndex = i;
      renderMapView();
    });
    el.appendChild(btn);
  });
}

const mapTransform = { scale: 1, tx: 0, ty: 0 };

function applyMapTransform() {
  const canvas = document.getElementById("mapCanvas");
  canvas.style.transform = `translate(${mapTransform.tx}px, ${mapTransform.ty}px) scale(${mapTransform.scale})`;
}

function resetMapTransform() {
  mapTransform.scale = 1;
  mapTransform.tx = 0;
  mapTransform.ty = 0;
  applyMapTransform();
}

function renderMapView() {
  renderMapViewSwitch();
  const view = MAP_VIEWS[state.mapViewIndex];
  const img = document.getElementById("mapImage");
  img.src = view.image;
  img.alt = view.label;
  resetMapTransform();
  document.getElementById("mapAnswer").style.display = "none";

  const hotspotsEl = document.getElementById("mapHotspots");
  hotspotsEl.innerHTML = "";
  view.hotspots.forEach((h, i) => {
    const btn = document.createElement("button");
    btn.className = "map-hotspot";
    btn.style.left = h.x + "%";
    btn.style.top = h.y + "%";
    btn.innerHTML = `<span class="map-hotspot-code">${h.id}</span>`;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      document.querySelectorAll(".map-hotspot").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const answer = document.getElementById("mapAnswer");
      const meaning = displayName(UTENZE[h.id] || "");
      const details = (typeof SENSOR_DETAILS !== "undefined") ? SENSOR_DETAILS[h.id] : null;

      let extraHtml = "";
      if (details) {
        const bulletsHtml = (details.bullets && details.bullets.length)
          ? `<ul class="map-answer-bullets">${details.bullets.map(b => `<li>${b}</li>`).join("")}</ul>`
          : "";
        extraHtml = `
          <div class="map-answer-extra">
            <div class="map-answer-tags">
              ${details.tipo ? `<span class="map-answer-tag">${details.tipo}</span>` : ""}
              ${details.cavo ? `<span class="map-answer-tag ghost">${details.cavo}</span>` : ""}
            </div>
            ${details.intro ? `<p class="map-answer-intro">${details.intro}</p>` : ""}
            ${bulletsHtml}
            ${details.dove ? `<p class="map-answer-dove"><strong>Dov'è collegato:</strong> ${details.dove}</p>` : ""}
          </div>
        `;
      }

      const isComponent = (typeof COMPONENTS !== "undefined") && COMPONENTS.some(c => c.id === h.id);
      const openCompBtnHtml = isComponent
        ? `<button type="button" class="map-link-btn" id="openComponentBtn" style="margin-top:10px;">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01"/></svg>
             <span data-i18n="open_component">Apri componente</span>
           </button>`
        : "";

      answer.innerHTML = `
        <div class="map-answer-head">
          <span class="map-answer-code">${h.id}</span>
          <span class="map-answer-text">${meaning || "Descrizione non ancora disponibile."}</span>
        </div>
        ${extraHtml}
        ${openCompBtnHtml}
      `;
      answer.style.display = "block";
      if (typeof issuesDecorateMapAnswer === "function") issuesDecorateMapAnswer(answer, h.id);
      if (isComponent) {
        document.getElementById("openComponentBtn").addEventListener("click", () => {
          switchSimMode("components");
          openComponentDetail(h.id);
        });
      }
    });
    hotspotsEl.appendChild(btn);
  });
  if (typeof issuesMarkMapHotspots === "function") issuesMarkMapHotspots();
}

/* -- Pan (drag) e zoom (rotellina / pinch) -- */
(function setupMapPanZoom() {
  const viewport = document.getElementById("mapViewport");
  const pointers = new Map();
  let dragging = false;
  let startX = 0, startY = 0, startTx = 0, startTy = 0;
  let pinchStartDist = 0, pinchStartScale = 1;

  function clampScale(s) { return Math.min(4, Math.max(1, s)); }

  viewport.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".map-hotspot")) return;
    viewport.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragging = true;
      startX = e.clientX; startY = e.clientY;
      startTx = mapTransform.tx; startTy = mapTransform.ty;
    } else if (pointers.size === 2) {
      dragging = false;
      const pts = Array.from(pointers.values());
      pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartScale = mapTransform.scale;
    }
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStartDist > 0) {
        mapTransform.scale = clampScale(pinchStartScale * (dist / pinchStartDist));
        applyMapTransform();
      }
    } else if (dragging && pointers.size === 1) {
      mapTransform.tx = startTx + (e.clientX - startX);
      mapTransform.ty = startTy + (e.clientY - startY);
      applyMapTransform();
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStartDist = 0;
    if (pointers.size === 0) dragging = false;
  }
  viewport.addEventListener("pointerup", endPointer);
  viewport.addEventListener("pointercancel", endPointer);
  viewport.addEventListener("pointerleave", endPointer);

  viewport.addEventListener("wheel", (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    mapTransform.scale = clampScale(mapTransform.scale + delta);
    applyMapTransform();
  }, { passive: false });

  viewport.addEventListener("dblclick", () => resetMapTransform());

  document.getElementById("mapZoomIn").addEventListener("click", () => {
    mapTransform.scale = clampScale(mapTransform.scale + 0.4);
    applyMapTransform();
  });
  document.getElementById("mapZoomOut").addEventListener("click", () => {
    mapTransform.scale = clampScale(mapTransform.scale - 0.4);
    applyMapTransform();
  });
  document.getElementById("mapZoomReset").addEventListener("click", resetMapTransform);
})();

function renderDevice() {
  const screen = document.getElementById("deviceScreen");
  const dict = I18N[state.lang] || I18N.it;

  if (state.simScreen === "boot") {
    const now = new Date();
    const time = now.toLocaleTimeString("it-IT");
    const date = now.toLocaleDateString("it-IT");
    const versions = SIMULATOR_BOOT_INFO.map(v => `<div><span class="v-label">${v.label}</span>${v.value}</div>`).join("");
    screen.innerHTML = `
      <div class="sim-boot" id="simBootTap">
        <div>
          <div class="sim-clock">${time}</div>
          <div class="sim-date">${date}</div>
        </div>
        <div class="sim-versions">${versions}</div>
        <div class="sim-tap-hint">${dict.sim_tap_to_start || "Tocca lo schermo per iniziare"}</div>
      </div>
    `;
    document.getElementById("simBootTap").addEventListener("click", () => {
      state.simScreen = "menu";
      renderDevice();
    });
    return;
  }

  if (state.simScreen === "menu") {
    const row1 = SIMULATOR_MENU.slice(0, 4).map(simIconButton).join("");
    const row2 = SIMULATOR_MENU.slice(4).map(simIconButton).join("");
    screen.innerHTML = `
      <div class="sim-info" style="flex-direction:column;gap:6px;">
        <p style="color:#7fd6ff;font-family:'Poppins',sans-serif;font-weight:600;">SPARK — MENU</p>
      </div>
      <div class="sim-icon-rows">
        <div class="sim-icon-row">${row1}</div>
        <div class="sim-icon-row" style="grid-template-columns:repeat(5,1fr);">${row2}</div>
      </div>
    `;
    bindSimIcons();
    return;
  }

  if (state.simScreen === "motors") {
    renderSimCategory(state.simMotorSide, true);
    return;
  }

  if (state.simScreen === "category") {
    renderSimCategory(state.simCategory, false);
    return;
  }

  if (state.simScreen === "info") {
    const entry = MENU_LEGEND.find(e => e.id === state.simInfoId);
    screen.innerHTML = `
      <div class="sim-screen-title">${entry ? entry.label : ""}</div>
      <div class="sim-info"><p>${entry ? entry.meaning : ""}</p></div>
      <div class="sim-single-back">
        <button class="sim-icon-btn${SIMULATOR_ICON_IMAGES && SIMULATOR_ICON_IMAGES.back ? " has-img" : ""}" data-sim-action="menu">${simIconMarkup("back")}</button>
      </div>
    `;
    bindSimIcons();
    return;
  }

  if (state.simScreen === "paramscreen") {
    renderSimParamScreen();
    return;
  }
}

function renderSimParamScreen() {
  const screen = document.getElementById("deviceScreen");
  const page = state.simParamPage || 1;
  const names = PARAM_PAGES[page] || [];

  const rows = names.map(name => {
    const pr = PARAMETERS.find(p => p.name === name);
    const shortDesc = PARAM_SHORT_DESC[name] || "";
    const fullDescHtml = pr ? renderParamDesc(pr.desc).replace(/class="param-p"/g, 'class="sim-param-p"').replace(/class="param-ul"/g, 'class="sim-param-ul"').replace(/class="param-formula"/g, 'class="sim-param-formula"').replace(/class="param-figure"/g, 'class="sim-param-figure"') : "<p class=\"sim-param-p\">Nessuna descrizione tecnica dettagliata associata a questa voce.</p>";
    const hasSpecs = pr && (pr.default !== null || pr.min !== null || pr.max !== null);
    return `
      <div class="sim-row" data-sim-row="${name}">
        <div class="sim-row-main">
          <div class="sim-row-left" style="flex-direction:column;align-items:flex-start;gap:2px;">
            <span class="sim-row-code">${name}</span>
            ${shortDesc ? `<span class="sim-param-caption">${shortDesc}</span>` : ""}
          </div>
          <svg class="sim-row-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </div>
        <div class="sim-row-answer">
          ${fullDescHtml}
          ${hasSpecs ? `
          <div class="sim-row-specs">
            <div class="sim-spec"><span class="spec-label">Default</span><span class="spec-value">${pr.default ?? "—"}</span></div>
            <div class="sim-spec"><span class="spec-label">Min</span><span class="spec-value">${pr.min ?? "—"}</span></div>
            <div class="sim-spec"><span class="spec-label">Max</span><span class="spec-value">${pr.max ?? "—"}</span></div>
          </div>` : ""}
        </div>
      </div>
    `;
  }).join("");

  screen.innerHTML = `
    <div class="sim-screen-title">PARAMETRI</div>
    <div class="sim-side-switch">
      <button class="sim-side-pill ${page === 1 ? "active" : ""}" data-sim-param-page="1">Pagina 1</button>
      <button class="sim-side-pill ${page === 2 ? "active" : ""}" data-sim-param-page="2">Pagina 2</button>
    </div>
    <div class="sim-data-list">${rows}</div>
    <div class="sim-single-back">
      <button class="sim-icon-btn${SIMULATOR_ICON_IMAGES && SIMULATOR_ICON_IMAGES.back ? " has-img" : ""}" data-sim-action="menu">${simIconMarkup("back")}</button>
    </div>
  `;

  bindAccordion(screen);
  bindSimIcons();
  screen.querySelectorAll("[data-sim-param-page]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.simParamPage = parseInt(btn.dataset.simParamPage, 10);
      renderDevice();
    });
  });
}

function bindAccordion(container, rowSelector, headerSelector) {
  rowSelector = rowSelector || ".sim-row";
  headerSelector = headerSelector || ".sim-row-main";
  const rows = container.querySelectorAll(rowSelector);
  rows.forEach(row => {
    row.querySelector(headerSelector).addEventListener("click", () => {
      const wasOpen = row.classList.contains("open");
      rows.forEach(r => r.classList.remove("open"));
      if (!wasOpen) row.classList.add("open");
    });
  });
}

function simRowHtml(item) {
  return `
    <div class="sim-row" data-sim-row="${item.id}">
      <div class="sim-row-main">
        <div class="sim-row-left">
          <span class="sim-row-code">${item.label}</span>
          ${item.unit ? `<span class="sim-row-unit">${item.unit}</span>` : ""}
        </div>
        <svg class="sim-row-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </div>
      <div class="sim-row-answer">
        <div class="sim-row-meaning">${item.meaning}</div>
        <div class="sim-row-specs">
          <div class="sim-spec"><span class="spec-label">Unità</span><span class="spec-value">${item.unit || "—"}</span></div>
          <div class="sim-spec"><span class="spec-label">Min</span><span class="spec-value">${item.min !== null && item.min !== undefined ? item.min : "—"}</span></div>
          <div class="sim-spec"><span class="spec-label">Max</span><span class="spec-value">${item.max !== null && item.max !== undefined ? item.max : "—"}</span></div>
        </div>
      </div>
    </div>
  `;
}

function renderSimCategory(categoryId, isMotors) {
  const screen = document.getElementById("deviceScreen");
  const dict = I18N[state.lang] || I18N.it;
  const cat = LEGEND_CATEGORIES.find(c => c.id === categoryId);
  const items = MENU_LEGEND.filter(e => e.category === categoryId && matchesFw(e.fw));

  const sideSwitch = isMotors ? `
    <div class="sim-side-switch">
      <button class="sim-side-pill ${state.simMotorSide === "motori-sx" ? "active" : ""}" data-sim-side="motori-sx">${(dict.sim_side_left || "SX")}</button>
      <button class="sim-side-pill ${state.simMotorSide === "motori-dx" ? "active" : ""}" data-sim-side="motori-dx">${(dict.sim_side_right || "DX")}</button>
    </div>` : "";

  let listHtml;
  if (cat && cat.splitAfter && items.length) {
    const splitIdx = items.findIndex(it => it.id === cat.splitAfter);
    const leftItems = splitIdx >= 0 ? items.slice(0, splitIdx + 1) : items;
    const rightItems = splitIdx >= 0 ? items.slice(splitIdx + 1) : [];
    listHtml = `
      <div class="sim-data-columns">
        <div class="sim-data-col">${leftItems.map(simRowHtml).join("")}</div>
        <div class="sim-data-col">${rightItems.map(simRowHtml).join("")}</div>
      </div>
    `;
  } else if (items.length) {
    listHtml = `<div class="sim-data-list">${items.map(simRowHtml).join("")}</div>`;
  } else {
    listHtml = `<div class="sim-info"><p>${dict.empty_state}</p></div>`;
  }

  screen.innerHTML = `
    <div class="sim-screen-title">${cat ? cat.label : ""}</div>
    ${sideSwitch}
    ${listHtml}
    <div class="sim-single-back">
      <button class="sim-icon-btn${SIMULATOR_ICON_IMAGES && SIMULATOR_ICON_IMAGES.back ? " has-img" : ""}" data-sim-action="menu">${simIconMarkup("back")}</button>
    </div>
  `;

  bindAccordion(screen);
  bindSimIcons();
  if (isMotors) {
    screen.querySelectorAll("[data-sim-side]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.simMotorSide = btn.dataset.simSide;
        renderDevice();
      });
    });
  }
}

function bindSimIcons() {
  document.querySelectorAll("[data-sim-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.simAction;
      if (action === "menu") {
        state.simScreen = "menu";
        renderDevice();
        return;
      }
      const item = SIMULATOR_MENU.find(m => m.id === action);
      if (!item) return;
      if (item.kind === "category") {
        state.simScreen = "category";
        state.simCategory = item.category;
      } else if (item.kind === "motors") {
        state.simScreen = "motors";
      } else if (item.kind === "info") {
        state.simScreen = "info";
        state.simInfoId = item.legendId;
      } else if (item.kind === "paramscreen") {
        state.simScreen = "paramscreen";
        state.simParamPage = 1;
      } else if (item.kind === "action") {
        state.simScreen = item.action;
      }
      renderDevice();
    });
  });
}
function init() {
  applyI18n();
  renderFwSwitch();
  renderAccessLevels();
  updateSimulatorAvailability();
  renderMaintenance();
  renderProcedures();
  renderDocuments();
  renderComponents();
  renderSequence();
  renderDevice();
  renderMapView();
  if (typeof issuesInit === "function") issuesInit();

  // Ricarica della pagina o ritorno dal form: ripristina la pagina in cui si era
  if (history.state && history.state.route) {
    applyRoute(history.state.route);
  } else {
    history.replaceState({ route: currentRoute(), prev: null }, "");
  }
}

init();
