import { state, els } from "../js/state.js";
import { setStatus, isPlaceholderValue, populateSelect } from "../js/utils.js";
import { apiFetch } from "../js/api.js";

export const clearDiocesiDetails = () => {
  els.diocesiForm.reset();
  state.selectedDiocesiId = null;
};

export const openDiocesiModal = () => {
  els.diocesiModal.classList.add("is-open");
  els.diocesiModal.setAttribute("aria-hidden", "false");
};

export const closeDiocesiModal = () => {
  els.diocesiModal.classList.remove("is-open");
  els.diocesiModal.setAttribute("aria-hidden", "true");
};

export const fillDiocesiDetails = (row) => {
  els.diocesiDescrizioneEdit.value = row.descrizione || "";
  els.diocesiVescovoEdit.value = row.vescovo || "";
  els.diocesiTelefonoEdit.value = row.telefono || "";
  els.diocesiEmailEdit.value = row.email || "";
};

export const renderDiocesiList = () => {
  els.diocesiListBody.innerHTML = "";
  const visibleRows = state.diocesi.filter((row) => !isPlaceholderValue(row.descrizione));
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

export const selectDiocesi = (id) => {
  const row = state.diocesi.find((item) => String(item.id) === String(id));
  if (!row) return;
  state.selectedDiocesiId = row.id;
  fillDiocesiDetails(row);
  renderDiocesiList();
  openDiocesiModal();
};

export const loadDiocesi = async () => {
  const res = await apiFetch("/api/diocesi");
  if (!res.ok) throw new Error("Errore caricando diocesi");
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

export const saveDiocesi = async () => {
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
    if (!res.ok) throw new Error("Errore durante il salvataggio");
    setStatus("Salvato.");
    await loadDiocesi();
    renderDiocesiList();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteDiocesi = async () => {
  if (!state.selectedDiocesiId) {
    setStatus("Seleziona una diocesi prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questa diocesi?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/diocesi/${encodeURIComponent(state.selectedDiocesiId)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Errore durante la cancellazione");
    setStatus("Cancellata.");
    await loadDiocesi();
    renderDiocesiList();
    closeDiocesiModal();
  } catch (error) {
    setStatus(error.message);
  }
};
