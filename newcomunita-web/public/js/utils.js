import { state, els } from "./state.js";

export const setStatus = (message) => {
  els.status.textContent = message;
};

export const normalizeSection = (section) =>
  section === "altri-fratelli" || section === "selezione-daniele" ? "comunita" : section;

export const formatDateInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const formatDateDisplay = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

export const formatDateDisplayOrRaw = (value) => {
  if (!value) return "";
  const formatted = formatDateDisplay(value);
  return formatted || String(value);
};

export const normalizePlaceholder = (value) =>
  String(value || "").replace(/[<>]/g, "").trim().toLowerCase();

export const isPlaceholderValue = (value) => {
  const normalized = normalizePlaceholder(value);
  return normalized === "non fornita" || normalized === "tutte";
};

export const parseComunitaNumber = (value) => {
  if (value === null || value === undefined || value === "") return 0;
  const normalized = String(value).replace(",", ".");
  const num = Number(normalized);
  return Number.isFinite(num) ? num : 0;
};

export const filterComunitaRows = (rows) =>
  rows.filter((row) => parseComunitaNumber(row.comunita) > 0);

export const filterAltriFratelliRows = (rows) =>
  rows.filter((row) => parseComunitaNumber(row.comunita) < 1);

export const getComunitaSectionForLoad = () =>
  state.activeSection === "altri-fratelli" ? "altri-fratelli" : "comunita";

export const getComunitaFilterSelects = () => {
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

export const populateSelect = (select, items, label) => {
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

export const getSelectLabel = (select) => {
  if (!select) return "";
  const option = select.options[select.selectedIndex];
  return option ? option.textContent || "" : "";
};

export const getSelezioneComunitaLabel = (row) => {
  const value = String(row?.comunita ?? "").trim();
  const numeric = parseComunitaNumber(value);
  if (!value || numeric < 1) return "Altri fratelli";
  return value;
};

export const compareText = (a, b) => String(a || "").localeCompare(String(b || ""), "it");

export const setViewSwitchActive = (section) => {
  if (!els.viewSwitchButtons) return;
  els.viewSwitchButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });
};
