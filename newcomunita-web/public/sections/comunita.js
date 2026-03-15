import { state, els } from "../js/state.js";
import {
  setStatus,
  formatDateInput,
  formatDateDisplay,
  isPlaceholderValue,
  parseComunitaNumber,
  filterComunitaRows,
  filterAltriFratelliRows,
  getComunitaSectionForLoad,
  getComunitaFilterSelects,
  populateSelect,
  normalizeSection,
} from "../js/utils.js";
import { apiFetch } from "../js/api.js";
// Funzione di esportazione CSV per Comunità
function exportComunitaCsv() {
  const diocesi = els.diocesiSelect?.options[els.diocesiSelect.selectedIndex]?.text || "";
  const rows = state.comunita || [];
  if (!rows.length) return;
  // Intestazione e ordine richiesto
  const headerFields = [
    "Cod.",
    "Cod Diocesi",
    "Diocesi",
    "Parrocchia",
    "Desc. Parrocchia",
    "Codice Tappa",
    "Tappa",
    "Nr.Com.",
    "Data Tappa",
    "Nr Fratelli",
    "Nr Catechisti",
    "Responsbile",
    "E-Mail Resp.",
    "Telefono Resp.",
    "Anno Nascita",
    "E’ una Com.",
    "Equipe Cate.",
    "Capo Equipe",
    "Telefono Capo Eq",
    "E-Mail Capo Eq",
    "Altri equipe 1",
    "Altri equipe 2",
    "Altri equipe 3",
    "Altri equipe 4",
    "Altri equipe 5",
    "Altri equipe 6",
    "Altri equipe 7",
    "Altri equipe 8",
    "Altri equipe 9",
    "Altri equipe 10",
    "Seguita da Iti.",
    "1° Com.",
    "Altre Com.",
    "Col. Zona",
    "Ostiario",
    "Post Cresima",
    "Carcere",
    "Fa Annuncio",
    "Pellegrinaggi",
    "Inizio Corso Iti",
    "Inizio Corso res",
    "Scrutatio",
    "Valido"
  ];
  const csvRows = rows.map(row => ({
    "Cod.": row.id ?? "",
    "Cod Diocesi": row.diocesiId ?? "",
    "Diocesi": row.diocesiDescrizione ?? "",
    "Parrocchia": row.parrocchiaId ?? "",
    "Desc. Parrocchia": row.parrocchiaDescrizione ?? "",
    "Codice Tappa": row.tappaId ?? "",
    "Tappa": row.tappaDescrizione ?? "",
    "Nr.Com.": row.comunita ?? "",
    "Data Tappa": row.dataTappa ?? "",
    "Nr Fratelli": row.nrFratelli ?? "",
    "Nr Catechisti": row.nrCatechisti ?? "",
    "Responsbile": row.nomeResponsabile ?? "",
    "E-Mail Resp.": row.emailResponsabile ?? "",
    "Telefono Resp.": row.telefonoResponsabile ?? "",
    "Anno Nascita": row.pedriodoNascita ?? "",
    "E’ una Com.": row.eUnaComunita ?? "",
    "Equipe Cate.": row.equipeCatechisti ?? "",
    "Capo Equipe": row.capoEquipe ?? "",
    "Telefono Capo Eq": row.telefonoCapoEquipe ?? "",
    "E-Mail Capo Eq": row.emailCapoEquipe ?? "",
    "Altri equipe 1": row.fratello1 ?? "",
    "Altri equipe 2": row.fratello2 ?? "",
    "Altri equipe 3": row.fratello3 ?? "",
    "Altri equipe 4": row.fratello4 ?? "",
    "Altri equipe 5": row.fratello5 ?? "",
    "Altri equipe 6": row.fratello6 ?? "",
    "Altri equipe 7": row.fratello7 ?? "",
    "Altri equipe 8": row.fratello8 ?? "",
    "Altri equipe 9": row.fratello9 ?? "",
    "Altri equipe 10": row.fratello10 ?? "",
    "Seguita da Iti.": row.seguitaitineranti ?? "",
    "1° Com.": row.primaComunita ?? "",
    "Altre Com.": row.altrecomunita ?? "",
    "Col. Zona": row.collaboratoreZona ?? "",
    "Ostiario": row.ostiario ?? "",
    "Post Cresima": row.postCresima ?? "",
    "Carcere": row.catechesiInCarcere ?? "",
    "Fa Annuncio": row.deveFareAnnuncio ?? "",
    "Pellegrinaggi": row.pellegrinaggiRagazzi ?? "",
    "Inizio Corso Iti": row.corsoItineranti ?? "",
    "Inizio Corso res": row.corsoResponsabili ?? "",
    "Scrutatio": row.scrutatio ?? "",
    "Valido": row.cancellato ?? ""
  }));
  const csv = [
    headerFields.join(";"),
    ...csvRows.map(r => headerFields.map(f => `"${String(r[f]).replace(/"/g, '""')}"`).join(";"))
  ].join("\r\n");
  const filename = `Comunità_${diocesi}.csv`;
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Funzione di esportazione CSV per Altri Fratelli
function exportAltriCsv() {
  const diocesi = els.altriDiocesiSelect?.options[els.altriDiocesiSelect.selectedIndex]?.text || "";
  const rows = state.altriFratelli || [];
  if (!rows.length) return;
  // Intestazione e ordine richiesto
  const headerFields = [
    "Cod.",
    "Cod Diocesi",
    "Diocesi",
    "Parrocchia",
    "Desc. Parrocchia",
    "Codice Tappa",
    "Tappa",
    "Nr.Com.",
    "Data Tappa",
    "Nr Fratelli",
    "Nr Catechisti",
    "Responsbile",
    "E-Mail Resp.",
    "Telefono Resp.",
    "Anno Nascita",
    "E’ una Com.",
    "Equipe Cate.",
    "Capo Equipe",
    "Telefono Capo Eq",
    "E-Mail Capo Eq",
    "Altri equipe 1",
    "Altri equipe 2",
    "Altri equipe 3",
    "Altri equipe 4",
    "Altri equipe 5",
    "Altri equipe 6",
    "Altri equipe 7",
    "Altri equipe 8",
    "Altri equipe 9",
    "Altri equipe 10",
    "Seguita da Iti.",
    "1° Com.",
    "Altre Com.",
    "Col. Zona",
    "Ostiario",
    "Post Cresima",
    "Carcere",
    "Fa Annuncio",
    "Pellegrinaggi",
    "Inizio Corso Iti",
    "Inizio Corso res",
    "Scrutatio",
    "Valido"
  ];
  const csvRows = rows.map(row => ({
    "Cod.": row.id ?? "",
    "Cod Diocesi": row.diocesiId ?? "",
    "Diocesi": row.diocesiDescrizione ?? "",
    "Parrocchia": row.parrocchiaId ?? "",
    "Desc. Parrocchia": row.parrocchiaDescrizione ?? "",
    "Codice Tappa": row.tappaId ?? "",
    "Tappa": row.tappaDescrizione ?? "",
    "Nr.Com.": row.comunita ?? "",
    "Data Tappa": row.dataTappa ?? "",
    "Nr Fratelli": row.nrFratelli ?? "",
    "Nr Catechisti": row.nrCatechisti ?? "",
    "Responsbile": row.nomeResponsabile ?? "",
    "E-Mail Resp.": row.emailResponsabile ?? "",
    "Telefono Resp.": row.telefonoResponsabile ?? "",
    "Anno Nascita": row.pedriodoNascita ?? "",
    "E’ una Com.": row.eUnaComunita ?? "",
    "Equipe Cate.": row.equipeCatechisti ?? "",
    "Capo Equipe": row.capoEquipe ?? "",
    "Telefono Capo Eq": row.telefonoCapoEquipe ?? "",
    "E-Mail Capo Eq": row.emailCapoEquipe ?? "",
    "Altri equipe 1": row.fratello1 ?? "",
    "Altri equipe 2": row.fratello2 ?? "",
    "Altri equipe 3": row.fratello3 ?? "",
    "Altri equipe 4": row.fratello4 ?? "",
    "Altri equipe 5": row.fratello5 ?? "",
    "Altri equipe 6": row.fratello6 ?? "",
    "Altri equipe 7": row.fratello7 ?? "",
    "Altri equipe 8": row.fratello8 ?? "",
    "Altri equipe 9": row.fratello9 ?? "",
    "Altri equipe 10": row.fratello10 ?? "",
    "Seguita da Iti.": row.seguitaitineranti ?? "",
    "1° Com.": row.primaComunita ?? "",
    "Altre Com.": row.altrecomunita ?? "",
    "Col. Zona": row.collaboratoreZona ?? "",
    "Ostiario": row.ostiario ?? "",
    "Post Cresima": row.postCresima ?? "",
    "Carcere": row.catechesiInCarcere ?? "",
    "Fa Annuncio": row.deveFareAnnuncio ?? "",
    "Pellegrinaggi": row.pellegrinaggiRagazzi ?? "",
    "Inizio Corso Iti": row.corsoItineranti ?? "",
    "Inizio Corso res": row.corsoResponsabili ?? "",
    "Scrutatio": row.scrutatio ?? "",
    "Valido": row.cancellato ?? ""
  }));
  const csv = [
    headerFields.join(";"),
    ...csvRows.map(r => headerFields.map(f => `"${String(r[f]).replace(/"/g, '""')}"`).join(";"))
  ].join("\r\n");
  const filename = `AltriFratelli_${diocesi}.csv`;
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Collega i pulsanti CSV
document.addEventListener("DOMContentLoaded", () => {
  const comunitaCsvBtn = document.getElementById("comunitaExportCsvBtn");
  if (comunitaCsvBtn) comunitaCsvBtn.addEventListener("click", exportComunitaCsv);
  const altriCsvBtn = document.getElementById("altriExportCsvBtn");
  if (altriCsvBtn) altriCsvBtn.addEventListener("click", exportAltriCsv);
});

export const clearComunitaDetails = () => {
  els.form.reset();
  state.selectedComunitaId = null;
};

// Campi nascosti in modalità "Altri Fratelli"
const ALTRI_HIDDEN_FIELD_IDS = [
  "nrCatechisti", "pedriodoNascita",
  "dataTappa", "nrFratelli",
  "equipeCatechisti", "capoEquipe", "telefonoCapoEquipe", "emailCapoEquipe",
  "fratello1", "fratello2", "fratello3", "fratello4", "fratello5",
  "fratello6", "fratello7", "fratello8", "fratello9", "fratello10",
  "eUnaComunita", "primaComunita", "altrecomunita",
  "corsoItineranti", "corsoResponsabili", "seguitaitineranti", "cancellato",
];

export const loadModalAltriParrocchie = async (diocesiId, selectedParrocchiaId = "") => {
  const modalParrocchiaSelect = document.getElementById("modalAltriParrocchiaSelect");
  if (!modalParrocchiaSelect) return;
  try {
    const url = diocesiId
      ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
      : "/api/parrocchie";
    const res = await apiFetch(url);
    if (!res.ok) return;
    const parrocchie = await res.json();
    populateSelect(modalParrocchiaSelect, parrocchie, "Seleziona parrocchia");
    if (selectedParrocchiaId) {
      modalParrocchiaSelect.value = String(selectedParrocchiaId);
    }
  } catch (e) {
    // ignore
  }
};

export const applyComunitaModalMode = (source) => {
  const isAltri = source === "altriFratelli";

  // Diocesi: text input vs select
  const fieldDiocesiText = document.getElementById("modalFieldDiocesi");
  const fieldDiocesiSelect = document.getElementById("modalFieldAltriDiocesi");
  if (fieldDiocesiText) fieldDiocesiText.style.display = isAltri ? "none" : "";
  if (fieldDiocesiSelect) fieldDiocesiSelect.style.display = isAltri ? "" : "none";

  // Parrocchia: text input vs select
  const fieldParrocchiaText = document.getElementById("modalFieldParrocchia");
  const fieldParrocchiaSelect = document.getElementById("modalFieldAltriParrocchia");
  if (fieldParrocchiaText) fieldParrocchiaText.style.display = isAltri ? "none" : "";
  if (fieldParrocchiaSelect) fieldParrocchiaSelect.style.display = isAltri ? "" : "none";

  // Mostra/nascondi campi non modificabili
  ALTRI_HIDDEN_FIELD_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const container = el.closest("label");
    if (container) {
      container.style.display = isAltri ? "none" : "";
      el.disabled = isAltri;
    }
  });

  // Aggiorna le label dei campi responsabile
  const labelNome = document.getElementById("labelNomeResponsabile");
  const labelTel = document.getElementById("labelTelefonoResponsabile");
  const labelEmail = document.getElementById("labelEmailResponsabile");
  if (labelNome) labelNome.textContent = isAltri ? "Nome e Cognome" : "Nome Responsabile";
  if (labelTel) labelTel.textContent = isAltri ? "Telefono" : "Telefono Responsabile";
  if (labelEmail) labelEmail.textContent = isAltri ? "Email" : "Email Responsabile";

  // Popola il select diocesi del modal in modalità altri
  if (isAltri) {
    const modalDiocesiSelect = document.getElementById("modalAltriDiocesiSelect");
    if (modalDiocesiSelect) {
      populateSelect(modalDiocesiSelect, state.diocesi, "Seleziona diocesi");
      if (!state.comunitaIsNew) {
        // Dettaglio: pre-seleziona da dati riga
        const row = state.altriRaw.find((r) => String(r.id) === String(state.selectedComunitaId));
        if (row && row.diocesiId) {
          modalDiocesiSelect.value = String(row.diocesiId);
          loadModalAltriParrocchie(row.diocesiId, row.parrocchiaId);
        }
      } else {
        // Nuova: pre-seleziona dai filtri attivi
        const filterDioId = els.altriDiocesiSelect ? els.altriDiocesiSelect.value : "";
        const filterParId = els.altriParrocchiaSelect ? els.altriParrocchiaSelect.value : "";
        if (filterDioId) {
          modalDiocesiSelect.value = filterDioId;
          loadModalAltriParrocchie(filterDioId, filterParId);
        } else {
          const modalParrocchiaSelect = document.getElementById("modalAltriParrocchiaSelect");
          if (modalParrocchiaSelect) populateSelect(modalParrocchiaSelect, [], "Seleziona parrocchia");
        }
      }
    }
  }
};

