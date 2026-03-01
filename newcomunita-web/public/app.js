const state = {
  diocesi: [],
  parrocchie: [],
  parrocchieAll: [],
  parrocchieList: [],
  tappe: [],
  comunita: [],
  comunitaRaw: [],
  altriFratelli: [],
  altriRaw: [],
  passaggi: [],
  catechesi: [],
  catechesiRaw: [],
  gmgRows: [],
  gmgColumns: [],
  gmgComunitaOptions: [],
  selezioneRows: [],
  selezioneFilteredRows: [],
  selectedComunitaId: null,
  selectedDiocesiId: null,
  selectedParrocchiaId: null,
  selectedTappaId: null,
  selectedPassaggioId: null,
  selectedCatechesiId: null,
  selectedGmgId: null,
  selectedSelezioneOutputId: null,
  activeSection: "comunita",
  passaggiIsNew: false,
  catechesiIsNew: false,
  comunitaIsNew: false,
  gmgIsNew: false,
  catechesiSort: { key: "diocesi", direction: "asc" },
  appInitialized: false,
};

const els = {
  diocesiSelect: document.getElementById("diocesiSelect"),
  parrocchiaSelect: document.getElementById("parrocchiaSelect"),
  altriDiocesiSelect: document.getElementById("altriDiocesiSelect"),
  altriParrocchiaSelect: document.getElementById("altriParrocchiaSelect"),
  parrocchiaDiocesiSelect: document.getElementById("parrocchiaDiocesiSelect"),
  listBody: document.getElementById("listBody"),
  listCount: document.getElementById("listCount"),
  altriListBody: document.getElementById("altriListBody"),
  altriListCount: document.getElementById("altriListCount"),
  diocesiListBody: document.getElementById("diocesiListBody"),
  diocesiCount: document.getElementById("diocesiCount"),
  parrocchieListBody: document.getElementById("parrocchieListBody"),
  parrocchieCount: document.getElementById("parrocchieCount"),
  parrocchieDiocesiFilter: document.getElementById("parrocchieDiocesiFilter"),
  tappeListBody: document.getElementById("tappeListBody"),
  tappeCount: document.getElementById("tappeCount"),
  passaggiListBody: document.getElementById("passaggiListBody"),
  passaggiCount: document.getElementById("passaggiCount"),
  catechesiListBody: document.getElementById("catechesiListBody"),
  catechesiCount: document.getElementById("catechesiCount"),
  comunitaInsertBtn: document.getElementById("comunitaInsertBtn"),
  altriInsertBtn: document.getElementById("altriInsertBtn"),
  catechesiDiocesiFilter: document.getElementById("catechesiDiocesiFilter"),
  catechesiParrocchiaFilter: document.getElementById("catechesiParrocchiaFilter"),
  catechesiSearch: document.getElementById("catechesiSearch"),
  gmgDiocesiSelect: document.getElementById("gmgDiocesiSelect"),
  gmgParrocchiaSelect: document.getElementById("gmgParrocchiaSelect"),
  gmgListBody: document.getElementById("gmgListBody"),
  gmgCount: document.getElementById("gmgCount"),
  gmgExportCsvBtn: document.getElementById("gmgExportCsvBtn"),
  gmgInsertBtn: document.getElementById("gmgInsertBtn"),
  gmgDetailPanel: document.getElementById("gmgDetailPanel"),
  gmgDetailTitle: document.getElementById("gmgDetailTitle"),
  gmgDetailFields: document.getElementById("gmgDetailFields"),
  gmgSaveBtn: document.getElementById("gmgSaveBtn"),
  gmgDeleteBtn: document.getElementById("gmgDeleteBtn"),
  gmgCloseBtn: document.getElementById("gmgCloseBtn"),
  refreshBtn: document.getElementById("refreshBtn"),
  saveBtn: document.getElementById("saveBtn"),
  status: document.getElementById("status"),
  form: document.getElementById("detailForm"),
  diocesiForm: document.getElementById("diocesiForm"),
  parrocchiaForm: document.getElementById("parrocchiaForm"),
  tappeForm: document.getElementById("tappeForm"),
  passaggiForm: document.getElementById("passaggiForm"),
  catechesiForm: document.getElementById("catechesiForm"),
  diocesiDescrizioneEdit: document.getElementById("diocesiDescrizioneEdit"),
  diocesiVescovoEdit: document.getElementById("diocesiVescovoEdit"),
  diocesiTelefonoEdit: document.getElementById("diocesiTelefonoEdit"),
  diocesiEmailEdit: document.getElementById("diocesiEmailEdit"),
  parrocchiaDescrizioneEdit: document.getElementById("parrocchiaDescrizioneEdit"),
  parrocchiaParrocoEdit: document.getElementById("parrocchiaParrocoEdit"),
  parrocchiaTelefonoEdit: document.getElementById("parrocchiaTelefonoEdit"),
  parrocchiaEmailEdit: document.getElementById("parrocchiaEmailEdit"),
  tappaDescrizioneEdit: document.getElementById("tappaDescrizioneEdit"),
  tappaIdEdit: document.getElementById("tappaIdEdit"),
  passaggiTappaSelect: document.getElementById("passaggiTappaSelect"),
  passaggiDiocesiSelect: document.getElementById("passaggiDiocesiSelect"),
  passaggiParrocchiaSelect: document.getElementById("passaggiParrocchiaSelect"),
  passaggiComunita: document.getElementById("passaggiComunita"),
  passaggiDataConv: document.getElementById("passaggiDataConv"),
  passaggiEquipe: document.getElementById("passaggiEquipe"),
  passaggiTelEquipe: document.getElementById("passaggiTelEquipe"),
  passaggiEmail: document.getElementById("passaggiEmail"),
  passaggiLuogo: document.getElementById("passaggiLuogo"),
  catechesiDiocesiSelect: document.getElementById("catechesiDiocesiSelect"),
  catechesiParrocchiaSelect: document.getElementById("catechesiParrocchiaSelect"),
  catechesiDataAnnuncio: document.getElementById("catechesiDataAnnuncio"),
  catechesiDataInizio: document.getElementById("catechesiDataInizio"),
  catechesiEquipe: document.getElementById("catechesiEquipe"),
  catechesiTelEquipe: document.getElementById("catechesiTelEquipe"),
  catechesiEmail: document.getElementById("catechesiEmail"),
  catechesiLuogo: document.getElementById("catechesiLuogo"),
  catechesiGiorni: document.getElementById("catechesiGiorni"),
  selezioneDiocesiSelect: document.getElementById("selezioneDiocesiSelect"),
  selezioneParrocchiaSelect: document.getElementById("selezioneParrocchiaSelect"),
  selezioneCollaboratoreZona: document.getElementById("selezioneCollaboratoreZona"),
  selezioneOstiario: document.getElementById("selezioneOstiario"),
  selezionePrimaComunita: document.getElementById("selezionePrimaComunita"),
  selezioneItineranti: document.getElementById("selezioneItineranti"),
  selezioneScrutatio: document.getElementById("selezioneScrutatio"),
  selezionePellegrinaggi: document.getElementById("selezionePellegrinaggi"),
  selezionePostcresima: document.getElementById("selezionePostcresima"),
  selezioneDeveFareAnnuncio: document.getElementById("selezioneDeveFareAnnuncio"),
  selezioneInizioCorsoCatechisti: document.getElementById("selezioneInizioCorsoCatechisti"),
  selezioneInizioCorsoResponsabili: document.getElementById("selezioneInizioCorsoResponsabili"),
  selezioneGenerateBtn: document.getElementById("selezioneGenerateBtn"),
  selezioneExportCsvBtn: document.getElementById("selezioneExportCsvBtn"),
  selezioneResetBtn: document.getElementById("selezioneResetBtn"),
  selezioneActiveFilters: document.getElementById("selezioneActiveFilters"),
  selezioneOutputBody: document.getElementById("selezioneOutputBody"),
  selezioneOutputCount: document.getElementById("selezioneOutputCount"),
  selezioneJsonOutput: document.getElementById("selezioneJsonOutput"),
  menuButtons: document.querySelectorAll(".menu button"),
  viewSwitchButtons: document.querySelectorAll(".view-switch button"),
  sections: document.querySelectorAll(".section-panel"),
  comunitaModal: document.getElementById("comunitaModal"),
  comunitaModalClose: document.getElementById("comunitaModalClose"),
  comunitaModalSave: document.getElementById("comunitaModalSave"),
  comunitaModalDelete: document.getElementById("comunitaModalDelete"),
  diocesiModal: document.getElementById("diocesiModal"),
  diocesiModalClose: document.getElementById("diocesiModalClose"),
  diocesiModalSave: document.getElementById("diocesiModalSave"),
  diocesiModalDelete: document.getElementById("diocesiModalDelete"),
  parrocchiaModal: document.getElementById("parrocchiaModal"),
  parrocchiaModalClose: document.getElementById("parrocchiaModalClose"),
  parrocchiaModalSave: document.getElementById("parrocchiaModalSave"),
  parrocchiaModalDelete: document.getElementById("parrocchiaModalDelete"),
  tappaModal: document.getElementById("tappaModal"),
  tappaModalClose: document.getElementById("tappaModalClose"),
  tappaModalSave: document.getElementById("tappaModalSave"),
  tappaModalDelete: document.getElementById("tappaModalDelete"),
  passaggiModal: document.getElementById("passaggiModal"),
  passaggiModalClose: document.getElementById("passaggiModalClose"),
  passaggiModalSave: document.getElementById("passaggiModalSave"),
  passaggiModalDelete: document.getElementById("passaggiModalDelete"),
  passaggiInsertBtn: document.getElementById("passaggiInsertBtn"),
  passaggiDeleteAllBtn: document.getElementById("passaggiDeleteAllBtn"),
  catechesiModal: document.getElementById("catechesiModal"),
  catechesiModalClose: document.getElementById("catechesiModalClose"),
  catechesiModalSave: document.getElementById("catechesiModalSave"),
  catechesiModalDelete: document.getElementById("catechesiModalDelete"),
  catechesiInsertBtn: document.getElementById("catechesiInsertBtn"),
  catechesiDeleteAllBtn: document.getElementById("catechesiDeleteAllBtn"),
  dangerModal: document.getElementById("dangerModal"),
  dangerModalClose: document.getElementById("dangerModalClose"),
  dangerModalText: document.getElementById("dangerModalText"),
  dangerConfirmInput: document.getElementById("dangerConfirmInput"),
  dangerForm: document.getElementById("dangerForm"),
};

const setStatus = (message) => {
  els.status.textContent = message;
};

const getPermissions = () =>
  window.appPermissions || { fullAccess: false, sections: [], readOnly: true };

const normalizeSection = (section) =>
  section === "altri-fratelli" || section === "selezione-daniele" ? "comunita" : section;

const hasSectionAccess = (section) => {
  const perms = getPermissions();
  if (perms.fullAccess) {
    return true;
  }
  const normalized = normalizeSection(section);
  return Array.isArray(perms.sections) && perms.sections.includes(normalized);
};

const canWriteSection = (section) => {
  const perms = getPermissions();
  if (perms.fullAccess) {
    return true;
  }
  const normalized = normalizeSection(section);
  if (!Array.isArray(perms.sections) || !perms.sections.includes(normalized)) {
    return false;
  }
  return !perms.readOnly;
};

const isPassaggiReadOnly = () => !canWriteSection("passaggi");
const isCatechesiReadOnly = () => !canWriteSection("catechesi");

const apiFetch = async (url, options = {}) => {
  const res = await fetch(url, options);
  if (res.status === 401) {
    if (window.auth && typeof window.auth.handleUnauthorized === "function") {
      window.auth.handleUnauthorized();
    }
    throw new Error("Sessione scaduta. Effettua di nuovo il login.");
  }
  if (res.status === 403) {
    throw new Error("Accesso negato.");
  }
  return res;
};

