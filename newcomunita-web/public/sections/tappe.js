import { state, els } from "../js/state.js";
import { setStatus } from "../js/utils.js";
import { apiFetch } from "../js/api.js";

export const exportTappeCsv = () => {
  const rows = state.tappe;
  if (!rows.length) { alert("Nessun dato da esportare."); return; }
  const csvRows = rows.map(row => ({
    id: row.id ?? "",
    descrizione: row.descrizione ?? ""
  }));
  const header = Object.keys(csvRows[0]).join(";");
  const csv = [header, ...csvRows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g, '""')}"`).join(";"))].join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Tappe.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const clearTappeDetails = () => {
  els.tappeForm.reset();
  state.selectedTappaId = null;
};

export const openTappaModal = () => {
  els.tappaModal.classList.add("is-open");
  els.tappaModal.setAttribute("aria-hidden", "false");
};

export const closeTappaModal = () => {
  els.tappaModal.classList.remove("is-open");
  els.tappaModal.setAttribute("aria-hidden", "true");
};

export const fillTappaDetails = (row) => {
  els.tappaIdEdit.value = row.id ?? "";
  els.tappaDescrizioneEdit.value = row.descrizione || "";
};

export const fetchCswTappa = async (id) => {
  try {
    const res = await apiFetch(`/api/tappe/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("Errore nel recupero della riga.");
    const row = await res.json();
    state.selectedTappaId = row.id;
    fillTappaDetails(row);
    renderTappeList();
    openTappaModal();
  } catch (e) {
    alert(e.message || "Accesso negato o record non trovato.");
  }
};

export const renderTappeList = () => {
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
    const wrapper = document.createElement("div");
    wrapper.className = "list-item-wrapper";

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

    wrapper.appendChild(item);
    els.tappeListBody.appendChild(wrapper);
  });
};

export const selectTappa = (id) => {
  const row = state.tappe.find((item) => String(item.id) === String(id));
  if (!row) return;
  state.selectedTappaId = row.id;
  fillTappaDetails(row);
  renderTappeList();
  openTappaModal();
};

export const loadTappe = async () => {
  const res = await apiFetch("/api/tappe");
  if (!res.ok) throw new Error("Errore caricando tappe");
  state.tappe = await res.json();
  renderTappeList();
};

export const saveTappa = async () => {
  if (!state.selectedTappaId) {
    setStatus("Seleziona una tappa prima di salvare.");
    return;
  }
  const payload = { descrizione: els.tappaDescrizioneEdit.value };
  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(`/api/tappe/${encodeURIComponent(state.selectedTappaId)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Errore durante il salvataggio");
    setStatus("Salvato.");
    await loadTappe();
    closeTappaModal();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteTappa = async () => {
  if (!state.selectedTappaId) {
    setStatus("Seleziona una tappa prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questa tappa?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/tappe/${encodeURIComponent(state.selectedTappaId)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Errore durante la cancellazione");
    setStatus("Cancellata.");
    await loadTappe();
    closeTappaModal();
  } catch (error) {
    setStatus(error.message);
  }
};