export const openComunitaModal = () => {
  els.comunitaModal.classList.add("is-open");
  els.comunitaModal.setAttribute("aria-hidden", "false");
  applyComunitaModalMode(state.comunitaSource);
};

export const closeComunitaModal = () => {
  els.comunitaModal.classList.remove("is-open");
  els.comunitaModal.setAttribute("aria-hidden", "true");
  state.comunitaSource = "comunita";
  applyComunitaModalMode("comunita");
};

export const updateComunitaModalUI = () => {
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

export const fetchCswComunita = async (id) => {
  try {
    const res = await apiFetch(`/api/comunita/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("Errore nel recupero della riga.");
    const row = await res.json();
    state.comunitaSource = state.activeSection === "altri-fratelli" ? "altriFratelli" : "comunita";
    state.selectedComunitaId = row.id;
    state.comunitaIsNew = false;
    fillComunitaDetails(row);
    updateComunitaModalUI();
    openComunitaModal();
  } catch (e) {
    alert(e.message || "Accesso negato o record non trovato.");
  }
};

export const renderComunitaList = (
  rows = state.comunita,
  listBody = els.listBody,
  listCount = els.listCount
) => {
  if (!listBody || !listCount) return;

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
    const wrapper = document.createElement("div");
    wrapper.className = "list-item-wrapper";

    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid">
        <span>${row.comunita ?? "-"}</span>
        <span>${row.nomeResponsabile || "-"}</span>
        <span>${row.telefonoResponsabile || "-"}</span>
        <span>${row.emailResponsabile || "-"}</span>
      </div>
      <div class="list-meta">${row.diocesiDescrizione || "-"} · ${row.parrocchiaDescrizione || "-"}</div>
    `;
    if (String(state.selectedComunitaId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectComunita(row));

    wrapper.appendChild(item);
    listBody.appendChild(wrapper);
  });
};

export const fillComunitaDetails = (row) => {
  document.getElementById("diocesiDescrizione").value = row.diocesiDescrizione || "";
  document.getElementById("parrocchiaDescrizione").value = row.parrocchiaDescrizione || "";
  document.getElementById("comunita").value = row.comunita || "";
  document.getElementById("dataTappa").value = row.dataTappa || "";
  document.getElementById("nrFratelli").value = row.nrFratelli || "";
  document.getElementById("nrCatechisti").value = row.nrCatechisti ?? "";
  document.getElementById("pedriodoNascita").value = row.pedriodoNascita || "";
  document.getElementById("nomeResponsabile").value = row.nomeResponsabile || "";
  document.getElementById("telefonoResponsabile").value = row.telefonoResponsabile || "";
  document.getElementById("emailResponsabile").value = row.emailResponsabile || "";
  document.getElementById("equipeCatechisti").value = row.equipeCatechisti || "";
  document.getElementById("capoEquipe").value = row.capoEquipe || "";
  document.getElementById("telefonoCapoEquipe").value = row.telefonoCapoEquipe || "";
  document.getElementById("emailCapoEquipe").value = row.emailCapoEquipe || "";
  for (let i = 1; i <= 10; i++) {
    const el = document.getElementById(`fratello${i}`);
    if (el) el.value = row[`fratello${i}`] || "";
  }
  // Popola il select delle tappe
  const tappaSelect = document.getElementById("tappaDescrizione");
  tappaSelect.innerHTML = "";
  state.tappe.forEach((tappa) => {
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
  document.getElementById("collaboratoreZona").checked = Boolean(row.collaboratoreZona);
  document.getElementById("ostiario").checked = Boolean(row.ostiario);
  document.getElementById("primaComunita").checked = Boolean(row.primaComunita);
  document.getElementById("altrecomunita").checked = Boolean(row.altrecomunita);
  document.getElementById("postCresima").checked = Boolean(row.postCresima);
  document.getElementById("eUnaComunita").checked = Boolean(row.eUnaComunita);
  document.getElementById("catechesiInCarcere").checked = Boolean(row.catechesiInCarcere);
  document.getElementById("deveFareAnnuncio").checked = Boolean(row.deveFareAnnuncio);
  document.getElementById("pellegrinaggiRagazzi").checked = Boolean(row.pellegrinaggiRagazzi);
  document.getElementById("corsoItineranti").checked = Boolean(row.corsoItineranti);
  document.getElementById("corsoResponsabili").checked = Boolean(row.corsoResponsabili);
  document.getElementById("seguitaitineranti").checked = Boolean(row.seguitaitineranti);
  document.getElementById("scrutatio").checked = Boolean(row.scrutatio);
  document.getElementById("cancellato").checked = Boolean(row.cancellato);
};

export const selectComunita = (value) => {
  const row =
    typeof value === "object"
      ? value
      : state.comunitaRaw.find((item) => String(item.id) === String(value)) ||
        state.altriRaw.find((item) => String(item.id) === String(value)) ||
        state.selezioneFilteredRows.find((item) => String(item.id) === String(value));
  if (!row) return;
  state.comunitaSource = state.activeSection === "altri-fratelli" ? "altriFratelli" : "comunita";
  state.selectedComunitaId = row.id;
  state.comunitaIsNew = false;
  fillComunitaDetails(row);
  renderComunitaList(state.comunita, els.listBody, els.listCount);
  renderComunitaList(state.altriFratelli, els.altriListBody, els.altriListCount);
  updateComunitaModalUI();
  openComunitaModal();
};

export const newComunita = () => {
  if (state.activeSection === "altri-fratelli") {
    // Modalità Altri Fratelli: diocesi/parrocchia si scelgono nel modal
    state.comunitaSource = "altriFratelli";
    state.selectedComunitaId = null;
    state.comunitaIsNew = true;
    clearComunitaDetails();
    updateComunitaModalUI();
    openComunitaModal();
    return;
  }
  // Modalità standard Comunità
  state.comunitaSource = "comunita";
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
  const diocesiOption = diocesiSelect ? diocesiSelect.options[diocesiSelect.selectedIndex] : null;
  const parrocchiaOption = parrocchiaSelect
    ? parrocchiaSelect.options[parrocchiaSelect.selectedIndex]
    : null;
  document.getElementById("diocesiDescrizione").value = diocesiOption ? diocesiOption.text : "";
  document.getElementById("parrocchiaDescrizione").value = parrocchiaOption
    ? parrocchiaOption.text
    : "";
  updateComunitaModalUI();
  openComunitaModal();
};

export const loadParrocchie = async () => {
  const diocesiId = els.diocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando parrocchie");
  state.parrocchie = await res.json();
  populateSelect(els.parrocchiaSelect, state.parrocchie, "Tutte le parrocchie");
};

export const loadParrocchieAltri = async () => {
  if (!els.altriDiocesiSelect || !els.altriParrocchiaSelect) return;
  const diocesiId = els.altriDiocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando parrocchie");
  const parrocchie = await res.json();
  populateSelect(els.altriParrocchiaSelect, parrocchie, "Tutte le parrocchie");
};

export const loadComunita = async (section = "comunita") => {
  const normalized = normalizeSection(section);
  const useAltri = normalized !== section;
  const diocesiSelect = useAltri ? els.altriDiocesiSelect : els.diocesiSelect;
  const parrocchiaSelect = useAltri ? els.altriParrocchiaSelect : els.parrocchiaSelect;
  const params = new URLSearchParams();
  // Per utente Gestione usa sempre il scope.diocesiId direttamente
  const scope = window.appPermissions && window.appPermissions.scope;
  const diocesiId = (scope && scope.diocesiId) ? scope.diocesiId : (diocesiSelect && diocesiSelect.value);
  if (diocesiId) params.set("diocesiId", diocesiId);
  if (parrocchiaSelect && parrocchiaSelect.value) params.set("parrocchiaId", parrocchiaSelect.value);
  // Passa il filtro eUnaComunita in base alla sezione
  params.set("eUnaComunita", useAltri ? "false" : "true");
  const url = `/api/comunita?${params.toString()}`;
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando comunita");
  const rows = await res.json();
  if (useAltri) {
    state.altriRaw = rows;
    state.altriFratelli = rows;
    renderComunitaList(state.altriFratelli, els.altriListBody, els.altriListCount);
  } else {
    state.comunitaRaw = rows;
    state.comunita = rows;
    renderComunitaList(state.comunita, els.listBody, els.listCount);
  }
  clearComunitaDetails();
};

export const saveComunita = async (onUpdated = null) => {
  const comunitaValue = document.getElementById("comunita").value.trim();
  const tappaSelect = document.getElementById("tappaDescrizione");
  const tappaId = tappaSelect ? tappaSelect.value : "";
  const fratelli = {};
  for (let i = 1; i <= 10; i++) {
    const el = document.getElementById(`fratello${i}`);
    fratelli[`fratello${i}`] = el ? el.value : "";
  }
  const payload = {
    comunita: comunitaValue,
    tappaId: tappaId,
    dataTappa: document.getElementById("dataTappa").value,
    nrFratelli: document.getElementById("nrFratelli").value,
    nrCatechisti: document.getElementById("nrCatechisti").value,
    pedriodoNascita: document.getElementById("pedriodoNascita").value,
    nomeResponsabile: document.getElementById("nomeResponsabile").value,
    telefonoResponsabile: document.getElementById("telefonoResponsabile").value,
    emailResponsabile: document.getElementById("emailResponsabile").value,
    equipeCatechisti: document.getElementById("equipeCatechisti").value,
    capoEquipe: document.getElementById("capoEquipe").value,
    telefonoCapoEquipe: document.getElementById("telefonoCapoEquipe").value,
    emailCapoEquipe: document.getElementById("emailCapoEquipe").value,
    ...fratelli,
    collaboratoreZona: document.getElementById("collaboratoreZona").checked,
    ostiario: document.getElementById("ostiario").checked,
    primaComunita: document.getElementById("primaComunita").checked,
    altrecomunita: document.getElementById("altrecomunita").checked,
    postCresima: document.getElementById("postCresima").checked,
    eUnaComunita: document.getElementById("eUnaComunita").checked,
    catechesiInCarcere: document.getElementById("catechesiInCarcere").checked,
    deveFareAnnuncio: document.getElementById("deveFareAnnuncio").checked,
    pellegrinaggiRagazzi: document.getElementById("pellegrinaggiRagazzi").checked,
    corsoItineranti: document.getElementById("corsoItineranti").checked,
    corsoResponsabili: document.getElementById("corsoResponsabili").checked,
    seguitaitineranti: document.getElementById("seguitaitineranti").checked,
    scrutatio: document.getElementById("scrutatio").checked,
    cancellato: document.getElementById("cancellato").checked,
  };

  if (state.comunitaIsNew) {
    let diocesiId, parrocchiaId;
    if (state.comunitaSource === "altriFratelli") {
      const modalDiocesiSel = document.getElementById("modalAltriDiocesiSelect");
      const modalParrocchiaSel = document.getElementById("modalAltriParrocchiaSelect");
      diocesiId = modalDiocesiSel ? modalDiocesiSel.value : "";
      parrocchiaId = modalParrocchiaSel ? modalParrocchiaSel.value : "";
    } else {
      const { diocesiSelect, parrocchiaSelect } = getComunitaFilterSelects();
      diocesiId = diocesiSelect ? diocesiSelect.value : "";
      parrocchiaId = parrocchiaSelect ? parrocchiaSelect.value : "";
    }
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
      if (!res.ok) throw new Error("Errore durante l'inserimento");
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

  // In modalità Altri Fratelli, invia anche diocesiId e parrocchiaId aggiornati
  if (state.comunitaSource === "altriFratelli") {
    const modalDiocesiSel = document.getElementById("modalAltriDiocesiSelect");
    const modalParrocchiaSel = document.getElementById("modalAltriParrocchiaSelect");
    if (modalDiocesiSel && modalDiocesiSel.value) payload.diocesiId = modalDiocesiSel.value;
    if (modalParrocchiaSel && modalParrocchiaSel.value) payload.parrocchiaId = modalParrocchiaSel.value;
  }

  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(
      `/api/comunita/${encodeURIComponent(state.selectedComunitaId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) throw new Error("Errore durante il salvataggio");
    setStatus("Salvato.");
    closeComunitaModal();
    await loadComunita(getComunitaSectionForLoad());
    if (typeof onUpdated === "function") await onUpdated();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteComunita = async () => {
  if (!state.selectedComunitaId) {
    setStatus("Seleziona una comunita prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questa comunita?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(
      `/api/comunita/${encodeURIComponent(state.selectedComunitaId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) throw new Error("Errore durante la cancellazione");
    setStatus("Cancellata.");
    await loadComunita(getComunitaSectionForLoad());
    closeComunitaModal();
  } catch (error) {
    setStatus(error.message);
  }
};
