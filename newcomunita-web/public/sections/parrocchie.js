import { state, els } from "../js/state.js";
import { setStatus, isPlaceholderValue, populateSelect } from "../js/utils.js";
import { apiFetch } from "../js/api.js";

export const clearParrocchiaDetails = () => {
  els.parrocchiaForm.reset();
  state.selectedParrocchiaId = null;
};

export const openParrocchiaModal = () => {
  els.parrocchiaModal.classList.add("is-open");
  els.parrocchiaModal.setAttribute("aria-hidden", "false");
};

export const closeParrocchiaModal = () => {
  els.parrocchiaModal.classList.remove("is-open");
  els.parrocchiaModal.setAttribute("aria-hidden", "true");
};

export const fillParrocchiaDetails = (row) => {
  els.parrocchiaDescrizioneEdit.value = row.descrizione || "";
  els.parrocchiaDiocesiSelect.value = row.diocesiId ?? "";
  els.parrocchiaParrocoEdit.value = row.parroco || "";
  els.parrocchiaTelefonoEdit.value = row.telefono || "";
  els.parrocchiaEmailEdit.value = row.email || "";
};

export const renderParrocchieList = () => {
  els.parrocchieListBody.innerHTML = "";
  const visibleRows = state.parrocchieList.filter((row) => !isPlaceholderValue(row.descrizione));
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

export const selectParrocchia = (id) => {
  const row = state.parrocchieList.find((item) => String(item.id) === String(id));
  if (!row) return;
  state.selectedParrocchiaId = row.id;
  fillParrocchiaDetails(row);
  renderParrocchieList();
  openParrocchiaModal();
};

export const loadParrocchieAll = async () => {
  const res = await apiFetch("/api/parrocchie");
  if (!res.ok) throw new Error("Errore caricando parrocchie");
  state.parrocchieAll = await res.json();
};

export const loadParrocchieList = async () => {
  const diocesiId = els.parrocchieDiocesiFilter ? els.parrocchieDiocesiFilter.value : "";
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando parrocchie");
  state.parrocchieList = await res.json();
  renderParrocchieList();
};

export const saveParrocchia = async () => {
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
    const res = await apiFetch(
      `/api/parrocchie/${encodeURIComponent(state.selectedParrocchiaId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) throw new Error("Errore durante il salvataggio");
    setStatus("Salvato.");
    await loadParrocchieList();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteParrocchia = async () => {
  if (!state.selectedParrocchiaId) {
    setStatus("Seleziona una parrocchia prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questa parrocchia?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(
      `/api/parrocchie/${encodeURIComponent(state.selectedParrocchiaId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) throw new Error("Errore durante la cancellazione");
    setStatus("Cancellata.");
    await loadParrocchieList();
    closeParrocchiaModal();
  } catch (error) {
    setStatus(error.message);
  }
};
