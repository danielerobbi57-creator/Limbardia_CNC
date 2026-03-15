import { state, els } from "../js/state.js";
import {
  setStatus,
  formatDateInput,
  formatDateDisplayOrRaw,
  populateSelect,
  compareText,
} from "../js/utils.js";
import { apiFetch } from "../js/api.js";
import { isCatechesiReadOnly, applyCatechesiReadOnly } from "../js/permissions.js";
import { openDangerModal } from "./dangerModal.js";
// Funzione di esportazione CSV per Catechesi (corretta)
function exportCatechesiCsv() {
  const nomeCatechesi = els.catechesiSearch?.value?.trim() || "Tutte";
  // Usa i dati filtrati e visualizzati
  const rows = state.catechesi || [];
  if (!rows.length) {
    if (typeof setStatus === "function") setStatus("Nessun dato da esportare.");
    return;
  }
  const csvRows = rows.map(row => ({
    Cod: row.id ?? "",
    Diocesi: row.diocesiDescrizione ?? "",
    Parrocchia: row.parrocchiaDescrizione ?? "",
    "Data Annunci": row.dataAnnuncio ?? "",
    "Data Inizio": row.dataInizio ?? "",
    Equipe: row.equipe ?? "",
    Telefono: row.telEquipe ?? "",
    "E-Mail": row.email ?? "",
    Luogo: row.luogo ?? "",
    Giorni: row.giorni ?? ""
  }));
  const header = [
    "Cod.",
    "Diocesi",
    "Parrocchia",
    "Data Annunci",
    "Data Inizio",
    "Equipe",
    "Telefono",
    "E-Mail",
    "Luogo",
    "Giorni"
  ].join(";");
  const csv = [
    header,
    ...csvRows.map(r => [
      r.Cod,
      r.Diocesi,
      r.Parrocchia,
      r["Data Annunci"],
      r["Data Inizio"],
      r.Equipe,
      r.Telefono,
      r["E-Mail"],
      r.Luogo,
      r.Giorni
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(";") )
  ].join("\r\n");
  const filename = `Catechesi_${nomeCatechesi}.csv`;
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

document.addEventListener("DOMContentLoaded", () => {
  const catechesiCsvBtn = document.getElementById("catechesiExportCsvBtn");
  if (catechesiCsvBtn) catechesiCsvBtn.addEventListener("click", exportCatechesiCsv);
});

export const clearCatechesiDetails = () => {
  if (els.catechesiForm) els.catechesiForm.reset();
  state.selectedCatechesiId = null;
};

export const openCatechesiModal = () => {
  if (!els.catechesiModal) return;
  els.catechesiModal.classList.add("is-open");
  els.catechesiModal.setAttribute("aria-hidden", "false");
};

export const closeCatechesiModal = () => {
  if (!els.catechesiModal) return;
  els.catechesiModal.classList.remove("is-open");
  els.catechesiModal.setAttribute("aria-hidden", "true");
};

export const updateCatechesiParrocchieOptions = () => {
  if (!els.catechesiParrocchiaSelect) return;
  const diocesiId = els.catechesiDiocesiSelect ? els.catechesiDiocesiSelect.value : "";
  const source = state.parrocchieAll.length ? state.parrocchieAll : state.parrocchieList;
  const options = diocesiId
    ? source.filter((row) => String(row.diocesiId) === String(diocesiId))
    : [];
  const label = diocesiId ? "Seleziona parrocchia" : "Seleziona prima diocesi";
  populateSelect(els.catechesiParrocchiaSelect, options, label);
};

export const updateCatechesiModalUI = () => {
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

export const applyCatechesiFilters = () => {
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
      result = compareText(
        formatDateDisplayOrRaw(a.dataAnnuncio),
        formatDateDisplayOrRaw(b.dataAnnuncio)
      );
    } else if (key === "dataInizio") {
      result = compareText(
        formatDateDisplayOrRaw(a.dataInizio),
        formatDateDisplayOrRaw(b.dataInizio)
      );
    }
    return direction === "desc" ? -result : result;
  });

  state.catechesi = rows;
  renderCatechesiList();
};

export const fetchCswCatechesi = async (id) => {
  try {
    const res = await apiFetch(`/api/catechesi/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("Errore nel recupero della riga.");
    const row = await res.json();
    const perms = window.appPermissions || {};
    state.selectedCatechesiId = row.id;
    state.catechesiIsNew = false;
    fillCatechesiDetails(row);
    updateCatechesiModalUI();
    openCatechesiModal();
  } catch (e) {
    alert(e.message || "Accesso negato o record non trovato.");
  }
};

export const renderCatechesiList = () => {
  if (!els.catechesiListBody) return;
  els.catechesiListBody.innerHTML = "";
  if (els.catechesiCount) els.catechesiCount.textContent = state.catechesi.length;

  if (!state.catechesi.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna catechesi trovata.";
    els.catechesiListBody.appendChild(empty);
    return;
  }

  state.catechesi.forEach((row) => {
    const wrapper = document.createElement("div");
    wrapper.className = "list-item-wrapper";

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

    wrapper.appendChild(item);
    els.catechesiListBody.appendChild(wrapper);
  });
};

export const fillCatechesiDetails = (row) => {
  if (!els.catechesiDiocesiSelect) return;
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

export const selectCatechesi = (id) => {
  const row = state.catechesi.find((item) => String(item.id) === String(id));
  if (!row) return;
  const perms = window.appPermissions || {};
  if (!perms.fullAccess && perms.scope && perms.scope.diocesiId) {
    if (String(row.diocesiId) !== String(perms.scope.diocesiId)) {
      setStatus("Non puoi modificare questa catechesi: la diocesi non è abilitata per il tuo accesso.");
      return;
    }
  }
  state.selectedCatechesiId = row.id;
  state.catechesiIsNew = false;
  fillCatechesiDetails(row);
  renderCatechesiList();
  updateCatechesiModalUI();
  openCatechesiModal();
};

export const newCatechesi = () => {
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

export const loadCatechesi = async () => {
  const res = await apiFetch("/api/catechesi");
  if (!res.ok) throw new Error("Errore caricando catechesi");
  state.catechesiRaw = await res.json();
  applyCatechesiFilters();
  clearCatechesiDetails();
};

export const saveCatechesi = async () => {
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
      if (!res.ok) throw new Error("Errore durante l'inserimento");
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
    const res = await apiFetch(
      `/api/catechesi/${encodeURIComponent(state.selectedCatechesiId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) throw new Error("Errore durante il salvataggio");
    setStatus("Salvato.");
    await loadCatechesi();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteCatechesi = async () => {
  if (isCatechesiReadOnly()) {
    setStatus("Accesso in sola lettura per le catechesi.");
    return;
  }
  if (!state.selectedCatechesiId) {
    setStatus("Seleziona una catechesi prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questa catechesi?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(
      `/api/catechesi/${encodeURIComponent(state.selectedCatechesiId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) throw new Error("Errore durante la cancellazione");
    setStatus("Cancellata.");
    await loadCatechesi();
    closeCatechesiModal();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteAllCatechesi = () => {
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
        if (!res.ok) throw new Error("Errore durante la cancellazione");
        setStatus("Tutte le catechesi eliminate.");
        await loadCatechesi();
      } catch (error) {
        setStatus(error.message);
      }
    },
  });
};
