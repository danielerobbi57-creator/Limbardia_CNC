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

export const clearComunitaDetails = () => {
  els.form.reset();
  state.selectedComunitaId = null;
};

export const openComunitaModal = () => {
  els.comunitaModal.classList.add("is-open");
  els.comunitaModal.setAttribute("aria-hidden", "false");
};

export const closeComunitaModal = () => {
  els.comunitaModal.classList.remove("is-open");
  els.comunitaModal.setAttribute("aria-hidden", "true");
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
      <div class="list-meta">${row.diocesiDescrizione || "-"} · ${row.parrocchiaDescrizione || "-"}</div>
    `;
    if (String(state.selectedComunitaId) === String(row.id)) {
      item.classList.add("active");
    }
    item.addEventListener("click", () => selectComunita(row));
    listBody.appendChild(item);
  });
};

export const fillComunitaDetails = (row) => {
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
  document.getElementById("inizioCorsoResponsabili").checked = Boolean(row.inizioCorsoResponsabili);
  document.getElementById("deveFareAnnuncio").checked = Boolean(row.deveFareAnnuncio);
  document.getElementById("contaPerComunita").checked = Boolean(row.contaPerComunita);
};

export const selectComunita = (value) => {
  const row =
    typeof value === "object"
      ? value
      : state.comunitaRaw.find((item) => String(item.id) === String(value)) ||
        state.altriRaw.find((item) => String(item.id) === String(value)) ||
        state.selezioneFilteredRows.find((item) => String(item.id) === String(value));
  if (!row) return;
  state.selectedComunitaId = row.id;
  state.comunitaIsNew = false;
  fillComunitaDetails(row);
  renderComunitaList(state.comunita, els.listBody, els.listCount);
  renderComunitaList(state.altriFratelli, els.altriListBody, els.altriListCount);
  updateComunitaModalUI();
  openComunitaModal();
};

export const newComunita = () => {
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
  if (diocesiSelect && diocesiSelect.value) params.set("diocesiId", diocesiSelect.value);
  if (parrocchiaSelect && parrocchiaSelect.value) params.set("parrocchiaId", parrocchiaSelect.value);
  const url = params.toString() ? `/api/comunita?${params.toString()}` : "/api/comunita";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando comunita");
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

export const saveComunita = async (onUpdated = null) => {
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