const applyPassaggiReadOnly = () => {
  const readOnly = isPassaggiReadOnly();
  if (els.passaggiInsertBtn) {
    els.passaggiInsertBtn.style.display = readOnly ? "none" : "";
  }
  if (els.passaggiDeleteAllBtn) {
    els.passaggiDeleteAllBtn.style.display = readOnly ? "none" : "";
  }
  if (els.passaggiModalSave) {
    els.passaggiModalSave.style.display = readOnly ? "none" : "";
  }
  if (els.passaggiModalDelete) {
    els.passaggiModalDelete.style.display = readOnly ? "none" : "";
  }
  if (els.saveBtn && state.activeSection === "passaggi") {
    els.saveBtn.disabled = readOnly;
  }
  const form = document.getElementById("passaggiForm");
  if (form) {
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.disabled = readOnly;
    });
  }
};

window.applyPassaggiReadOnly = applyPassaggiReadOnly;

const applyCatechesiReadOnly = () => {
  const readOnly = isCatechesiReadOnly();
  if (els.catechesiInsertBtn) {
    els.catechesiInsertBtn.style.display = readOnly ? "none" : "";
  }
  if (els.catechesiDeleteAllBtn) {
    els.catechesiDeleteAllBtn.style.display = readOnly ? "none" : "";
  }
  if (els.catechesiModalSave) {
    els.catechesiModalSave.style.display = readOnly ? "none" : "";
  }
  if (els.catechesiModalDelete) {
    els.catechesiModalDelete.style.display = readOnly ? "none" : "";
  }
  if (els.saveBtn && state.activeSection === "catechesi") {
    els.saveBtn.disabled = readOnly;
  }
  if (els.catechesiForm) {
    els.catechesiForm.querySelectorAll("input, select, textarea").forEach((field) => {
      field.disabled = readOnly;
    });
  }
};

window.applyCatechesiReadOnly = applyCatechesiReadOnly;

const formatDateInput = (value) => {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const formatDateDisplay = (value) => {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatDateDisplayOrRaw = (value) => {
  if (!value) {
    return "";
  }
  const formatted = formatDateDisplay(value);
  return formatted || String(value);
};

const normalizePlaceholder = (value) =>
  String(value || "").replace(/[<>]/g, "").trim().toLowerCase();

const isPlaceholderValue = (value) => {
  const normalized = normalizePlaceholder(value);
  return normalized === "non fornita" || normalized === "tutte";
};

const clearComunitaDetails = () => {
  els.form.reset();
  state.selectedComunitaId = null;
};

const parseComunitaNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return 0;
  }
  const normalized = String(value).replace(",", ".");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : 0;
};

const filterComunitaRows = (rows) =>
  rows.filter((row) => parseComunitaNumber(row.comunita) > 0);

const filterAltriFratelliRows = (rows) =>
  rows.filter((row) => parseComunitaNumber(row.comunita) < 1);

const getComunitaSectionForLoad = () =>
  state.activeSection === "altri-fratelli" ? "altri-fratelli" : "comunita";

const getComunitaFilterSelects = () => {
  if (state.activeSection === "altri-fratelli") {
    return {
      diocesiSelect: els.altriDiocesiSelect,
      parrocchiaSelect: els.altriParrocchiaSelect,
    };
  }

  return {
    diocesiSelect: els.diocesiSelect,
    parrocchiaSelect: els.parrocchiaSelect,
  };
};

const clearDiocesiDetails = () => {
  els.diocesiForm.reset();
  state.selectedDiocesiId = null;
};

const clearParrocchiaDetails = () => {
  els.parrocchiaForm.reset();
  state.selectedParrocchiaId = null;
};

const clearTappeDetails = () => {
  els.tappeForm.reset();
  state.selectedTappaId = null;
};

const clearPassaggiDetails = () => {
  els.passaggiForm.reset();
  if (typeof updatePassaggiParrocchieOptions === "function") {
    updatePassaggiParrocchieOptions();
  }
  state.selectedPassaggioId = null;
};

const clearCatechesiDetails = () => {
  if (els.catechesiForm) {
    els.catechesiForm.reset();
  }
  state.selectedCatechesiId = null;
};

const clearSelezioneOutput = () => {
  state.selezioneRows = [];
  state.selectedSelezioneOutputId = null;
  renderSelezioneActiveFilters();
  if (els.selezioneOutputBody) {
    els.selezioneOutputBody.innerHTML = '<div class="empty">Nessun output generato.</div>';
  }
  if (els.selezioneOutputCount) {
    els.selezioneOutputCount.textContent = "0";
  }
  if (els.selezioneJsonOutput) {
    els.selezioneJsonOutput.value = "";
  }
};

const populateSelect = (select, items, label) => {
  select.innerHTML = "";
  const optAll = document.createElement("option");
  optAll.value = "";
  optAll.textContent = label;
  select.appendChild(optAll);

  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.descrizione;
    select.appendChild(option);
  });
};

const getSelectLabel = (select) => {
  if (!select) {
    return "";
  }
  const option = select.options[select.selectedIndex];
  return option ? option.textContent || "" : "";
};

const getSelezioneComunitaLabel = (row) => {
  const value = String(row?.comunita ?? "").trim();
  const numeric = parseComunitaNumber(value);
  if (!value || numeric < 1) {
    return "Altri fratelli";
  }
  return value;
};

const getSelezioneActiveFiltersText = () => {
  const active = [];
  const diocesiLabel = getSelectLabel(els.selezioneDiocesiSelect);
  const parrocchiaLabel = getSelectLabel(els.selezioneParrocchiaSelect);

  if (els.selezioneDiocesiSelect && els.selezioneDiocesiSelect.value) {
    active.push(`Diocesi: ${diocesiLabel}`);
  }
  if (els.selezioneParrocchiaSelect && els.selezioneParrocchiaSelect.value) {
    active.push(`Parrocchia: ${parrocchiaLabel}`);
  }

  [
    [els.selezioneCollaboratoreZona, "Collaboratore zona"],
    [els.selezioneOstiario, "Ostiario"],
    [els.selezionePrimaComunita, "Prima comunità"],
    [els.selezioneItineranti, "Itineranti"],
    [els.selezioneScrutatio, "Scrutatio"],
    [els.selezionePellegrinaggi, "Pellegrinaggi"],
    [els.selezionePostcresima, "Postcresima"],
    [els.selezioneDeveFareAnnuncio, "Deve fare annuncio"],
    [els.selezioneInizioCorsoCatechisti, "Inizio corso catechisti"],
    [els.selezioneInizioCorsoResponsabili, "Inizio corso responsabili"],
  ].forEach(([checkbox, label]) => {
    if (checkbox && checkbox.checked) {
      active.push(label);
    }
  });

  return active.length
    ? `Filtri attivi (logica OR): ${active.join(" · ")}`
    : "Filtri attivi (logica OR): nessuno";
};

const mapSelezioneOutputRows = (rows = []) =>
  rows.map((row) => ({
    diocesi: row.diocesiDescrizione || getSelectLabel(els.selezioneDiocesiSelect),
    parrocchia: row.parrocchiaDescrizione || getSelectLabel(els.selezioneParrocchiaSelect),
    comunita: getSelezioneComunitaLabel(row),
    responsabile: row.responsabile || "",
    telefono: row.telefono || "",
    email: row.email || "",
    sourceRow: row,
  }));

const renderSelezioneActiveFilters = () => {
  if (!els.selezioneActiveFilters) {
    return;
  }
  els.selezioneActiveFilters.textContent = getSelezioneActiveFiltersText();
};

const hasSelezioneCheckboxSelection = () =>
  [
    els.selezioneCollaboratoreZona,
    els.selezioneOstiario,
    els.selezionePrimaComunita,
    els.selezioneItineranti,
    els.selezioneScrutatio,
    els.selezionePellegrinaggi,
    els.selezionePostcresima,
    els.selezioneDeveFareAnnuncio,
    els.selezioneInizioCorsoCatechisti,
    els.selezioneInizioCorsoResponsabili,
  ].some((checkbox) => Boolean(checkbox?.checked));

const applySelezioneMaskFilters = (rows = []) => {
  const predicates = [];

  const diocesiId = els.selezioneDiocesiSelect ? els.selezioneDiocesiSelect.value : "";
  const parrocchiaId = els.selezioneParrocchiaSelect ? els.selezioneParrocchiaSelect.value : "";

  if (diocesiId) {
    predicates.push((row) => String(row.diocesiId) === String(diocesiId));
  }
  if (parrocchiaId) {
    predicates.push((row) => String(row.parrocchiaId) === String(parrocchiaId));
  }

  const checkboxFilters = [
    { active: Boolean(els.selezioneCollaboratoreZona?.checked), field: "collaboratoreZona" },
    { active: Boolean(els.selezioneOstiario?.checked), field: "ostiario" },
    { active: Boolean(els.selezionePrimaComunita?.checked), field: "primaComunita" },
    { active: Boolean(els.selezioneItineranti?.checked), field: "seguitaitineranti" },
    { active: Boolean(els.selezioneScrutatio?.checked), field: "scrutatio" },
    { active: Boolean(els.selezionePellegrinaggi?.checked), field: "pellegrinaggi" },
    { active: Boolean(els.selezionePostcresima?.checked), field: "postCresima" },
    { active: Boolean(els.selezioneDeveFareAnnuncio?.checked), field: "deveFareAnnuncio" },
    {
      active: Boolean(els.selezioneInizioCorsoCatechisti?.checked),
      field: "inizioCorsoItineranti",
    },
    {
      active: Boolean(els.selezioneInizioCorsoResponsabili?.checked),
      field: "inizioCorsoResponsabili",
    },
  ];

  checkboxFilters.forEach((filter) => {
    if (filter.active) {
      predicates.push((row) => Boolean(row[filter.field]));
    }
  });

  if (!predicates.length) {
    return rows;
  }

  return rows.filter((row) => predicates.every((predicate) => predicate(row)));
};

const renderSelezioneOutput = (rows = state.selezioneRows) => {
  if (!els.selezioneOutputBody || !els.selezioneOutputCount) {
    return;
  }

  els.selezioneOutputBody.innerHTML = "";
  els.selezioneOutputCount.textContent = String(rows.length);

  if (!rows.length) {
    els.selezioneOutputBody.innerHTML = '<div class="empty">Nessun output generato.</div>';
    if (els.selezioneJsonOutput) {
      els.selezioneJsonOutput.value = "";
    }
    return;
  }

  rows.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    if (String(state.selectedSelezioneOutputId) === String(row.sourceRow?.id)) {
      item.classList.add("active");
    }
    item.innerHTML = `
      <div class="list-grid list-grid--selezione-output">
        <span>${row.diocesi || "-"}</span>
        <span>${row.parrocchia || "-"}</span>
        <span>${row.comunita || "-"}</span>
        <span>${row.responsabile || "-"}</span>
        <span>${row.telefono || "-"}</span>
        <span>${row.email || "-"}</span>
      </div>
    `;
    item.addEventListener("click", () => {
      if (!row.sourceRow || !row.sourceRow.id) {
        setStatus("Record non modificabile.");
        return;
      }
      state.selectedSelezioneOutputId = row.sourceRow.id;
      renderSelezioneOutput(rows);
      selectComunita(row.sourceRow.id);
    });
    els.selezioneOutputBody.appendChild(item);
  });

  if (els.selezioneJsonOutput) {
    const payload = rows.length === 1 ? rows[0] : rows;
    els.selezioneJsonOutput.value = JSON.stringify(payload, null, 2);
  }
};

const loadSelezioneParrocchie = async () => {
  if (!els.selezioneDiocesiSelect || !els.selezioneParrocchiaSelect) {
    return;
  }
  const diocesiId = els.selezioneDiocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando parrocchie");
  }
  const rows = await res.json();
  populateSelect(els.selezioneParrocchiaSelect, rows, "Tutte le parrocchie");
};

