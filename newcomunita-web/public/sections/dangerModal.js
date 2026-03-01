import { els } from "../js/state.js";

export const dangerState = { action: null };

export const openDangerModal = ({ title, text, action }) => {
  if (!els.dangerModal) return;
  dangerState.action = action;
  if (els.dangerModalText) els.dangerModalText.textContent = text;
  if (title) {
    const titleEl = document.getElementById("dangerModalTitle");
    if (titleEl) titleEl.textContent = title;
  }
  if (els.dangerConfirmInput) els.dangerConfirmInput.value = "";
  els.dangerModal.classList.add("is-open");
  els.dangerModal.setAttribute("aria-hidden", "false");
};

export const closeDangerModal = () => {
  if (!els.dangerModal) return;
  els.dangerModal.classList.remove("is-open");
  els.dangerModal.setAttribute("aria-hidden", "true");
  dangerState.action = null;
};
