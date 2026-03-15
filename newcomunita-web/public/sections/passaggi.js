import { state, els } from "../js/state.js";
import { setStatus, formatDateDisplayOrRaw, populateSelect } from "../js/utils.js";
import { apiFetch } from "../js/api.js";
import {
  isPassaggiReadOnly,
  applyPassaggiReadOnly,
} from "../js/permissions.js";
import { openDangerModal } from "./dangerModal.js";
// Funzione di esportazione CSV per Passaggi (corretta)
function exportPassaggiCsv() {
  const nomePassaggi = els.passaggiDiocesiSelect?.options[els.passaggiDiocesiSelect.selectedIndex]?.text || "Tutti";
  // Usa i dati filtrati e visualizzati
  const rows = state.passaggi || [];
  if (!rows.length) {
    if (typeof setStatus === "function") setStatus("Nessun dato da esportare.");
    return;
  }
  const csvRows = rows.map(row => ({
    Cod: row.id ?? "",
    Tappa: row.tappaDescrizione ?? "",
    Diocesi: row.diocesiDescrizione ?? "",
    Parrocchia: row.parrocchiaDescrizione ?? "",
    "Comunità": row.comunitaDescrizione ?? "",
    "Data Convibenza": row.dataConv ?? "",
    Equipe: row.equipe ?? "",
    Telefono: row.telEquipe ?? "",
    "E-Mail": row.email ?? "",
    Luogo: row.luogo ?? ""
  }));
  const header = [
    "Cod.",
    "Tappa",
    "Diocesi",
    "Parrocchia",
    "Comunità",
    "Data Convibenza",
    "Equipe",
    "Telefono",
    "E-Mail",
    "Luogo"
  ].join(";");
  const csv = [
    header,
    ...csvRows.map(r => [
      r.Cod,
      r.Tappa,
      r.Diocesi,
      r.Parrocchia,
      r["Comunità"],
      r["Data Convibenza"],
      r.Equipe,
      r.Telefono,
      r["E-Mail"],
      r.Luogo
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(";") )
  ].join("\r\n");
  const filename = `Passaggi_${nomePassaggi}.csv`;
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

document.addEventListener("DOMContentLoaded", () => {
  const passaggiCsvBtn = document.getElementById("passaggiExportCsvBtn");
  if (passaggiCsvBtn) passaggiCsvBtn.addEventListener("click", exportPassaggiCsv);
});

export const clearPassaggiDetails = () => {
  els.passaggiForm.reset();
  updatePassaggiParrocchieOptions();
  state.selectedPassaggioId = null;
};

export const openPassaggiModal = () => {
  els.passaggiModal.classList.add("is-open");
  els.passaggiModal.setAttribute("aria-hidden", "false");
};

export const closePassaggiModal = () => {
  els.passaggiModal.classList.remove("is-open");
  els.passaggiModal.setAttribute("aria-hidden", "true");
};

export const updatePassaggiParrocchieOptions = () => {
  if (!els.passaggiParrocchiaSelect) return;
  const diocesiId = els.passaggiDiocesiSelect ? els.passaggiDiocesiSelect.value : "";
  const source = state.parrocchieAll.length ? state.parrocchieAll : state.parrocchieList;
  const options = diocesiId
    ? source.filter((row) => String(row.diocesiId) === String(diocesiId))
    : [];
  const label = diocesiId ? "Seleziona parrocchia" : "Seleziona prima diocesi";
  populateSelect(els.passaggiParrocchiaSelect, options, label);
};

export const updatePassaggiModalUI = () => {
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

export const fetchCswPassaggio = async (id) => {
  try {
    const res = await apiFetch(`/api/passaggi/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("Errore nel recupero della riga.");
    const row = await res.json();
    state.selectedPassaggioId = row.id;
    state.passaggiIsNew = false;
    fillPassaggioDetails(row);
    renderPassaggiList();
    updatePassaggiModalUI();
    openPassaggiModal();
  } catch (e) {
    alert(e.message || "Accesso negato o record non trovato.");
  }
};

export const renderPassaggiList = () => {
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
    const comunitaDescrizione = row.comunitaDescrizione || row.comunita || "-";

    const wrapper = document.createElement("div");
    wrapper.className = "list-item-wrapper";

    const item = document.createElement("button");
    item.type = "button";
    item.className = "list-item";
    item.dataset.id = row.id;
    item.innerHTML = `
      <div class="list-grid list-grid--passaggi">
        <span>${tappaDescrizione}</span>
        <span>${diocesiDescrizione}</span>
        <span>${parrocchiaDescrizione}</span>
        <span>${comunitaDescrizione}</span>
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

    wrapper.appendChild(item);
    els.passaggiListBody.appendChild(wrapper);
  });
};

export const fillPassaggioDetails = (row) => {
  els.passaggiTappaSelect.value = row.tappaId ?? "";
  els.passaggiDiocesiSelect.value = row.diocesiId ?? "";
  updatePassaggiParrocchieOptions();
  els.passaggiParrocchiaSelect.value = row.parrocchiaId ?? "";
  if (els.passaggiComunita) els.passaggiComunita.value = row.comunita || "";
  els.passaggiDataConv.value = row.dataConv || "";
  els.passaggiEquipe.value = row.equipe || "";
  els.passaggiTelEquipe.value = row.telEquipe || "";
  els.passaggiEmail.value = row.email || "";
  els.passaggiLuogo.value = row.luogo || "";
};

export const selectPassaggio = (id) => {
  const row = state.passaggi.find((item) => String(item.id) === String(id));
  if (!row) return;
  const perms = window.appPermissions || {};
  if (!perms.fullAccess && perms.scope && perms.scope.diocesiId) {
    if (String(row.diocesiId) !== String(perms.scope.diocesiId)) {
      setStatus("Non puoi modificare questo passaggio: la diocesi non è abilitata per il tuo accesso.");
      return;
    }
  }
  state.selectedPassaggioId = row.id;
  state.passaggiIsNew = false;
  fillPassaggioDetails(row);
  renderPassaggiList();
  updatePassaggiModalUI();
  openPassaggiModal();
};

export const newPassaggio = () => {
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

export const loadPassaggi = async () => {
  const res = await apiFetch("/api/passaggi");
  if (!res.ok) throw new Error("Errore caricando passaggi");
  state.passaggi = await res.json();
  renderPassaggiList();
  clearPassaggiDetails();
};

export const savePassaggio = async () => {
  if (isPassaggiReadOnly()) {
    setStatus("Accesso in sola lettura per i passaggi.");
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

  if (state.passaggiIsNew) {
    try {
      setStatus("Inserimento in corso...");
      const res = await apiFetch("/api/passaggi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Errore durante l'inserimento");
      setStatus("Inserito.");
      await loadPassaggi();
      closePassaggiModal();
    } catch (error) {
      setStatus(error.message);
    }
    return;
  }

  if (!state.selectedPassaggioId) {
    setStatus("Seleziona un passaggio prima di salvare.");
    return;
  }
  try {
    setStatus("Salvataggio in corso...");
    const res = await apiFetch(
      `/api/passaggi/${encodeURIComponent(state.selectedPassaggioId)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) throw new Error("Errore durante il salvataggio");
    setStatus("Salvato.");
    await loadPassaggi();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deletePassaggio = async () => {
  if (isPassaggiReadOnly()) {
    setStatus("Accesso in sola lettura per i passaggi.");
    return;
  }
  if (!state.selectedPassaggioId) {
    setStatus("Seleziona un passaggio prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questo passaggio?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(
      `/api/passaggi/${encodeURIComponent(state.selectedPassaggioId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) throw new Error("Errore durante la cancellazione");
    setStatus("Cancellato.");
    await loadPassaggi();
    closePassaggiModal();
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteAllPassaggi = () => {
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
        if (!res.ok) throw new Error("Errore durante la cancellazione");
        setStatus("Tutti i passaggi eliminati.");
        await loadPassaggi();
      } catch (error) {
        setStatus(error.message);
      }
    },
  });
};