const loadSelezioneComunita = async () => {
  const res = await apiFetch("/api/comunita");
  if (!res.ok) {
    throw new Error("Errore caricando comunita");
  }
  const rows = await res.json();
  state.selezioneFilteredRows = rows.filter(
    (row) => !isPlaceholderValue(row.diocesiDescrizione)
  );
};

const buildSelezioneOutputRows = async () => {
  renderSelezioneActiveFilters();
  await loadSelezioneComunita();

  const filteredRows = applySelezioneMaskFilters(state.selezioneFilteredRows);
  if (!filteredRows.length) {
    throw new Error("Nessun record disponibile con i filtri selezionati.");
  }

  return mapSelezioneOutputRows(filteredRows);
};

const generateSelezioneOutput = async () => {
  if (!hasSelezioneCheckboxSelection()) {
    setStatus("Seleziona almeno una checkbox.");
    return;
  }

  try {
    const rows = await buildSelezioneOutputRows();
    state.selectedSelezioneOutputId = null;
    state.selezioneRows = rows;

    renderSelezioneOutput();
    setStatus("Output selezione generato.");
  } catch (error) {
    setStatus(error.message || "Errore durante la generazione dell'output.");
  }
};

const exportSelezioneCsv = async () => {
  try {
    const rows = await buildSelezioneOutputRows();
    state.selectedSelezioneOutputId = null;
    state.selezioneRows = rows;
    renderSelezioneOutput();

    const csvRows = rows.map((row) => ({
      diocesi: row.diocesi || "",
      parrocchia: row.parrocchia || "",
      comunita: row.comunita || "",
      responsabile: row.responsabile || "",
      email: row.email || "",
      telefono: row.telefono || "",
    }));

    const res = await apiFetch("/api/selezione/export-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: csvRows }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.error || "Errore durante l'export CSV.");
    }

    await resetSelezioneForm();
    setStatus(`File CSV generato: ${payload.filePath || "selezione_output.csv"}`);
  } catch (error) {
    setStatus(error.message || "Errore durante l'export CSV.");
  }
};

const resetSelezioneForm = async () => {
  if (els.selezioneDiocesiSelect) {
    els.selezioneDiocesiSelect.value = "";
  }
  if (els.selezioneParrocchiaSelect) {
    els.selezioneParrocchiaSelect.value = "";
  }
  [
    els.selezioneCollaboratoreZona,
    els.selezioneOstiario,
    els.selezionePrimaComunita,
    els.selezioneItineranti,
    els.selezioneScrutatio,
    els.selezionePellegrinaggi,
    els.selezionePostcresima,
    els.selezioneDeveFareAnnuncio,
    els.selezioneInizioCorsoCatechisti,
    els.selezioneInizioCorsoResponsabili,
  ].forEach((checkbox) => {
    if (checkbox) {
      checkbox.checked = false;
    }
  });

  await loadSelezioneParrocchie();
  await loadSelezioneComunita();
  clearSelezioneOutput();
  renderSelezioneActiveFilters();
  setStatus("Maschera selezione ripristinata.");
};

