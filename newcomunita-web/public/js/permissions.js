import { state, els } from "./state.js";
import { normalizeSection } from "./utils.js";

export const getPermissions = () =>
  window.appPermissions || { fullAccess: false, sections: [], readOnly: true };

export const hasSectionAccess = (section) => {
  const perms = getPermissions();
  if (perms.fullAccess) return true;
  const normalized = normalizeSection(section);
  return Array.isArray(perms.sections) && perms.sections.includes(normalized);
};

export const canWriteSection = (section) => {
  const perms = getPermissions();
  if (perms.fullAccess) return true;
  const normalized = normalizeSection(section);
  if (!Array.isArray(perms.sections) || !perms.sections.includes(normalized)) return false;
  return !perms.readOnly;
};

export const isPassaggiReadOnly = () => !canWriteSection("passaggi");
export const isCatechesiReadOnly = () => !canWriteSection("catechesi");

export const applyPassaggiReadOnly = () => {
  const readOnly = isPassaggiReadOnly();
  if (els.passaggiInsertBtn) els.passaggiInsertBtn.style.display = readOnly ? "none" : "";
  if (els.passaggiDeleteAllBtn) els.passaggiDeleteAllBtn.style.display = readOnly ? "none" : "";
  if (els.passaggiModalSave) els.passaggiModalSave.style.display = readOnly ? "none" : "";
  if (els.passaggiModalDelete) els.passaggiModalDelete.style.display = readOnly ? "none" : "";
  if (els.saveBtn && state.activeSection === "passaggi") {
    els.saveBtn.disabled = readOnly;
  }
  const form = document.getElementById("passaggiForm");
  if (form) {
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.disabled = readOnly;
    });
  }
};

export const applyCatechesiReadOnly = () => {
  const readOnly = isCatechesiReadOnly();
  if (els.catechesiInsertBtn) els.catechesiInsertBtn.style.display = readOnly ? "none" : "";
  if (els.catechesiDeleteAllBtn) els.catechesiDeleteAllBtn.style.display = readOnly ? "none" : "";
  if (els.catechesiModalSave) els.catechesiModalSave.style.display = readOnly ? "none" : "";
  if (els.catechesiModalDelete) els.catechesiModalDelete.style.display = readOnly ? "none" : "";
  if (els.saveBtn && state.activeSection === "catechesi") {
    els.saveBtn.disabled = readOnly;
  }
  if (els.catechesiForm) {
    els.catechesiForm.querySelectorAll("input, select, textarea").forEach((field) => {
      field.disabled = readOnly;
    });
  }
};
