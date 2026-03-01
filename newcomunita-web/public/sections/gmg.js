import { state, els } from "../js/state.js";
import { setStatus, formatDateInput, populateSelect } from "../js/utils.js";
import { apiFetch } from "../js/api.js";

const GMG_EXCLUDED_COLUMNS = new Set([
  "id",
  "diocesiDescrizione",
  "parrocchiaDescrizione",
  "comunitaDescrizione",
]);

const isLikelyDateColumn = (column) => /data|scad/i.test(column);

const getGmgInputType = (column, value, schemaType) => {
  if (schemaType === "boolean") return "checkbox";
  if (schemaType === "number") return "number";
  if (schemaType === "date" || isLikelyDateColumn(column)) return "date";
  if (/mail/i.test(column)) return "email";
  if (typeof value === "boolean") return "checkbox";
  if (typeof value === "number") return "number";
  return "text";
};

export const closeGmgDetail = () => {
  const gmgStack = els.gmgDetailPanel?.closest(".gmg-stack");
  if (gmgStack) gmgStack.classList.remove("gmg-stack--detail-open");
  if (els.gmgDetailPanel) els.gmgDetailPanel.style.display = "none";
  if (els.gmgDetailFields) els.gmgDetailFields.innerHTML = "";
  state.selectedGmgId = null;
  state.gmgIsNew = false;
  renderGmgList();
};

const openGmgDetail = () => {
  const gmgStack = els.gmgDetailPanel?.closest(".gmg-stack");
  if (gmgStack) gmgStack.classList.add("gmg-stack--detail-open");
  if (els.gmgDetailPanel) els.gmgDetailPanel.style.display = "";
};

const getGmgParrocchieForDiocesi = (diocesiId) => {
  const source = state.parrocchieAll.length ? state.parrocchieAll : state.parrocchieList;
  if (!diocesiId) return [];
  return source.filter((item) => String(item.diocesiId) === String(diocesiId));
};

const fillGmgParrocchiaSelect = (select, diocesiId, selectedParrocchiaId = "") => {
  if (!select) return;
  const options = getGmgParrocchieForDiocesi(diocesiId);
  populateSelect(
    select,
    options,
    diocesiId ? "Seleziona parrocchia" : "Seleziona prima diocesi"
  );
  if (selectedParrocchiaId) select.value = String(selectedParrocchiaId);
};

const getGmgComunitaForSelection = (diocesiId, parrocchiaId) =>
  state.gmgComunitaOptions.filter((item) => {
    const sameDiocesi = diocesiId ? String(item.diocesiId) === String(diocesiId) : true;
    const sameParrocchia = parrocchiaId
      ? String(item.parrocchiaId) === String(parrocchiaId)
      : true;
    return sameDiocesi && sameParrocchia;
  });

const fillGmgComunitaSelect = (select, diocesiId, parrocchiaId, selectedComunitaId = "") => {
  if (!select) return;
  const options = getGmgComunitaForSelection(diocesiId, parrocchiaId).map((item) => ({
    id: item.id,
    descrizione: item.comunita || `ID ${item.id}`,
  }));
  const label = parrocchiaId ? "Seleziona comunità" : "Seleziona prima parrocchia";
  populateSelect(select, options, label);
  if (selectedComunitaId) select.value = String(selectedComunitaId);
};

export const loadGmgComunitaOptions = async () => {
  const res = await apiFetch("/api/gmg-seul/comunita-options");
  if (!res.ok) throw new Error("Errore caricando comunità GMG SEUL");
  state.gmgComunitaOptions = await res.json();
};

export const loadGmgSchema = async () => {
  const res = await apiFetch("/api/gmg-seul/schema");
  if (!res.ok) throw new Error("Errore caricando schema GMG SEUL");
  const payload = await res.json();
  state.gmgColumns = Array.isArray(payload.columns) ? payload.columns : [];
};

export const loadGmgParrocchie = async () => {
  if (!els.gmgDiocesiSelect || !els.gmgParrocchiaSelect) return;
  const diocesiId = els.gmgDiocesiSelect.value;
  const url = diocesiId
    ? `/api/parrocchie?diocesiId=${encodeURIComponent(diocesiId)}`
    : "/api/parrocchie";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando parrocchie GMG SEUL");
  const rows = await res.json();
  populateSelect(els.gmgParrocchiaSelect, rows, "Tutte le parrocchie");
};