const renderComunitaList = (
  rows = state.comunita,
  listBody = els.listBody,
  listCount = els.listCount
) => {
  if (!listBody || !listCount) {
    return;
  }

  const visibleRows = rows.filter((row) => !isPlaceholderValue(row.diocesiDescrizione));

  listBody.innerHTML = "";
  listCount.textContent = visibleRows.length;

  if (!visibleRows.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna comunita trovata.";
    listBody.appendChild(empty);
    return;
  }

  visibleRows.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid">
        <span>${row.comunita ?? "-"}</span>
        <span>${row.responsabile || "-"}</span>
        <span>${row.telefono || "-"}</span>
        <span>${formatDateDisplay(row.nata) || "-"}</span>
        <span>${row.email || "-"}</span>
        <span>${row.NTC ?? "-"}</span>
      </div>
      <div class="list-meta">${row.diocesiDescrizione || "-"} · ${
      row.parrocchiaDescrizione || "-"
    }</div>
    `;
    if (String(state.selectedComunitaId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectComunita(row));
    listBody.appendChild(item);
  });
};

const fillComunitaDetails = (row) => {
  document.getElementById("diocesiDescrizione").value = row.diocesiDescrizione || "";
  document.getElementById("parrocchiaDescrizione").value = row.parrocchiaDescrizione || "";
  document.getElementById("comunita").value = row.comunita || "";
  document.getElementById("numerocatechisti").value = row.numerocatechisti ?? "";
  document.getElementById("NTC").value = row.NTC ?? "";
  document.getElementById("NRF").value = row.NRF ?? "";
  document.getElementById("nata").value = formatDateInput(row.nata);
  // Popola il select delle tappe
  const tappaSelect = document.getElementById("tappaDescrizione");
  tappaSelect.innerHTML = "";
  state.tappe.forEach(tappa => {
    const option = document.createElement("option");
    option.value = tappa.id;
    option.textContent = tappa.descrizione;
    if (row.tappaId && String(row.tappaId) === String(tappa.id)) {
      option.selected = true;
    } else if (!row.tappaId && row.tappaDescrizione && row.tappaDescrizione === tappa.descrizione) {
      option.selected = true;
    }
    tappaSelect.appendChild(option);
  });
  document.getElementById("dataPassaggio").value = formatDateInput(row.dataPassaggio);
  document.getElementById("responsabile").value = row.responsabile || "";
  document.getElementById("telefono").value = row.telefono || "";
  document.getElementById("email").value = row.email || "";

  document.getElementById("collaboratoreZona").checked = Boolean(row.collaboratoreZona);
  document.getElementById("backup").checked = Boolean(row.backup);
  document.getElementById("ostiario").checked = Boolean(row.ostiario);
  document.getElementById("primaComunita").checked = Boolean(row.primaComunita);
  document.getElementById("altrecomunita").checked = Boolean(row.altrecomunita);
  document.getElementById("nomail").checked = Boolean(row.nomail);
  document.getElementById("carcere").checked = Boolean(row.carcere);
  document.getElementById("scrutatio").checked = Boolean(row.scrutatio);
  document.getElementById("pellegrinaggi").checked = Boolean(row.pellegrinaggi);
  document.getElementById("postCresima").checked = Boolean(row.postCresima);
  document.getElementById("seguitaitineranti").checked = Boolean(row.seguitaitineranti);
  document.getElementById("inizioCorsoItineranti").checked = Boolean(row.inizioCorsoItineranti);
  document.getElementById("inizioCorsoResponsabili").checked =
    Boolean(row.inizioCorsoResponsabili);
  document.getElementById("deveFareAnnuncio").checked = Boolean(row.deveFareAnnuncio);
  document.getElementById("contaPerComunita").checked = Boolean(row.contaPerComunita);
};

const selectComunita = (value) => {
  const row =
    typeof value === "object"
      ? value
      : state.comunitaRaw.find((item) => String(item.id) === String(value)) ||
        state.altriRaw.find((item) => String(item.id) === String(value)) ||
        state.selezioneFilteredRows.find((item) => String(item.id) === String(value));
  if (!row) {
    return;
  }
  state.selectedComunitaId = row.id;
  state.comunitaIsNew = false;
  fillComunitaDetails(row);
  renderComunitaList(state.comunita, els.listBody, els.listCount);
  renderComunitaList(state.altriFratelli, els.altriListBody, els.altriListCount);
  updateComunitaModalUI();
  openComunitaModal();
};

const newComunita = () => {
  const { diocesiSelect, parrocchiaSelect } = getComunitaFilterSelects();
  const diocesiId = diocesiSelect ? diocesiSelect.value : "";
  const parrocchiaId = parrocchiaSelect ? parrocchiaSelect.value : "";
  if (!diocesiId || !parrocchiaId) {
    setStatus("Seleziona diocesi e parrocchia prima di inserire una comunita.");
    return;
  }

  state.selectedComunitaId = null;
  state.comunitaIsNew = true;
  clearComunitaDetails();

  const diocesiOption = diocesiSelect
    ? diocesiSelect.options[diocesiSelect.selectedIndex]
    : null;
  const parrocchiaOption = parrocchiaSelect
    ? parrocchiaSelect.options[parrocchiaSelect.selectedIndex]
    : null;
  document.getElementById("diocesiDescrizione").value = diocesiOption
    ? diocesiOption.text
    : "";
  document.getElementById("parrocchiaDescrizione").value = parrocchiaOption
    ? parrocchiaOption.text
    : "";

  updateComunitaModalUI();
  openComunitaModal();
};

const updateComunitaModalUI = () => {
  const title = document.getElementById("comunitaModalTitle");
  const saveBtn = els.comunitaModalSave;
  const deleteBtn = els.comunitaModalDelete;

  if (state.comunitaIsNew) {
    if (title) title.textContent = "Nuova comunita";
    if (saveBtn) saveBtn.textContent = "Inserisci";
    if (deleteBtn) deleteBtn.style.display = "none";
  } else {
    if (title) title.textContent = "Dettagli comunita";
    if (saveBtn) saveBtn.textContent = "Modifica";
    if (deleteBtn) deleteBtn.style.display = "";
  }
};

const setViewSwitchActive = (section) => {
  if (!els.viewSwitchButtons) {
    return;
  }
  els.viewSwitchButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });
};

const openComunitaModal = () => {
  els.comunitaModal.classList.add("is-open");
  els.comunitaModal.setAttribute("aria-hidden", "false");
};

const closeComunitaModal = () => {
  els.comunitaModal.classList.remove("is-open");
  els.comunitaModal.setAttribute("aria-hidden", "true");
};

const openDiocesiModal = () => {
  els.diocesiModal.classList.add("is-open");
  els.diocesiModal.setAttribute("aria-hidden", "false");
};

const closeDiocesiModal = () => {
  els.diocesiModal.classList.remove("is-open");
  els.diocesiModal.setAttribute("aria-hidden", "true");
};

const openParrocchiaModal = () => {
  els.parrocchiaModal.classList.add("is-open");
  els.parrocchiaModal.setAttribute("aria-hidden", "false");
};

const closeParrocchiaModal = () => {
  els.parrocchiaModal.classList.remove("is-open");
  els.parrocchiaModal.setAttribute("aria-hidden", "true");
};

const openTappaModal = () => {
  els.tappaModal.classList.add("is-open");
  els.tappaModal.setAttribute("aria-hidden", "false");
};

const closeTappaModal = () => {
  els.tappaModal.classList.remove("is-open");
  els.tappaModal.setAttribute("aria-hidden", "true");
};

const openPassaggiModal = () => {
  els.passaggiModal.classList.add("is-open");
  els.passaggiModal.setAttribute("aria-hidden", "false");
};

const closePassaggiModal = () => {
  els.passaggiModal.classList.remove("is-open");
  els.passaggiModal.setAttribute("aria-hidden", "true");
};

const openCatechesiModal = () => {
  if (!els.catechesiModal) {
    return;
  }
  els.catechesiModal.classList.add("is-open");
  els.catechesiModal.setAttribute("aria-hidden", "false");
};

const closeCatechesiModal = () => {
  if (!els.catechesiModal) {
    return;
  }
  els.catechesiModal.classList.remove("is-open");
  els.catechesiModal.setAttribute("aria-hidden", "true");
};

const GMG_EXCLUDED_COLUMNS = new Set([
  "id",
  "diocesiDescrizione",
  "parrocchiaDescrizione",
  "comunitaDescrizione",
]);

const isLikelyDateColumn = (column) => /data|scad/i.test(column);

const getGmgInputType = (column, value, schemaType) => {
  if (schemaType === "boolean") {
    return "checkbox";
  }
  if (schemaType === "number") {
    return "number";
  }
  if (schemaType === "date" || isLikelyDateColumn(column)) {
    return "date";
  }
  if (/mail/i.test(column)) {
    return "email";
  }
  if (typeof value === "boolean") {
    return "checkbox";
  }
  if (typeof value === "number") {
    return "number";
  }
  return "text";
};

const closeGmgDetail = () => {
  const gmgStack = els.gmgDetailPanel?.closest(".gmg-stack");
  if (gmgStack) {
    gmgStack.classList.remove("gmg-stack--detail-open");
  }
  if (els.gmgDetailPanel) {
    els.gmgDetailPanel.style.display = "none";
  }
  if (els.gmgDetailFields) {
    els.gmgDetailFields.innerHTML = "";
  }
  state.selectedGmgId = null;
  state.gmgIsNew = false;
  renderGmgList();
};

const openGmgDetail = () => {
  const gmgStack = els.gmgDetailPanel?.closest(".gmg-stack");
  if (gmgStack) {
    gmgStack.classList.add("gmg-stack--detail-open");
  }
  if (els.gmgDetailPanel) {
    els.gmgDetailPanel.style.display = "";
  }
};

const getGmgFieldType = (column) => {
  const entry = state.gmgColumns.find((item) => item.name === column);
  return entry ? entry.type : "text";
};

const getGmgParrocchieForDiocesi = (diocesiId) => {
  const source = state.parrocchieAll.length ? state.parrocchieAll : state.parrocchieList;
  if (!diocesiId) {
    return [];
  }
  return source.filter((item) => String(item.diocesiId) === String(diocesiId));
};

const fillGmgParrocchiaSelect = (select, diocesiId, selectedParrocchiaId = "") => {
  if (!select) {
    return;
  }
  const options = getGmgParrocchieForDiocesi(diocesiId);
  populateSelect(select, options, diocesiId ? "Seleziona parrocchia" : "Seleziona prima diocesi");
  if (selectedParrocchiaId) {
    select.value = String(selectedParrocchiaId);
  }
};

const getGmgComunitaForSelection = (diocesiId, parrocchiaId) => {
  const source = state.gmgComunitaOptions;
  return source.filter((item) => {
    const sameDiocesi = diocesiId
      ? String(item.diocesiId) === String(diocesiId)
      : true;
    const sameParrocchia = parrocchiaId
      ? String(item.parrocchiaId) === String(parrocchiaId)
      : true;
    return sameDiocesi && sameParrocchia;
  });
};

const loadGmgComunitaOptions = async () => {
  const res = await apiFetch("/api/gmg-seul/comunita-options");
  if (!res.ok) {
    throw new Error("Errore caricando comunità GMG SEUL");
  }
  state.gmgComunitaOptions = await res.json();
};

const fillGmgComunitaSelect = (select, diocesiId, parrocchiaId, selectedComunitaId = "") => {
  if (!select) {
    return;
  }
  const options = getGmgComunitaForSelection(diocesiId, parrocchiaId).map((item) => ({
    id: item.id,
    descrizione: item.comunita || `ID ${item.id}`,
  }));
  const label = parrocchiaId ? "Seleziona comunità" : "Seleziona prima parrocchia";
  populateSelect(select, options, label);
  if (selectedComunitaId) {
    select.value = String(selectedComunitaId);
  }
};

const getGmgRelationDisplayValue = (row, columnName) => {
  if (columnName === "ID_Diocesi") {
    if (row.diocesiDescrizione) {
      return row.diocesiDescrizione;
    }
    const selected = els.gmgDiocesiSelect?.options?.[els.gmgDiocesiSelect.selectedIndex];
    if (selected && els.gmgDiocesiSelect?.value) {
      return selected.textContent || "";
    }
    return state.diocesi.find((item) => String(item.id) === String(row.ID_Diocesi))?.descrizione || "";
  }

  if (columnName === "ID_Parrocchia") {
    if (row.parrocchiaDescrizione) {
      return row.parrocchiaDescrizione;
    }
    const selected = els.gmgParrocchiaSelect?.options?.[els.gmgParrocchiaSelect.selectedIndex];
    if (selected && els.gmgParrocchiaSelect?.value) {
      return selected.textContent || "";
    }
    return (
      state.parrocchieList.find((item) => String(item.id) === String(row.ID_Parrocchia))?.descrizione || ""
    );
  }

  if (columnName === "id_comunità") {
    if (row.comunitaDescrizione) {
      return row.comunitaDescrizione;
    }
    const allComunita = [...state.comunitaRaw, ...state.altriRaw];
    const found = allComunita.find((item) => String(item.id) === String(row["id_comunità"]));
    if (found) {
      return found.comunita || "";
    }
  }

  return "";
};

const renderGmgDetail = (row = {}) => {
  if (!els.gmgDetailFields) {
    return;
  }
  els.gmgDetailFields.innerHTML = "";
  const columns = state.gmgColumns.filter((column) => !GMG_EXCLUDED_COLUMNS.has(column.name));

  columns.forEach((column) => {
    const name = column.name;
    const schemaType = column.type;
    const label = document.createElement("label");

    if (name === "ID_Diocesi") {
      label.textContent = "diocesi";
      const select = document.createElement("select");
      select.dataset.column = name;
      select.dataset.fieldType = schemaType || "number";
      populateSelect(select, state.diocesi, "Seleziona diocesi");
      if (row[name] !== undefined && row[name] !== null && row[name] !== "") {
        select.value = String(row[name]);
      }
      label.appendChild(select);
      els.gmgDetailFields.appendChild(label);
      return;
    }

    if (name === "ID_Parrocchia") {
      label.textContent = "parrocchia";
      const select = document.createElement("select");
      select.dataset.column = name;
      select.dataset.fieldType = schemaType || "number";

      const currentDiocesi = row.ID_Diocesi ?? "";
      fillGmgParrocchiaSelect(select, currentDiocesi, row[name] ?? "");
      label.appendChild(select);
      els.gmgDetailFields.appendChild(label);
      return;
    }

    if (name === "id_comunità") {
      label.textContent = "comunità";
      const select = document.createElement("select");
      select.dataset.column = name;
      select.dataset.fieldType = schemaType || "number";
      const currentDiocesi = row.ID_Diocesi ?? "";
      const currentParrocchia = row.ID_Parrocchia ?? "";
      fillGmgComunitaSelect(select, currentDiocesi, currentParrocchia, row[name] ?? "");
      label.appendChild(select);
      els.gmgDetailFields.appendChild(label);
      return;
    }

    const type = getGmgInputType(name, row[name], schemaType);

    label.textContent = name;
    if (type === "checkbox") {
      label.classList.add("gmg-checkbox");
    }

    const input = document.createElement("input");
    input.dataset.column = name;
    input.dataset.fieldType = schemaType || "text";
    input.type = type;

    if (type === "checkbox") {
      input.checked = Boolean(row[name]);
    } else if (type === "date") {
      input.value = formatDateInput(row[name]);
    } else {
      input.value = row[name] ?? "";
    }

    if (name === "ID_iscritto") {
      input.readOnly = true;
    }

    label.appendChild(input);
    els.gmgDetailFields.appendChild(label);
  });

  const detailDiocesi = els.gmgDetailFields.querySelector('[data-column="ID_Diocesi"]');
  const detailParrocchia = els.gmgDetailFields.querySelector('[data-column="ID_Parrocchia"]');
  const detailComunita = els.gmgDetailFields.querySelector('[data-column="id_comunità"]');
  if (detailDiocesi && detailParrocchia) {
    detailDiocesi.addEventListener("change", () => {
      fillGmgParrocchiaSelect(detailParrocchia, detailDiocesi.value, "");
      if (detailComunita) {
        fillGmgComunitaSelect(detailComunita, detailDiocesi.value, detailParrocchia.value, "");
      }
    });
  }
  if (detailParrocchia && detailComunita) {
    detailParrocchia.addEventListener("change", () => {
      const diocesiValue = detailDiocesi ? detailDiocesi.value : "";
      fillGmgComunitaSelect(detailComunita, diocesiValue, detailParrocchia.value, "");
    });
  }

  if (els.gmgDetailTitle) {
    els.gmgDetailTitle.textContent = state.gmgIsNew ? "Nuovo record GMG SEUL" : "Dettaglio GMG SEUL";
  }
  if (els.gmgSaveBtn) {
    els.gmgSaveBtn.textContent = state.gmgIsNew ? "Inserisci" : "Modifica";
  }
  if (els.gmgDeleteBtn) {
    els.gmgDeleteBtn.style.display = state.gmgIsNew ? "none" : "";
  }

  openGmgDetail();
};

const renderGmgList = () => {
  if (!els.gmgListBody || !els.gmgCount) {
    return;
  }

  els.gmgListBody.innerHTML = "";
  els.gmgCount.textContent = String(state.gmgRows.length);

  if (!state.gmgRows.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessun record trovato.";
    els.gmgListBody.appendChild(empty);
    return;
  }

  state.gmgRows.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.innerHTML = `
      <div class="list-grid list-grid--gmg">
        <span>${row.ID_iscritto ?? "-"}</span>
        <span>${row.Cognome || "-"}</span>
        <span>${row.Nome || "-"}</span>
        <span>${row.Telefono || "-"}</span>
        <span>${row.E_Mail || "-"}</span>
      </div>
      <div class="list-meta">${row.diocesiDescrizione || "-"} · ${row.parrocchiaDescrizione || "-"}</div>
    `;

    if (String(state.selectedGmgId) === String(row.ID_iscritto)) {
      item.classList.add("active");
    }

    item.addEventListener("click", () => {
      state.selectedGmgId = row.ID_iscritto;
      state.gmgIsNew = false;
      renderGmgList();
      renderGmgDetail(row);
    });

    els.gmgListBody.appendChild(item);
  });
};

const loadGmgSchema = async () => {
  const res = await apiFetch("/api/gmg-seul/schema");
  if (!res.ok) {
    throw new Error("Errore caricando schema GMG SEUL");
  }
  const payload = await res.json();
  state.gmgColumns = Array.isArray(payload.columns) ? payload.columns : [];
};

const loadGmgParrocchie = async () => {
  if (!els.gmgDiocesiSelect || !els.gmgParrocchiaSelect) {
    return;
  }
  const diocesiId = els.gmgDiocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando parrocchie GMG SEUL");
  }
  const rows = await res.json();
  populateSelect(els.gmgParrocchiaSelect, rows, "Tutte le parrocchie");
};

const loadGmgRows = async () => {
  const params = new URLSearchParams();
  if (els.gmgDiocesiSelect && els.gmgDiocesiSelect.value) {
    params.set("diocesiId", els.gmgDiocesiSelect.value);
  }
  if (els.gmgParrocchiaSelect && els.gmgParrocchiaSelect.value) {
    params.set("parrocchiaId", els.gmgParrocchiaSelect.value);
  }
  const url = params.toString() ? `/api/gmg-seul?${params.toString()}` : "/api/gmg-seul";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando records GMG SEUL");
  }
  state.gmgRows = await res.json();
  renderGmgList();
};

const exportGmgSeulCsv = async () => {
  try {
    const rows = Array.isArray(state.gmgRows) ? state.gmgRows : [];
    if (!rows.length) {
      throw new Error("Nessun record GMG SEUL da esportare.");
    }

    const csvRows = rows.map((row) => ({
      id: row.ID_iscritto ?? "",
      cognome: row.Cognome ?? "",
      nome: row.Nome ?? "",
      telefono: row.Telefono ?? "",
      email: row.E_Mail ?? "",
      diocesi: row.diocesiDescrizione ?? "",
      parrocchia: row.parrocchiaDescrizione ?? "",
    }));

    const res = await apiFetch("/api/gmg-seul/export-csv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: csvRows }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.error || "Errore durante l'export CSV GMG SEUL.");
    }

    setStatus(`File CSV generato: ${payload.filePath || "GMG_SEUL.csv"}`);
  } catch (error) {
    setStatus(error.message || "Errore durante l'export CSV GMG SEUL.");
  }
};

const newGmgRow = () => {
  if (!els.gmgDiocesiSelect || !els.gmgParrocchiaSelect) {
    return;
  }
  if (!els.gmgDiocesiSelect.value || !els.gmgParrocchiaSelect.value) {
    setStatus("Seleziona diocesi e parrocchia prima di inserire un record GMG SEUL.");
    return;
  }

  state.selectedGmgId = null;
  state.gmgIsNew = true;
  renderGmgList();
  renderGmgDetail({
    ID_Diocesi: Number(els.gmgDiocesiSelect.value),
    ID_Parrocchia: Number(els.gmgParrocchiaSelect.value),
  });
};

const readGmgFormPayload = () => {
  if (!els.gmgDetailFields) {
    return {};
  }
  const payload = {};
  els.gmgDetailFields.querySelectorAll("[data-column]").forEach((field) => {
    const column = field.dataset.column;
    const fieldType = field.dataset.fieldType || "text";
    if (!column || column === "ID_iscritto") {
      return;
    }
    if (field.type === "hidden") {
      return;
    }
    if (fieldType === "boolean") {
      payload[column] = field.checked;
      return;
    }
    payload[column] = field.value;
  });
  return payload;
};

const saveGmgRow = async () => {
  const payload = readGmgFormPayload();
  if (state.gmgIsNew) {
    if (!payload.ID_Diocesi) {
      payload.ID_Diocesi = els.gmgDiocesiSelect?.value || "";
    }
    if (!payload.ID_Parrocchia) {
      payload.ID_Parrocchia = els.gmgParrocchiaSelect?.value || "";
    }
    if (!payload.ID_Diocesi || !payload.ID_Parrocchia) {
      setStatus("Seleziona diocesi e parrocchia prima di inserire un record GMG SEUL.");
      return;
    }
    try {
      setStatus("Inserimento in corso...");
      const res = await apiFetch("/api/gmg-seul", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        throw new Error("Errore durante l'inserimento GMG SEUL");
      }
      await loadGmgRows();
      closeGmgDetail();
      setStatus("Record GMG SEUL inserito.");
    } catch (error) {
      setStatus(error.message);
    }
    return;
  }

  if (!state.selectedGmgId) {
    setStatus("Seleziona un record GMG SEUL prima di salvare.");
    return;
  }

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/gmg-seul/${encodeURIComponent(state.selectedGmgId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error("Errore durante il salvataggio GMG SEUL");
    }
    await loadGmgRows();
    closeGmgDetail();
    setStatus("Record GMG SEUL salvato.");
  } catch (error) {
    setStatus(error.message);
  }
};

const deleteGmgRow = async () => {
  if (!state.selectedGmgId) {
    setStatus("Seleziona un record GMG SEUL prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questo record GMG SEUL?")) {
    return;
  }
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/gmg-seul/${encodeURIComponent(state.selectedGmgId)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error("Errore durante la cancellazione GMG SEUL");
    }
    await loadGmgRows();
    closeGmgDetail();
    setStatus("Record GMG SEUL cancellato.");
  } catch (error) {
    setStatus(error.message);
  }
};

const renderDiocesiList = () => {
  els.diocesiListBody.innerHTML = "";
  const visibleRows = state.diocesi.filter(
    (row) => !isPlaceholderValue(row.descrizione)
  );
  els.diocesiCount.textContent = visibleRows.length;

  if (!visibleRows.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna diocesi trovata.";
    els.diocesiListBody.appendChild(empty);
    return;
  }

  visibleRows.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid list-grid--diocesi">
        <span>${row.descrizione || "(senza descrizione)"}</span>
        <span>${row.vescovo || "-"}</span>
        <span>${row.telefono || "-"}</span>
        <span>${row.email || "-"}</span>
      </div>
    `;
    if (String(state.selectedDiocesiId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectDiocesi(row.id));
    els.diocesiListBody.appendChild(item);
  });
};

