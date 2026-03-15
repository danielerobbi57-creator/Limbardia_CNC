import { state, els } from "../js/state.js";
import {
  setStatus,
  isPlaceholderValue,
  getSelectLabel,
  getSelezioneComunitaLabel,
  populateSelect,
} from "../js/utils.js";
import { apiFetch } from "../js/api.js";
import { selectComunita } from "./comunita.js";

export const clearSelezioneOutput = () => {
  state.selezioneRows = [];
  state.selectedSelezioneOutputId = null;
  renderSelezioneActiveFilters();
  if (els.selezioneOutputBody) {
    els.selezioneOutputBody.innerHTML = '<div class="empty">Nessun output generato.</div>';
  }
  if (els.selezioneOutputCount) els.selezioneOutputCount.textContent = "0";
  if (els.selezioneJsonOutput) els.selezioneJsonOutput.value = "";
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
    [els.selezioneItineranti, "Seguita Itineranti"],
    [els.selezioneCatechesiInCarcere, "Catechesi in Carcere"],
    [els.selezioneScrutatio, "Scrutatio"],
    [els.selezionePellegrinaggi, "Pellegrinaggi"],
    [els.selezionePostcresima, "Postcresima"],
    [els.selezioneDeveFareAnnuncio, "Deve fare annuncio"],
    [els.selezioneInizioCorsoCatechisti, "Inizio corso catechisti"],
    [els.selezioneInizioCorsoResponsabili, "Inizio corso responsabili"],
    [els.selezioneAltreComunita, "Altre Comunità"],
  ].forEach(([checkbox, label]) => {
    if (checkbox && checkbox.checked) active.push(label);
  });

  return active.length
    ? `Filtri attivi (logica OR): ${active.join(" · ")}`
    : "Filtri attivi (logica OR): nessuno";
};

export const renderSelezioneActiveFilters = () => {
  if (!els.selezioneActiveFilters) return;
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
    els.selezioneAltreComunita,
    els.selezioneCatechesiInCarcere,
  ].some((checkbox) => Boolean(checkbox?.checked));

export const applySelezioneMaskFilters = (rows = []) => {
  const diocesiId = els.selezioneDiocesiSelect ? els.selezioneDiocesiSelect.value : "";
  const parrocchiaId = els.selezioneParrocchiaSelect ? els.selezioneParrocchiaSelect.value : "";

  // Filtri AND per diocesi e parrocchia
  let filteredRows = rows;
  if (diocesiId) {
    filteredRows = filteredRows.filter((row) => String(row.diocesiId) === String(diocesiId));
  }
  if (parrocchiaId) {
    filteredRows = filteredRows.filter((row) => String(row.parrocchiaId) === String(parrocchiaId));
  }

  // Filtri OR per checkbox
  const checkboxFilters = [
    { active: Boolean(els.selezioneCollaboratoreZona?.checked), field: "collaboratoreZona" },
    { active: Boolean(els.selezioneOstiario?.checked), field: "ostiario" },
    { active: Boolean(els.selezionePrimaComunita?.checked), field: "primaComunita" },
    { active: Boolean(els.selezioneItineranti?.checked), field: "seguitaitineranti" },
    { active: Boolean(els.selezioneCatechesiInCarcere?.checked), field: "catechesiInCarcere" },
    { active: Boolean(els.selezioneScrutatio?.checked), field: "scrutatio" },
    { active: Boolean(els.selezionePellegrinaggi?.checked), field: "pellegrinaggiRagazzi" },
    { active: Boolean(els.selezionePostcresima?.checked), field: "postCresima" },
    { active: Boolean(els.selezioneDeveFareAnnuncio?.checked), field: "deveFareAnnuncio" },
    { active: Boolean(els.selezioneInizioCorsoCatechisti?.checked), field: "corsoItineranti" },
    { active: Boolean(els.selezioneInizioCorsoResponsabili?.checked), field: "corsoResponsabili" },
    { active: Boolean(els.selezioneAltreComunita?.checked), field: "altrecomunita" },
  ];

  const activeCheckboxes = checkboxFilters.filter((filter) => filter.active);
  if (activeCheckboxes.length > 0) {
    filteredRows = filteredRows.filter((row) =>
      activeCheckboxes.some((filter) => Boolean(row[filter.field]))
    );
  }
  return filteredRows;
};

export const mapSelezioneOutputRows = (rows = []) =>
  rows.map((row) => ({
    diocesi: row.diocesiDescrizione || getSelectLabel(els.selezioneDiocesiSelect),
    parrocchia: row.parrocchiaDescrizione || getSelectLabel(els.selezioneParrocchiaSelect),
    comunita: getSelezioneComunitaLabel(row),
    responsabile: row.nomeResponsabile || "",
    telefono: row.telefonoResponsabile || "",
    email: row.emailResponsabile || "",
    sourceRow: row,
  }));

export const renderSelezioneOutput = (rows = state.selezioneRows) => {
  if (!els.selezioneOutputBody || !els.selezioneOutputCount) return;
  els.selezioneOutputBody.innerHTML = "";
  els.selezioneOutputCount.textContent = String(rows.length);

  if (!rows.length) {
    els.selezioneOutputBody.innerHTML = '<div class="empty">Nessun output generato.</div>';
    if (els.selezioneJsonOutput) els.selezioneJsonOutput.value = "";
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

export const loadSelezioneParrocchie = async () => {
  if (!els.selezioneDiocesiSelect || !els.selezioneParrocchiaSelect) return;
  const diocesiId = els.selezioneDiocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando parrocchie");
  const rows = await res.json();
  populateSelect(els.selezioneParrocchiaSelect, rows, "Tutte le parrocchie");
};

export const loadSelezioneComunita = async () => {
  const res = await apiFetch("/api/comunita");
  if (!res.ok) throw new Error("Errore caricando comunita");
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

export const generateSelezioneOutput = async () => {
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

export const exportSelezioneCsv = async () => {
  try {
    const rows = await buildSelezioneOutputRows();
    state.selectedSelezioneOutputId = null;
    state.selezioneRows = rows;
    renderSelezioneOutput();

    // Esporta tutti i campi di sourceRow (che corrisponde a tutti i campi della tabella comunita)
    const allRows = rows.map(row => row.sourceRow || row);
    if (!allRows.length) throw new Error("Nessun dato da esportare.");
    const allFields = Object.keys(allRows[0]);
    const csv = [
      allFields.join(";"),
      ...allRows.map(r => allFields.map(f => `"${String(r[f] ?? "").replace(/"/g, '""')}"`).join(";"))
    ].join("\r\n");

    // Download diretto lato client
    const filename = `SelezioneDati.csv`;
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    await resetSelezioneForm();
    setStatus(`File CSV generato: ${filename}`);
  } catch (error) {
    setStatus(error.message || "Errore durante l'export CSV.");
  }
};

export const resetSelezioneForm = async () => {
  if (els.selezioneDiocesiSelect) els.selezioneDiocesiSelect.value = "";
  if (els.selezioneParrocchiaSelect) els.selezioneParrocchiaSelect.value = "";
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
    els.selezioneAltreComunita,
    els.selezioneCatechesiInCarcere,
  ].forEach((checkbox) => {
    if (checkbox) checkbox.checked = false;
  });
  await loadSelezioneParrocchie();
  await loadSelezioneComunita();
  clearSelezioneOutput();
  renderSelezioneActiveFilters();
  setStatus("Maschera selezione ripristinata.");
};