export const loadGmgRows = async () => {
  const params = new URLSearchParams();
  if (els.gmgDiocesiSelect && els.gmgDiocesiSelect.value) {
    params.set("diocesiId", els.gmgDiocesiSelect.value);
  }
  if (els.gmgParrocchiaSelect && els.gmgParrocchiaSelect.value) {
    params.set("parrocchiaId", els.gmgParrocchiaSelect.value);
  }
  const url = params.toString() ? `/api/gmg-seul?${params.toString()}` : "/api/gmg-seul";
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Errore caricando records GMG SEUL");
  state.gmgRows = await res.json();
  renderGmgList();
};

export const renderGmgList = () => {
  if (!els.gmgListBody || !els.gmgCount) return;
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

export const renderGmgDetail = (row = {}) => {
  if (!els.gmgDetailFields) return;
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
      fillGmgParrocchiaSelect(select, row.ID_Diocesi ?? "", row[name] ?? "");
      label.appendChild(select);
      els.gmgDetailFields.appendChild(label);
      return;
    }

    if (name === "id_comunità") {
      label.textContent = "comunità";
      const select = document.createElement("select");
      select.dataset.column = name;
      select.dataset.fieldType = schemaType || "number";
      fillGmgComunitaSelect(select, row.ID_Diocesi ?? "", row.ID_Parrocchia ?? "", row[name] ?? "");
      label.appendChild(select);
      els.gmgDetailFields.appendChild(label);
      return;
    }

    const type = getGmgInputType(name, row[name], schemaType);
    label.textContent = name;
    if (type === "checkbox") label.classList.add("gmg-checkbox");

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

    if (name === "ID_iscritto") input.readOnly = true;

    label.appendChild(input);
    els.gmgDetailFields.appendChild(label);
  });

  // Event listeners for cascading selects in detail panel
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
  if (els.gmgSaveBtn) els.gmgSaveBtn.textContent = state.gmgIsNew ? "Inserisci" : "Modifica";
  if (els.gmgDeleteBtn) els.gmgDeleteBtn.style.display = state.gmgIsNew ? "none" : "";

  openGmgDetail();
};

export const newGmgRow = () => {
  if (!els.gmgDiocesiSelect || !els.gmgParrocchiaSelect) return;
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
  if (!els.gmgDetailFields) return {};
  const payload = {};
  els.gmgDetailFields.querySelectorAll("[data-column]").forEach((field) => {
    const column = field.dataset.column;
    const fieldType = field.dataset.fieldType || "text";
    if (!column || column === "ID_iscritto") return;
    if (field.type === "hidden") return;
    if (fieldType === "boolean") {
      payload[column] = field.checked;
      return;
    }
    payload[column] = field.value;
  });
  return payload;
};

export const saveGmgRow = async () => {
  const payload = readGmgFormPayload();
  if (state.gmgIsNew) {
    if (!payload.ID_Diocesi) payload.ID_Diocesi = els.gmgDiocesiSelect?.value || "";
    if (!payload.ID_Parrocchia) payload.ID_Parrocchia = els.gmgParrocchiaSelect?.value || "";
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
      if (!res.ok) throw new Error("Errore durante l'inserimento GMG SEUL");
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
    if (!res.ok) throw new Error("Errore durante il salvataggio GMG SEUL");
    await loadGmgRows();
    closeGmgDetail();
    setStatus("Record GMG SEUL salvato.");
  } catch (error) {
    setStatus(error.message);
  }
};

export const deleteGmgRow = async () => {
  if (!state.selectedGmgId) {
    setStatus("Seleziona un record GMG SEUL prima di cancellare.");
    return;
  }
  if (!confirm("Vuoi cancellare questo record GMG SEUL?")) return;
  try {
    setStatus("Cancellazione in corso...");
    const res = await apiFetch(`/api/gmg-seul/${encodeURIComponent(state.selectedGmgId)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Errore durante la cancellazione GMG SEUL");
    await loadGmgRows();
    closeGmgDetail();
    setStatus("Record GMG SEUL cancellato.");
  } catch (error) {
    setStatus(error.message);
  }
};

export const exportGmgSeulCsv = async () => {
  try {
    const rows = Array.isArray(state.gmgRows) ? state.gmgRows : [];
    if (!rows.length) throw new Error("Nessun record GMG SEUL da esportare.");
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
    if (!res.ok) throw new Error(payload.error || "Errore durante l'export CSV GMG SEUL.");
    setStatus(`File CSV generato: ${payload.filePath || "GMG_SEUL.csv"}`);
  } catch (error) {
    setStatus(error.message || "Errore durante l'export CSV GMG SEUL.");
  }
};