const fillDiocesiDetails = (row) => {
  els.diocesiDescrizioneEdit.value = row.descrizione || "";
  els.diocesiVescovoEdit.value = row.vescovo || "";
  els.diocesiTelefonoEdit.value = row.telefono || "";
  els.diocesiEmailEdit.value = row.email || "";
};

const selectDiocesi = (id) => {
  const row = state.diocesi.find((item) => String(item.id) === String(id));
  if (!row) {
    return;
  }
  state.selectedDiocesiId = row.id;
  fillDiocesiDetails(row);
  renderDiocesiList();
  openDiocesiModal();
};

const renderParrocchieList = () => {
  els.parrocchieListBody.innerHTML = "";
  const visibleRows = state.parrocchieList.filter(
    (row) => !isPlaceholderValue(row.descrizione)
  );
  els.parrocchieCount.textContent = visibleRows.length;

  if (!visibleRows.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna parrocchia trovata.";
    els.parrocchieListBody.appendChild(empty);
    return;
  }

  visibleRows.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid list-grid--parrocchie">
        <span>${row.descrizione || "(senza descrizione)"}</span>
        <span>${row.parroco || "-"}</span>
        <span>${row.telefono || "-"}</span>
        <span>${row.email || "-"}</span>
      </div>
      <div class="list-meta">${row.diocesiDescrizione || "-"}</div>
    `;
    if (String(state.selectedParrocchiaId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectParrocchia(row.id));
    els.parrocchieListBody.appendChild(item);
  });
};

const fillParrocchiaDetails = (row) => {
  els.parrocchiaDescrizioneEdit.value = row.descrizione || "";
  els.parrocchiaDiocesiSelect.value = row.diocesiId ?? "";
  els.parrocchiaParrocoEdit.value = row.parroco || "";
  els.parrocchiaTelefonoEdit.value = row.telefono || "";
  els.parrocchiaEmailEdit.value = row.email || "";
};

const selectParrocchia = (id) => {
  const row = state.parrocchieList.find((item) => String(item.id) === String(id));
  if (!row) {
    return;
  }
  state.selectedParrocchiaId = row.id;
  fillParrocchiaDetails(row);
  renderParrocchieList();
  openParrocchiaModal();
};

const renderTappeList = () => {
  els.tappeListBody.innerHTML = "";
  els.tappeCount.textContent = state.tappe.length;

  if (!state.tappe.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna tappa trovata.";
    els.tappeListBody.appendChild(empty);
    return;
  }

  state.tappe.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid list-grid--tappe">
        <span>${row.id ?? "-"}</span>
        <span>${row.descrizione || "(senza descrizione)"}</span>
      </div>
    `;
    if (String(state.selectedTappaId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectTappa(row.id));
    els.tappeListBody.appendChild(item);
  });
};

const renderPassaggiList = () => {
  els.passaggiListBody.innerHTML = "";
  els.passaggiCount.textContent = state.passaggi.length;

  if (!state.passaggi.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessun passaggio trovato.";
    els.passaggiListBody.appendChild(empty);
    return;
  }

  state.passaggi.forEach((row) => {
    const tappaDescrizione =
      row.tappaDescrizione ||
      state.tappe.find((item) => String(item.id) === String(row.tappaId))?.descrizione ||
      "-";
    const diocesiDescrizione =
      row.diocesiDescrizione ||
      state.diocesi.find((item) => String(item.id) === String(row.diocesiId))?.descrizione ||
      "-";
    const parrocchiaDescrizione =
      row.parrocchiaDescrizione ||
      state.parrocchieList.find((item) => String(item.id) === String(row.parrocchiaId))
        ?.descrizione ||
      "-";
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid list-grid--passaggi">
        <span>${tappaDescrizione}</span>
        <span>${diocesiDescrizione}</span>
        <span>${parrocchiaDescrizione}</span>
        <span>${row.comunita || "-"}</span>
        <span>${formatDateDisplayOrRaw(row.dataConv) || "-"}</span>
        <span>${row.equipe || "-"}</span>
        <span>${row.telEquipe || "-"}</span>
        <span>${row.email || "-"}</span>
        <span>${row.luogo || "-"}</span>
      </div>
    `;
    if (String(state.selectedPassaggioId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectPassaggio(row.id));
    els.passaggiListBody.appendChild(item);
  });
};

const compareText = (a, b) => String(a || "").localeCompare(String(b || ""), "it");

const applyCatechesiFilters = () => {
  let rows = [...state.catechesiRaw];

  if (els.catechesiDiocesiFilter && els.catechesiDiocesiFilter.value) {
    rows = rows.filter(
      (row) => String(row.diocesiId) === String(els.catechesiDiocesiFilter.value)
    );
  }
  if (els.catechesiParrocchiaFilter && els.catechesiParrocchiaFilter.value) {
    rows = rows.filter(
      (row) => String(row.parrocchiaId) === String(els.catechesiParrocchiaFilter.value)
    );
  }
  if (els.catechesiSearch && els.catechesiSearch.value.trim()) {
    const query = els.catechesiSearch.value.trim().toLowerCase();
    rows = rows.filter((row) =>
      String(row.diocesiDescrizione || "").toLowerCase().includes(query)
    );
  }

  const { key, direction } = state.catechesiSort;
  rows.sort((a, b) => {
    let result = 0;
    if (key === "diocesi") {
      result = compareText(a.diocesiDescrizione, b.diocesiDescrizione);
    } else if (key === "parrocchia") {
      result = compareText(a.parrocchiaDescrizione, b.parrocchiaDescrizione);
    } else if (key === "dataAnnuncio") {
      result = compareText(formatDateDisplayOrRaw(a.dataAnnuncio), formatDateDisplayOrRaw(b.dataAnnuncio));
    } else if (key === "dataInizio") {
      result = compareText(formatDateDisplayOrRaw(a.dataInizio), formatDateDisplayOrRaw(b.dataInizio));
    }
    return direction === "desc" ? -result : result;
  });

  state.catechesi = rows;
  renderCatechesiList();
};

const renderCatechesiList = () => {
  if (!els.catechesiListBody) {
    return;
  }

  els.catechesiListBody.innerHTML = "";
  if (els.catechesiCount) {
    els.catechesiCount.textContent = state.catechesi.length;
  }

  if (!state.catechesi.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna catechesi trovata.";
    els.catechesiListBody.appendChild(empty);
    return;
  }

  state.catechesi.forEach((row) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid list-grid--catechesi">
        <span>${row.diocesiDescrizione || "-"}</span>
        <span>${row.parrocchiaDescrizione || "-"}</span>
        <span>${formatDateDisplayOrRaw(row.dataAnnuncio) || "-"}</span>
        <span>${formatDateDisplayOrRaw(row.dataInizio) || "-"}</span>
        <span>${row.equipe || "-"}</span>
        <span>${row.telEquipe || "-"}</span>
        <span>${row.email || "-"}</span>
        <span>${row.luogo || "-"}</span>
        <span>${row.giorni || "-"}</span>
      </div>
    `;
    if (String(state.selectedCatechesiId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectCatechesi(row.id));
    els.catechesiListBody.appendChild(item);
  });
};

const fillTappaDetails = (row) => {
  els.tappaIdEdit.value = row.id ?? "";
  els.tappaDescrizioneEdit.value = row.descrizione || "";
};

const selectTappa = (id) => {
  const row = state.tappe.find((item) => String(item.id) === String(id));
  if (!row) {
    return;
  }
  state.selectedTappaId = row.id;
  fillTappaDetails(row);
  renderTappeList();
  openTappaModal();
};

const fillPassaggioDetails = (row) => {
  els.passaggiTappaSelect.value = row.tappaId ?? "";
  els.passaggiDiocesiSelect.value = row.diocesiId ?? "";
  updatePassaggiParrocchieOptions();
  els.passaggiParrocchiaSelect.value = row.parrocchiaId ?? "";
  if (els.passaggiComunita) {
    els.passaggiComunita.value = row.comunita || "";
  }
  els.passaggiDataConv.value = row.dataConv || "";
  els.passaggiEquipe.value = row.equipe || "";
  els.passaggiTelEquipe.value = row.telEquipe || "";
  els.passaggiEmail.value = row.email || "";
  els.passaggiLuogo.value = row.luogo || "";
};

const selectPassaggio = (id) => {
  const row = state.passaggi.find((item) => String(item.id) === String(id));
  if (!row) {
    return;
  }
  state.selectedPassaggioId = row.id;
  state.passaggiIsNew = false;
  fillPassaggioDetails(row);
  renderPassaggiList();
  updatePassaggiModalUI();
  openPassaggiModal();
};

const fillCatechesiDetails = (row) => {
  if (!els.catechesiDiocesiSelect) {
    return;
  }
  els.catechesiDiocesiSelect.value = row.diocesiId ?? "";
  updateCatechesiParrocchieOptions();
  els.catechesiParrocchiaSelect.value = row.parrocchiaId ?? "";
  els.catechesiDataAnnuncio.value = formatDateInput(row.dataAnnuncio);
  els.catechesiDataInizio.value = formatDateInput(row.dataInizio);
  els.catechesiEquipe.value = row.equipe || "";
  els.catechesiTelEquipe.value = row.telEquipe || "";
  els.catechesiEmail.value = row.email || "";
  els.catechesiLuogo.value = row.luogo || "";
  els.catechesiGiorni.value = row.giorni || "";
};

const selectCatechesi = (id) => {
  const row = state.catechesi.find((item) => String(item.id) === String(id));
  if (!row) {
    return;
  }
  state.selectedCatechesiId = row.id;
  state.catechesiIsNew = false;
  fillCatechesiDetails(row);
  renderCatechesiList();
  updateCatechesiModalUI();
  openCatechesiModal();
};

const newCatechesi = () => {
  if (isCatechesiReadOnly()) {
    setStatus("Accesso in sola lettura per le catechesi.");
    return;
  }
  state.selectedCatechesiId = null;
  state.catechesiIsNew = true;
  clearCatechesiDetails();
  updateCatechesiModalUI();
  openCatechesiModal();
};

const updateCatechesiModalUI = () => {
  const title = document.getElementById("catechesiModalTitle");
  const saveBtn = els.catechesiModalSave;
  const deleteBtn = els.catechesiModalDelete;

  if (state.catechesiIsNew) {
    if (title) title.textContent = "Nuova catechesi";
    if (saveBtn) saveBtn.textContent = "Inserisci";
    if (deleteBtn) deleteBtn.style.display = "none";
  } else {
    if (title) title.textContent = "Dettagli catechesi";
    if (saveBtn) saveBtn.textContent = "Modifica";
    if (deleteBtn) deleteBtn.style.display = "";
  }

  if (isCatechesiReadOnly()) {
    if (saveBtn) saveBtn.style.display = "none";
    if (deleteBtn) deleteBtn.style.display = "none";
  }
  applyCatechesiReadOnly();
};

const newPassaggio = () => {
  if (isPassaggiReadOnly()) {
    setStatus("Accesso in sola lettura per i passaggi.");
    return;
  }
  state.selectedPassaggioId = null;
  state.passaggiIsNew = true;
  clearPassaggiDetails();
  updatePassaggiModalUI();
  openPassaggiModal();
};

const updatePassaggiModalUI = () => {
  const title = document.getElementById("passaggiModalTitle");
  const saveBtn = els.passaggiModalSave;
  const deleteBtn = els.passaggiModalDelete;

  if (state.passaggiIsNew) {
    if (title) title.textContent = "Nuovo passaggio";
    if (saveBtn) saveBtn.textContent = "Inserisci";
    if (deleteBtn) deleteBtn.style.display = "none";
  } else {
    if (title) title.textContent = "Dettagli passaggio";
    if (saveBtn) saveBtn.textContent = "Modifica";
    if (deleteBtn) deleteBtn.style.display = "";
  }

  if (isPassaggiReadOnly()) {
    if (saveBtn) saveBtn.style.display = "none";
    if (deleteBtn) deleteBtn.style.display = "none";
  }
  applyPassaggiReadOnly();
};

const updatePassaggiParrocchieOptions = () => {
  if (!els.passaggiParrocchiaSelect) {
    return;
  }
  const diocesiId = els.passaggiDiocesiSelect ? els.passaggiDiocesiSelect.value : "";
  const source = state.parrocchieAll.length ? state.parrocchieAll : state.parrocchieList;
  const options = diocesiId
    ? source.filter(
        (row) => String(row.diocesiId) === String(diocesiId)
      )
    : [];
  const label = diocesiId ? "Seleziona parrocchia" : "Seleziona prima diocesi";
  populateSelect(els.passaggiParrocchiaSelect, options, label);
};

const updateCatechesiParrocchieOptions = () => {
  if (!els.catechesiParrocchiaSelect) {
    return;
  }
  const diocesiId = els.catechesiDiocesiSelect ? els.catechesiDiocesiSelect.value : "";
  const source = state.parrocchieAll.length ? state.parrocchieAll : state.parrocchieList;
  const options = diocesiId
    ? source.filter(
        (row) => String(row.diocesiId) === String(diocesiId)
      )
    : [];
  const label = diocesiId ? "Seleziona parrocchia" : "Seleziona prima diocesi";
  populateSelect(els.catechesiParrocchiaSelect, options, label);
};

const loadParrocchieAll = async () => {
  const res = await apiFetch("/api/parrocchie");
  if (!res.ok) {
    throw new Error("Errore caricando parrocchie");
  }
  state.parrocchieAll = await res.json();
};

const loadDiocesi = async () => {
  const res = await apiFetch("/api/diocesi");
  if (!res.ok) {
    throw new Error("Errore caricando diocesi");
  }
  state.diocesi = await res.json();
  populateSelect(els.diocesiSelect, state.diocesi, "Tutte le diocesi");
  if (els.altriDiocesiSelect) {
    populateSelect(els.altriDiocesiSelect, state.diocesi, "Tutte le diocesi");
  }
  populateSelect(els.parrocchiaDiocesiSelect, state.diocesi, "Seleziona diocesi");
  if (els.parrocchieDiocesiFilter) {
    populateSelect(els.parrocchieDiocesiFilter, state.diocesi, "Tutte le diocesi");
  }
  if (els.passaggiDiocesiSelect) {
    populateSelect(els.passaggiDiocesiSelect, state.diocesi, "Seleziona diocesi");
  }
  if (els.catechesiDiocesiFilter) {
    populateSelect(els.catechesiDiocesiFilter, state.diocesi, "Tutte le diocesi");
  }
  if (els.catechesiDiocesiSelect) {
    populateSelect(els.catechesiDiocesiSelect, state.diocesi, "Seleziona diocesi");
  }
  if (els.selezioneDiocesiSelect) {
    populateSelect(els.selezioneDiocesiSelect, state.diocesi, "Tutte le diocesi");
  }
};

const loadParrocchie = async () => {
  const diocesiId = els.diocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando parrocchie");
  }
  state.parrocchie = await res.json();
  populateSelect(els.parrocchiaSelect, state.parrocchie, "Tutte le parrocchie");
};

const loadParrocchieAltri = async () => {
  if (!els.altriDiocesiSelect || !els.altriParrocchiaSelect) {
    return;
  }
  const diocesiId = els.altriDiocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando parrocchie");
  }
  const parrocchie = await res.json();
  populateSelect(els.altriParrocchiaSelect, parrocchie, "Tutte le parrocchie");
};

const loadParrocchieList = async () => {
  const diocesiId = els.parrocchieDiocesiFilter ? els.parrocchieDiocesiFilter.value : "";
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando parrocchie");
  }
  state.parrocchieList = await res.json();
  renderParrocchieList();
};

const loadTappe = async () => {
  const res = await apiFetch("/api/tappe");
  if (!res.ok) {
    throw new Error("Errore caricando tappe");
  }
  state.tappe = await res.json();
  renderTappeList();
};

const loadPassaggi = async () => {
  const res = await apiFetch("/api/passaggi");
  if (!res.ok) {
    throw new Error("Errore caricando passaggi");
  }
  state.passaggi = await res.json();
  renderPassaggiList();
  clearPassaggiDetails();
};

const loadCatechesi = async () => {
  const res = await apiFetch("/api/catechesi");
  if (!res.ok) {
    throw new Error("Errore caricando catechesi");
  }
  state.catechesiRaw = await res.json();
  applyCatechesiFilters();
  clearCatechesiDetails();
};

const loadComunita = async (section = "comunita") => {
  const normalized = normalizeSection(section);
  const useAltri = normalized !== section;
  const diocesiSelect = useAltri ? els.altriDiocesiSelect : els.diocesiSelect;
  const parrocchiaSelect = useAltri ? els.altriParrocchiaSelect : els.parrocchiaSelect;
  const params = new URLSearchParams();
  if (diocesiSelect && diocesiSelect.value) {
    params.set("diocesiId", diocesiSelect.value);
  }
  if (parrocchiaSelect && parrocchiaSelect.value) {
    params.set("parrocchiaId", parrocchiaSelect.value);
  }
  const url = params.toString() ? `/api/comunita?${params.toString()}` : "/api/comunita";
  const res = await apiFetch(url);
  if (!res.ok) {
    throw new Error("Errore caricando comunita");
  }
  const rows = await res.json();
  if (useAltri) {
    state.altriRaw = rows;
    state.altriFratelli = filterAltriFratelliRows(rows);
    renderComunitaList(state.altriFratelli, els.altriListBody, els.altriListCount);
  } else {
    state.comunitaRaw = rows;
    state.comunita = filterComunitaRows(rows);
    renderComunitaList(state.comunita, els.listBody, els.listCount);
  }
  clearComunitaDetails();
};
const refreshActive = async () => {
  try {
    setStatus("Aggiornamento in corso...");
    if (state.activeSection === "comunita") {
      await loadDiocesi();
      await loadParrocchie();
      await loadComunita("comunita");
    }
    if (state.activeSection === "altri-fratelli") {
      await loadDiocesi();
      await loadParrocchieAltri();
      await loadComunita("altri-fratelli");
    }
    if (state.activeSection === "diocesi") {
      await loadDiocesi();
      renderDiocesiList();
      clearDiocesiDetails();
    }
    if (state.activeSection === "parrocchie") {
      await loadDiocesi();
      await loadParrocchieList();
      clearParrocchiaDetails();
    }
    if (state.activeSection === "tappe") {
      await loadTappe();
      clearTappeDetails();
    }
    if (state.activeSection === "passaggi") {
      await loadDiocesi();
      await loadParrocchieAll();
      await loadParrocchieList();
      await loadTappe();
      populateSelect(els.passaggiTappaSelect, state.tappe, "Seleziona tappa");
      populateSelect(els.passaggiDiocesiSelect, state.diocesi, "Seleziona diocesi");
      updatePassaggiParrocchieOptions();
      await loadPassaggi();
    }
    if (state.activeSection === "catechesi") {
      await loadDiocesi();
      await loadParrocchieAll();
      await loadParrocchieList();
      populateSelect(els.catechesiDiocesiSelect, state.diocesi, "Seleziona diocesi");
      updateCatechesiParrocchieOptions();
      if (els.catechesiDiocesiFilter) {
        populateSelect(els.catechesiDiocesiFilter, state.diocesi, "Tutte le diocesi");
      }
      if (els.catechesiParrocchiaFilter) {
        populateSelect(els.catechesiParrocchiaFilter, state.parrocchieList, "Tutte le parrocchie");
      }
      await loadCatechesi();
    }
    if (state.activeSection === "selezione-daniele") {
      await loadDiocesi();
      await loadSelezioneParrocchie();
      await loadSelezioneComunita();
      clearSelezioneOutput();
    }
    if (state.activeSection === "gmg-seul") {
      await loadDiocesi();
      await loadParrocchieAll();
      await loadGmgComunitaOptions();
      if (!state.gmgColumns.length) {
        await loadGmgSchema();
      }
      populateSelect(els.gmgDiocesiSelect, state.diocesi, "Tutte le diocesi");
      await loadGmgParrocchie();
      await loadGmgRows();
      closeGmgDetail();
    }
    setStatus("Pronto.");
  } catch (error) {
    setStatus(error.message);
  }
};

const saveComunita = async () => {
  const comunitaValue = document.getElementById("comunita").value.trim();
  const payload = {
    comunita: comunitaValue,
    numerocatechisti: document.getElementById("numerocatechisti").value,
    NTC: document.getElementById("NTC").value,
    NRF: document.getElementById("NRF").value,
    nata: document.getElementById("nata").value,
    dataPassaggio: document.getElementById("dataPassaggio").value,
    responsabile: document.getElementById("responsabile").value,
    telefono: document.getElementById("telefono").value,
    email: document.getElementById("email").value,
    collaboratoreZona: document.getElementById("collaboratoreZona").checked,
    backup: document.getElementById("backup").checked,
    ostiario: document.getElementById("ostiario").checked,
    primaComunita: document.getElementById("primaComunita").checked,
    altrecomunita: document.getElementById("altrecomunita").checked,
    nomail: document.getElementById("nomail").checked,
    carcere: document.getElementById("carcere").checked,
    scrutatio: document.getElementById("scrutatio").checked,
    pellegrinaggi: document.getElementById("pellegrinaggi").checked,
    postCresima: document.getElementById("postCresima").checked,
    seguitaitineranti: document.getElementById("seguitaitineranti").checked,
    inizioCorsoItineranti: document.getElementById("inizioCorsoItineranti").checked,
    inizioCorsoResponsabili: document.getElementById("inizioCorsoResponsabili").checked,
    deveFareAnnuncio: document.getElementById("deveFareAnnuncio").checked,
    contaPerComunita: document.getElementById("contaPerComunita").checked,
  };

  if (state.comunitaIsNew) {
    const { diocesiSelect, parrocchiaSelect } = getComunitaFilterSelects();
    const diocesiId = diocesiSelect ? diocesiSelect.value : "";
    const parrocchiaId = parrocchiaSelect ? parrocchiaSelect.value : "";
    if (!diocesiId || !parrocchiaId) {
      setStatus("Seleziona diocesi e parrocchia prima di inserire una comunita.");
      return;
    }
    if (!comunitaValue) {
      setStatus("Inserisci il nome della comunita.");
      return;
    }

    payload.diocesiId = diocesiId;
    payload.parrocchiaId = parrocchiaId;

    try {
      setStatus("Inserimento in corso...");
      const res = await apiFetch("/api/comunita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Errore durante l'inserimento");
      }

      setStatus("Inserito.");
      await loadComunita(getComunitaSectionForLoad());
      closeComunitaModal();
    } catch (error) {
      setStatus(error.message);
    }
    return;
  }

  if (!state.selectedComunitaId) {
    setStatus("Seleziona una comunita prima di salvare.");
    return;
  }

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/comunita/${encodeURIComponent(state.selectedComunitaId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Errore durante il salvataggio");
    }

    setStatus("Salvato.");
    closeComunitaModal();
    await loadComunita(getComunitaSectionForLoad());
    if (state.activeSection === "selezione-daniele") {
      await loadSelezioneComunita();
      const refreshedRows = applySelezioneMaskFilters(state.selezioneFilteredRows);
      state.selezioneRows = mapSelezioneOutputRows(refreshedRows);
      renderSelezioneOutput(state.selezioneRows);
    }
  } catch (error) {
    setStatus(error.message);
  }
};

const deleteComunita = async () => {
  if (!state.selectedComunitaId) {
    setStatus("Seleziona una comunita prima di cancellare.");
    return;
  }

  if (!confirm("Vuoi cancellare questa comunita?")) {
    return;
  }

  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/comunita/${encodeURIComponent(state.selectedComunitaId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Errore durante la cancellazione");
    }

    setStatus("Cancellata.");
    await loadComunita(getComunitaSectionForLoad());
    closeComunitaModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const saveDiocesi = async () => {
  if (!state.selectedDiocesiId) {
    setStatus("Seleziona una diocesi prima di salvare.");
    return;
  }

  const payload = {
    descrizione: els.diocesiDescrizioneEdit.value,
    vescovo: els.diocesiVescovoEdit.value,
    telefono: els.diocesiTelefonoEdit.value,
    email: els.diocesiEmailEdit.value,
  };

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/diocesi/${encodeURIComponent(state.selectedDiocesiId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Errore durante il salvataggio");
    }

    setStatus("Salvato.");
    await loadDiocesi();
    renderDiocesiList();
  } catch (error) {
    setStatus(error.message);
  }
};

const saveParrocchia = async () => {
  if (!state.selectedParrocchiaId) {
    setStatus("Seleziona una parrocchia prima di salvare.");
    return;
  }

  const diocesiId = els.parrocchiaDiocesiSelect.value;
  if (!diocesiId) {
    setStatus("Seleziona una diocesi per la parrocchia.");
    return;
  }

  const payload = {
    descrizione: els.parrocchiaDescrizioneEdit.value,
    diocesiId,
    parroco: els.parrocchiaParrocoEdit.value,
    telefono: els.parrocchiaTelefonoEdit.value,
    email: els.parrocchiaEmailEdit.value,
  };

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/parrocchie/${encodeURIComponent(state.selectedParrocchiaId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Errore durante il salvataggio");
    }

    setStatus("Salvato.");
    await loadParrocchieList();
  } catch (error) {
    setStatus(error.message);
  }
};

const saveTappa = async () => {
  if (!state.selectedTappaId) {
    setStatus("Seleziona una tappa prima di salvare.");
    return;
  }

  const payload = {
    descrizione: els.tappaDescrizioneEdit.value,
  };

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/tappe/${encodeURIComponent(state.selectedTappaId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Errore durante il salvataggio");
    }

    setStatus("Salvato.");
    await loadTappe();
  } catch (error) {
    setStatus(error.message);
  }
};

const savePassaggio = async () => {
  if (isPassaggiReadOnly()) {
    setStatus("Accesso in sola lettura per i passaggi.");
    return;
  }
  if (state.passaggiIsNew) {
    // Inserimento
    const payload = {
      tappaId: els.passaggiTappaSelect.value,
      diocesiId: els.passaggiDiocesiSelect.value,
      parrocchiaId: els.passaggiParrocchiaSelect.value,
      comunita: els.passaggiComunita ? els.passaggiComunita.value : "",
      dataConv: els.passaggiDataConv.value,
      equipe: els.passaggiEquipe.value,
      telEquipe: els.passaggiTelEquipe.value,
      email: els.passaggiEmail.value,
      luogo: els.passaggiLuogo.value,
    };

    try {
      setStatus("Inserimento in corso...");
      const res = await apiFetch("/api/passaggi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Errore durante l'inserimento");
      }

      setStatus("Inserito.");
      await loadPassaggi();
      closePassaggiModal();
    } catch (error) {
      setStatus(error.message);
    }
  } else {
    // Modifica
    if (!state.selectedPassaggioId) {
      setStatus("Seleziona un passaggio prima di salvare.");
      return;
    }

    const payload = {
      tappaId: els.passaggiTappaSelect.value,
      diocesiId: els.passaggiDiocesiSelect.value,
      parrocchiaId: els.passaggiParrocchiaSelect.value,
      comunita: els.passaggiComunita ? els.passaggiComunita.value : "",
      dataConv: els.passaggiDataConv.value,
      equipe: els.passaggiEquipe.value,
      telEquipe: els.passaggiTelEquipe.value,
      email: els.passaggiEmail.value,
      luogo: els.passaggiLuogo.value,
    };

    try {
      setStatus("Salvataggio in corso...");
      const res = await apiFetch(`/api/passaggi/${encodeURIComponent(state.selectedPassaggioId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Errore durante il salvataggio");
      }

      setStatus("Salvato.");
      await loadPassaggi();
    } catch (error) {
      setStatus(error.message);
    }
  }
};

const saveCatechesi = async () => {
  if (isCatechesiReadOnly()) {
    setStatus("Accesso in sola lettura per le catechesi.");
    return;
  }

  const payload = {
    diocesiId: els.catechesiDiocesiSelect.value,
    parrocchiaId: els.catechesiParrocchiaSelect.value,
    dataAnnuncio: els.catechesiDataAnnuncio.value,
    dataInizio: els.catechesiDataInizio.value,
    equipe: els.catechesiEquipe.value,
    telEquipe: els.catechesiTelEquipe.value,
    email: els.catechesiEmail.value,
    luogo: els.catechesiLuogo.value,
    giorni: els.catechesiGiorni.value,
  };

  if (state.catechesiIsNew) {
    try {
      setStatus("Inserimento in corso...");
      const res = await apiFetch("/api/catechesi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Errore durante l'inserimento");
      }

      setStatus("Inserito.");
      await loadCatechesi();
      closeCatechesiModal();
    } catch (error) {
      setStatus(error.message);
    }
    return;
  }

  if (!state.selectedCatechesiId) {
    setStatus("Seleziona una catechesi prima di salvare.");
    return;
  }

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/catechesi/${encodeURIComponent(state.selectedCatechesiId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error("Errore durante il salvataggio");
    }

    setStatus("Salvato.");
    await loadCatechesi();
  } catch (error) {
    setStatus(error.message);
  }
};

const saveCurrent = async () => {
  if (state.activeSection === "comunita" || state.activeSection === "altri-fratelli") {
    await saveComunita();
    return;
  }
  if (state.activeSection === "diocesi") {
    await saveDiocesi();
    return;
  }
  if (state.activeSection === "parrocchie") {
    await saveParrocchia();
    return;
  }
  if (state.activeSection === "tappe") {
    await saveTappa();
    return;
  }
  if (state.activeSection === "passaggi") {
    await savePassaggio();
    return;
  }
  if (state.activeSection === "catechesi") {
    await saveCatechesi();
    return;
  }
  if (state.activeSection === "selezione-daniele") {
    await generateSelezioneOutput();
  }
};

const deleteDiocesi = async () => {
  if (!state.selectedDiocesiId) {
    setStatus("Seleziona una diocesi prima di cancellare.");
    return;
  }

  if (!confirm("Vuoi cancellare questa diocesi?")) {
    return;
  }

  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/diocesi/${encodeURIComponent(state.selectedDiocesiId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Errore durante la cancellazione");
    }

    setStatus("Cancellata.");
    await loadDiocesi();
    renderDiocesiList();
    closeDiocesiModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const deleteParrocchia = async () => {
  if (!state.selectedParrocchiaId) {
    setStatus("Seleziona una parrocchia prima di cancellare.");
    return;
  }

  if (!confirm("Vuoi cancellare questa parrocchia?")) {
    return;
  }

  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/parrocchie/${encodeURIComponent(state.selectedParrocchiaId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Errore durante la cancellazione");
    }

    setStatus("Cancellata.");
    await loadParrocchieList();
    closeParrocchiaModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const deleteTappa = async () => {
  if (!state.selectedTappaId) {
    setStatus("Seleziona una tappa prima di cancellare.");
    return;
  }

  if (!confirm("Vuoi cancellare questa tappa?")) {
    return;
  }

  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/tappe/${encodeURIComponent(state.selectedTappaId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Errore durante la cancellazione");
    }

    setStatus("Cancellata.");
    await loadTappe();
    closeTappaModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const deletePassaggio = async () => {
  if (isPassaggiReadOnly()) {
    setStatus("Accesso in sola lettura per i passaggi.");
    return;
  }
  if (!state.selectedPassaggioId) {
    setStatus("Seleziona un passaggio prima di cancellare.");
    return;
  }

  if (!confirm("Vuoi cancellare questo passaggio?")) {
    return;
  }

  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/passaggi/${encodeURIComponent(state.selectedPassaggioId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Errore durante la cancellazione");
    }

    setStatus("Cancellato.");
    await loadPassaggi();
    closePassaggiModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const deleteCatechesi = async () => {
  if (isCatechesiReadOnly()) {
    setStatus("Accesso in sola lettura per le catechesi.");
    return;
  }
  if (!state.selectedCatechesiId) {
    setStatus("Seleziona una catechesi prima di cancellare.");
    return;
  }

  if (!confirm("Vuoi cancellare questa catechesi?")) {
    return;
  }

  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/catechesi/${encodeURIComponent(state.selectedCatechesiId)}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Errore durante la cancellazione");
    }

    setStatus("Cancellata.");
    await loadCatechesi();
    closeCatechesiModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const dangerState = {
  action: null,
};

const openDangerModal = ({ title, text, action }) => {
  if (!els.dangerModal) {
    return;
  }
  dangerState.action = action;
  if (els.dangerModalText) {
    els.dangerModalText.textContent = text;
  }
  if (title) {
    const titleEl = document.getElementById("dangerModalTitle");
    if (titleEl) {
      titleEl.textContent = title;
    }
  }
  if (els.dangerConfirmInput) {
    els.dangerConfirmInput.value = "";
  }
  els.dangerModal.classList.add("is-open");
  els.dangerModal.setAttribute("aria-hidden", "false");
};

const closeDangerModal = () => {
  if (!els.dangerModal) {
    return;
  }
  els.dangerModal.classList.remove("is-open");
  els.dangerModal.setAttribute("aria-hidden", "true");
  dangerState.action = null;
};

const deleteAllPassaggi = () => {
  if (isPassaggiReadOnly()) {
    setStatus("Accesso in sola lettura per i passaggi.");
    return;
  }
  openDangerModal({
    title: "Cancella tutti i passaggi",
    text: "Questa operazione elimina tutti i passaggi e non puo essere annullata.",
    action: async () => {
      try {
        setStatus("Cancellazione totale in corso...");
        const res = await apiFetch("/api/passaggi", { method: "DELETE" });
        if (!res.ok) {
          throw new Error("Errore durante la cancellazione");
        }
        setStatus("Tutti i passaggi eliminati.");
        await loadPassaggi();
      } catch (error) {
        setStatus(error.message);
      }
    },
  });
};

const deleteAllCatechesi = () => {
  if (isCatechesiReadOnly()) {
    setStatus("Accesso in sola lettura per le catechesi.");
    return;
  }
  openDangerModal({
    title: "Cancella tutte le catechesi",
    text: "Questa operazione elimina tutte le catechesi e non puo essere annullata.",
    action: async () => {
      try {
        setStatus("Cancellazione totale in corso...");
        const res = await apiFetch("/api/catechesi", { method: "DELETE" });
        if (!res.ok) {
          throw new Error("Errore durante la cancellazione");
        }
        setStatus("Tutte le catechesi eliminate.");
        await loadCatechesi();
      } catch (error) {
        setStatus(error.message);
      }
    },
  });
};

const setActiveSection = async (section) => {
  if (!hasSectionAccess(section)) {
    setStatus("Accesso negato.");
    return;
  }
  if (state.activeSection === section) {
    setViewSwitchActive(section);
    return;
  }
  state.activeSection = section;
  els.sections.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.section === section);
  });
  els.menuButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });
  setViewSwitchActive(section);
  await refreshActive();
  applyPassaggiReadOnly();
  applyCatechesiReadOnly();
};

els.diocesiSelect.addEventListener("change", async () => {
  await loadParrocchie();
  await loadComunita("comunita");
});

if (els.altriDiocesiSelect) {
  els.altriDiocesiSelect.addEventListener("change", async () => {
    await loadParrocchieAltri();
    await loadComunita("altri-fratelli");
  });
}

if (els.gmgDiocesiSelect) {
  els.gmgDiocesiSelect.addEventListener("change", async () => {
    await loadGmgParrocchie();
    await loadGmgRows();
    closeGmgDetail();
  });
}

if (els.gmgParrocchiaSelect) {
  els.gmgParrocchiaSelect.addEventListener("change", async () => {
    await loadGmgRows();
    closeGmgDetail();
  });
}

if (els.parrocchieDiocesiFilter) {
  els.parrocchieDiocesiFilter.addEventListener("change", loadParrocchieList);
}

if (els.passaggiInsertBtn) {
  els.passaggiInsertBtn.addEventListener("click", newPassaggio);
}

if (els.passaggiDeleteAllBtn) {
  els.passaggiDeleteAllBtn.addEventListener("click", deleteAllPassaggi);
}

if (els.comunitaInsertBtn) {
  els.comunitaInsertBtn.addEventListener("click", newComunita);
}

if (els.altriInsertBtn) {
  els.altriInsertBtn.addEventListener("click", newComunita);
}

if (els.catechesiInsertBtn) {
  els.catechesiInsertBtn.addEventListener("click", newCatechesi);
}

if (els.catechesiDeleteAllBtn) {
  els.catechesiDeleteAllBtn.addEventListener("click", deleteAllCatechesi);
}

if (els.gmgInsertBtn) {
  els.gmgInsertBtn.addEventListener("click", newGmgRow);
}

if (els.gmgExportCsvBtn) {
  els.gmgExportCsvBtn.addEventListener("click", exportGmgSeulCsv);
}

if (els.gmgSaveBtn) {
  els.gmgSaveBtn.addEventListener("click", saveGmgRow);
}

if (els.gmgDeleteBtn) {
  els.gmgDeleteBtn.addEventListener("click", deleteGmgRow);
}

if (els.gmgCloseBtn) {
  els.gmgCloseBtn.addEventListener("click", closeGmgDetail);
}

els.parrocchiaSelect.addEventListener("change", () => loadComunita("comunita"));
if (els.altriParrocchiaSelect) {
  els.altriParrocchiaSelect.addEventListener("change", () =>
    loadComunita("altri-fratelli")
  );
}
if (els.selezioneDiocesiSelect) {
  els.selezioneDiocesiSelect.addEventListener("change", async () => {
    await loadSelezioneParrocchie();
    await loadSelezioneComunita();
    clearSelezioneOutput();
  });
}
if (els.selezioneParrocchiaSelect) {
  els.selezioneParrocchiaSelect.addEventListener("change", async () => {
    await loadSelezioneComunita();
    clearSelezioneOutput();
  });
}
[
  els.selezioneCollaboratoreZona,
  els.selezioneOstiario,
  els.selezionePrimaComunita,
  els.selezioneItineranti,
  els.selezioneScrutatio,
  els.selezionePellegrinaggi,
  els.selezionePostcresima,
  els.selezioneDeveFareAnnuncio,
  els.selezioneInizioCorsoCatechisti,
  els.selezioneInizioCorsoResponsabili,
].forEach((checkbox) => {
  if (checkbox) {
    checkbox.addEventListener("change", clearSelezioneOutput);
  }
});
if (els.selezioneGenerateBtn) {
  els.selezioneGenerateBtn.addEventListener("click", generateSelezioneOutput);
}
if (els.selezioneExportCsvBtn) {
  els.selezioneExportCsvBtn.addEventListener("click", exportSelezioneCsv);
}
if (els.selezioneResetBtn) {
  els.selezioneResetBtn.addEventListener("click", resetSelezioneForm);
}
if (els.refreshBtn) {
  els.refreshBtn.addEventListener("click", refreshActive);
}
if (els.saveBtn) {
  els.saveBtn.addEventListener("click", saveCurrent);
}
els.comunitaModalClose.addEventListener("click", closeComunitaModal);
els.comunitaModalSave.addEventListener("click", saveComunita);
els.comunitaModalDelete.addEventListener("click", deleteComunita);
els.comunitaModal.addEventListener("click", (event) => {
  if (event.target && event.target.dataset && event.target.dataset.close) {
    closeComunitaModal();
  }
});
els.diocesiModalClose.addEventListener("click", closeDiocesiModal);
els.diocesiModalSave.addEventListener("click", saveDiocesi);
els.diocesiModalDelete.addEventListener("click", deleteDiocesi);
els.diocesiModal.addEventListener("click", (event) => {
  if (event.target && event.target.dataset && event.target.dataset.close) {
    closeDiocesiModal();
  }
});
els.parrocchiaModalClose.addEventListener("click", closeParrocchiaModal);
els.parrocchiaModalSave.addEventListener("click", saveParrocchia);
els.parrocchiaModalDelete.addEventListener("click", deleteParrocchia);
els.parrocchiaModal.addEventListener("click", (event) => {
  if (event.target && event.target.dataset && event.target.dataset.close) {
    closeParrocchiaModal();
  }
});
els.tappaModalClose.addEventListener("click", closeTappaModal);
els.tappaModalSave.addEventListener("click", saveTappa);
els.tappaModalDelete.addEventListener("click", deleteTappa);
els.tappaModal.addEventListener("click", (event) => {
  if (event.target && event.target.dataset && event.target.dataset.close) {
    closeTappaModal();
  }
});
els.passaggiModalClose.addEventListener("click", closePassaggiModal);
els.passaggiModalSave.addEventListener("click", savePassaggio);
els.passaggiModalDelete.addEventListener("click", deletePassaggio);
els.passaggiModal.addEventListener("click", (event) => {
  if (event.target && event.target.dataset && event.target.dataset.close) {
    closePassaggiModal();
  }
});
if (els.catechesiModalClose) {
  els.catechesiModalClose.addEventListener("click", closeCatechesiModal);
}
if (els.catechesiModalSave) {
  els.catechesiModalSave.addEventListener("click", saveCatechesi);
}
if (els.catechesiModalDelete) {
  els.catechesiModalDelete.addEventListener("click", deleteCatechesi);
}
if (els.catechesiModal) {
  els.catechesiModal.addEventListener("click", (event) => {
    if (event.target && event.target.dataset && event.target.dataset.close) {
      closeCatechesiModal();
    }
  });
}
if (els.passaggiDiocesiSelect) {
  els.passaggiDiocesiSelect.addEventListener("change", updatePassaggiParrocchieOptions);
}
if (els.viewSwitchButtons) {
  els.viewSwitchButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const section = button.dataset.section;
      if (!section) {
        return;
      }
      await setActiveSection(section);
    });
  });
}
if (els.catechesiDiocesiSelect) {
  els.catechesiDiocesiSelect.addEventListener("change", updateCatechesiParrocchieOptions);
}
if (els.catechesiDiocesiFilter) {
  els.catechesiDiocesiFilter.addEventListener("change", applyCatechesiFilters);
}
if (els.catechesiParrocchiaFilter) {
  els.catechesiParrocchiaFilter.addEventListener("change", applyCatechesiFilters);
}
if (els.catechesiSearch) {
  els.catechesiSearch.addEventListener("input", applyCatechesiFilters);
}
document.querySelectorAll(".list-grid--catechesi span[data-sort]").forEach((item) => {
  item.addEventListener("click", () => {
    const key = item.dataset.sort;
    if (!key) {
      return;
    }
    if (state.catechesiSort.key === key) {
      state.catechesiSort.direction =
        state.catechesiSort.direction === "asc" ? "desc" : "asc";
    } else {
      state.catechesiSort.key = key;
      state.catechesiSort.direction = "asc";
    }
    applyCatechesiFilters();
  });
});
if (els.dangerModalClose) {
  els.dangerModalClose.addEventListener("click", closeDangerModal);
}
if (els.dangerModal) {
  els.dangerModal.addEventListener("click", (event) => {
    if (event.target && event.target.dataset && event.target.dataset.close) {
      closeDangerModal();
    }
  });
}
if (els.dangerForm) {
  els.dangerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const phrase = "Confermo eliminazione";
    const value = els.dangerConfirmInput ? els.dangerConfirmInput.value.trim() : "";
    if (value !== phrase) {
      setStatus("Conferma non valida.");
      return;
    }
    const action = dangerState.action;
    closeDangerModal();
    if (typeof action === "function") {
      await action();
    }
  });
}
els.menuButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    await setActiveSection(button.dataset.section);
  });
});

window.initApp = () => {
  if (state.appInitialized) {
    return;
  }
  state.appInitialized = true;
  loadTappe();
  clearSelezioneOutput();
  setStatus("Pronto.");
};

// Remove custom menu hiding logic. Menu hiding is handled by updateMenuAccess in auth.js based on permissions.
