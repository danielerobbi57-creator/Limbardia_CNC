/**
 * main.js — Entry point dell'applicazione (ES Module)
 * Importa tutti i moduli, registra gli event listener e avvia l'app.
 */

import { state, els } from "./state.js";
import {
  setStatus,
  setViewSwitchActive,
  populateSelect,
} from "./utils.js";
import { hasSectionAccess, applyPassaggiReadOnly, applyCatechesiReadOnly } from "./permissions.js";

// Sezioni
import {
  loadDiocesi,
  renderDiocesiList,
  clearDiocesiDetails,
  saveDiocesi,
  deleteDiocesi,
  openDiocesiModal,
  closeDiocesiModal,
  exportDiocesiCsv,
} from "../sections/diocesi.js";

import {
  loadParrocchieAll,
  loadParrocchieList,
  clearParrocchiaDetails,
  saveParrocchia,
  deleteParrocchia,
  closeParrocchiaModal,
  exportParrocchieCsv,
} from "../sections/parrocchie.js";

import {
  loadTappe,
  clearTappeDetails,
  saveTappa,
  deleteTappa,
  closeTappaModal,
  exportTappeCsv,
} from "../sections/tappe.js";

import {
  loadComunita,
  loadParrocchie,
  loadParrocchieAltri,
  loadModalAltriParrocchie,
  clearComunitaDetails,
  newComunita,
  saveComunita,
  deleteComunita,
  closeComunitaModal,
} from "../sections/comunita.js";

import {
  loadPassaggi,
  newPassaggio,
  savePassaggio,
  deletePassaggio,
  deleteAllPassaggi,
  updatePassaggiParrocchieOptions,
  closePassaggiModal,
} from "../sections/passaggi.js";

import {
  loadCatechesi,
  newCatechesi,
  saveCatechesi,
  deleteCatechesi,
  deleteAllCatechesi,
  updateCatechesiParrocchieOptions,
  applyCatechesiFilters,
  closeCatechesiModal,
} from "../sections/catechesi.js";

import {
  loadSelezioneParrocchie,
  loadSelezioneComunita,
  clearSelezioneOutput,
  generateSelezioneOutput,
  exportSelezioneCsv,
  resetSelezioneForm,
  applySelezioneMaskFilters,
  mapSelezioneOutputRows,
  renderSelezioneOutput,
} from "../sections/selezione.js";

import { dangerState, openDangerModal, closeDangerModal } from "../sections/dangerModal.js";

// ─── Helper: blocca selects diocesi per Gestione ────────────────────────────
const applyGestioneScope = () => {
  const scope = window.appPermissions && window.appPermissions.scope;
  if (!scope || !scope.diocesiId) return;
  const diocesiIdStr = String(scope.diocesiId);
  const selectsToLock = [
    els.diocesiSelect,
    els.altriDiocesiSelect,
    els.passaggiDiocesiSelect,
    els.catechesiDiocesiSelect,
    els.catechesiDiocesiFilter,
  ];
  selectsToLock.forEach((sel) => {
    if (!sel) return;
    sel.value = diocesiIdStr;
    sel.disabled = true;
  });
};

// ─── Navigazione tra sezioni ─────────────────────────────────────────────────

const refreshActive = async () => {
  try {
    setStatus("Aggiornamento in corso...");

    switch (state.activeSection) {
      case "comunita": {
        // Preserva la diocesi selezionata (o copia da altri-fratelli se disponibile)
        const savedDiocesiId = els.diocesiSelect.value
          || (els.altriDiocesiSelect ? els.altriDiocesiSelect.value : "");
        await loadDiocesi();
        if (savedDiocesiId) els.diocesiSelect.value = savedDiocesiId;
        applyGestioneScope();
        await loadParrocchie();
        await loadComunita("comunita");
        break;
      }
      case "altri-fratelli": {
        // Preserva la diocesi selezionata (o copia da comunita se disponibile)
        const savedDiocesiId = (els.altriDiocesiSelect ? els.altriDiocesiSelect.value : "")
          || els.diocesiSelect.value;
        await loadDiocesi();
        if (savedDiocesiId && els.altriDiocesiSelect) els.altriDiocesiSelect.value = savedDiocesiId;
        applyGestioneScope();
        await loadParrocchieAltri();
        await loadComunita("altri-fratelli");
        break;
      }
      case "diocesi":
        await loadDiocesi();
        renderDiocesiList();
        clearDiocesiDetails();
        break;
      case "parrocchie":
        await loadDiocesi();
        await loadParrocchieList();
        clearParrocchiaDetails();
        break;
      case "tappe":
        await loadTappe();
        clearTappeDetails();
        break;
      case "passaggi":
        await loadDiocesi();
        await loadParrocchieAll();
        await loadParrocchieList();
        await loadTappe();
        populateSelect(els.passaggiTappaSelect, state.tappe, "Seleziona tappa");
        populateSelect(els.passaggiDiocesiSelect, state.diocesi, "Seleziona diocesi");
        updatePassaggiParrocchieOptions();
        await loadPassaggi();
        break;
      case "catechesi":
        await loadDiocesi();
        await loadParrocchieAll();
        await loadParrocchieList();
        populateSelect(els.catechesiDiocesiSelect, state.diocesi, "Seleziona diocesi");
        updateCatechesiParrocchieOptions();
        if (els.catechesiDiocesiFilter) {
          populateSelect(els.catechesiDiocesiFilter, state.diocesi, "Tutte le diocesi");
        }
        if (els.catechesiParrocchiaFilter) {
          populateSelect(els.catechesiParrocchiaFilter, state.parrocchieList, "Tutte le parrocchie");
        }
        await loadCatechesi();
        break;
      case "selezione-daniele":
        await loadDiocesi();
        await loadSelezioneParrocchie();
        await loadSelezioneComunita();
        clearSelezioneOutput();
        break;
      default:
        break;
    }

    setStatus("Pronto.");
  } catch (error) {
    setStatus(error.message);
  }
};

const setActiveSection = async (section) => {
  if (!hasSectionAccess(section)) {
    setStatus("Accesso negato.");
    return;
  }
  if (state.activeSection === section) {
    setViewSwitchActive(section);
    return;
  }
  state.activeSection = section;
  els.sections.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.section === section);
  });
  els.menuButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.section === section);
  });
  setViewSwitchActive(section);
  await refreshActive();
  applyPassaggiReadOnly();
  applyCatechesiReadOnly();
};

const saveCurrent = async () => {
  switch (state.activeSection) {
    case "comunita":
    case "altri-fratelli": await saveComunita(); break;
    case "diocesi": await saveDiocesi(); break;
    case "parrocchie": await saveParrocchia(); break;
    case "tappe": await saveTappa(); break;
    case "passaggi": await savePassaggio(); break;
    case "catechesi": await saveCatechesi(); break;
    case "selezione-daniele": await generateSelezioneOutput(); break;
    default: break;
  }
};

// Callback post-salvataggio comunità nella sezione selezione-daniele
const onComunitaUpdated = async () => {
  if (state.activeSection === "selezione-daniele") {
    await loadSelezioneComunita();
    const refreshedRows = applySelezioneMaskFilters(state.selezioneFilteredRows);
    state.selezioneRows = mapSelezioneOutputRows(refreshedRows);
    renderSelezioneOutput(state.selezioneRows);
  }
};

// ─── Event Listeners ─────────────────────────────────────────────────────────

// Menu principale
els.menuButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    await setActiveSection(button.dataset.section);
  });
});

// View switch (es. comunita / altri-fratelli)
if (els.viewSwitchButtons) {
  els.viewSwitchButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const section = button.dataset.section;
      if (!section) return;
      await setActiveSection(section);
    });
  });
}

// Filtri Comunità
els.diocesiSelect.addEventListener("change", async () => {
  await loadParrocchie();
  await loadComunita("comunita");
});
els.parrocchiaSelect.addEventListener("change", () => loadComunita("comunita"));

// Filtri Altri Fratelli
if (els.altriDiocesiSelect) {
  els.altriDiocesiSelect.addEventListener("change", async () => {
    await loadParrocchieAltri();
    await loadComunita("altri-fratelli");
  });
}
if (els.altriParrocchiaSelect) {
  els.altriParrocchiaSelect.addEventListener("change", () => loadComunita("altri-fratelli"));
}

// Filtri Parrocchie
if (els.parrocchieDiocesiFilter) {
  els.parrocchieDiocesiFilter.addEventListener("change", loadParrocchieList);
}

// CRUD Comunità
if (els.comunitaInsertBtn) els.comunitaInsertBtn.addEventListener("click", newComunita);
if (els.altriInsertBtn) els.altriInsertBtn.addEventListener("click", newComunita);

// Modal diocesi select per modalità Altri Fratelli
const modalAltriDiocesiSelect = document.getElementById("modalAltriDiocesiSelect");
if (modalAltriDiocesiSelect) {
  modalAltriDiocesiSelect.addEventListener("change", () => {
    loadModalAltriParrocchie(modalAltriDiocesiSelect.value, "");
  });
}

// Modal Comunità
els.comunitaModalClose.addEventListener("click", closeComunitaModal);
els.comunitaModalSave.addEventListener("click", () => saveComunita(onComunitaUpdated));
els.comunitaModalDelete.addEventListener("click", deleteComunita);
els.comunitaModal.addEventListener("click", (event) => {
  if (event.target?.dataset?.close) closeComunitaModal();
});

// Modal Diocesi
els.diocesiModalClose.addEventListener("click", closeDiocesiModal);
els.diocesiModalSave.addEventListener("click", saveDiocesi);
els.diocesiModalDelete.addEventListener("click", deleteDiocesi);
els.diocesiModal.addEventListener("click", (event) => {
  if (event.target?.dataset?.close) closeDiocesiModal();
});

// Modal Parrocchia
els.parrocchiaModalClose.addEventListener("click", closeParrocchiaModal);
els.parrocchiaModalSave.addEventListener("click", saveParrocchia);
els.parrocchiaModalDelete.addEventListener("click", deleteParrocchia);
els.parrocchiaModal.addEventListener("click", (event) => {
  if (event.target?.dataset?.close) closeParrocchiaModal();
});

// Modal Tappa
els.tappaModalClose.addEventListener("click", closeTappaModal);
els.tappaModalSave.addEventListener("click", saveTappa);
els.tappaModalDelete.addEventListener("click", deleteTappa);
els.tappaModal.addEventListener("click", (event) => {
  if (event.target?.dataset?.close) closeTappaModal();
});

// CRUD Passaggi
if (els.passaggiInsertBtn) els.passaggiInsertBtn.addEventListener("click", newPassaggio);
if (els.passaggiDeleteAllBtn) els.passaggiDeleteAllBtn.addEventListener("click", deleteAllPassaggi);
if (els.passaggiDiocesiSelect) {
  els.passaggiDiocesiSelect.addEventListener("change", updatePassaggiParrocchieOptions);
}

// Modal Passaggi
els.passaggiModalClose.addEventListener("click", closePassaggiModal);
els.passaggiModalSave.addEventListener("click", savePassaggio);
els.passaggiModalDelete.addEventListener("click", deletePassaggio);
els.passaggiModal.addEventListener("click", (event) => {
  if (event.target?.dataset?.close) closePassaggiModal();
});

// CRUD Catechesi
if (els.catechesiInsertBtn) els.catechesiInsertBtn.addEventListener("click", newCatechesi);
if (els.catechesiDeleteAllBtn) {
  els.catechesiDeleteAllBtn.addEventListener("click", deleteAllCatechesi);
}
if (els.catechesiDiocesiSelect) {
  els.catechesiDiocesiSelect.addEventListener("change", updateCatechesiParrocchieOptions);
}
if (els.catechesiDiocesiFilter) {
  els.catechesiDiocesiFilter.addEventListener("change", applyCatechesiFilters);
}
if (els.catechesiParrocchiaFilter) {
  els.catechesiParrocchiaFilter.addEventListener("change", applyCatechesiFilters);
}
if (els.catechesiSearch) {
  els.catechesiSearch.addEventListener("input", applyCatechesiFilters);
}
// Sort catechesi
document.querySelectorAll(".list-grid--catechesi span[data-sort]").forEach((item) => {
  item.addEventListener("click", () => {
    const key = item.dataset.sort;
    if (!key) return;
    if (state.catechesiSort.key === key) {
      state.catechesiSort.direction = state.catechesiSort.direction === "asc" ? "desc" : "asc";
    } else {
      state.catechesiSort.key = key;
      state.catechesiSort.direction = "asc";
    }
    applyCatechesiFilters();
  });
});

// Modal Catechesi
if (els.catechesiModalClose) els.catechesiModalClose.addEventListener("click", closeCatechesiModal);
if (els.catechesiModalSave) els.catechesiModalSave.addEventListener("click", saveCatechesi);
if (els.catechesiModalDelete) els.catechesiModalDelete.addEventListener("click", deleteCatechesi);
if (els.catechesiModal) {
  els.catechesiModal.addEventListener("click", (event) => {
    if (event.target?.dataset?.close) closeCatechesiModal();
  });
}

// Selezione Daniele
if (els.selezioneDiocesiSelect) {
  els.selezioneDiocesiSelect.addEventListener("change", async () => {
    await loadSelezioneParrocchie();
    await loadSelezioneComunita();
    clearSelezioneOutput();
  });
}
if (els.selezioneParrocchiaSelect) {
  els.selezioneParrocchiaSelect.addEventListener("change", async () => {
    await loadSelezioneComunita();
    clearSelezioneOutput();
  });
}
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
].forEach((checkbox) => {
  if (checkbox) checkbox.addEventListener("change", clearSelezioneOutput);
});
if (els.selezioneGenerateBtn) {
  els.selezioneGenerateBtn.addEventListener("click", generateSelezioneOutput);
}
if (els.selezioneExportCsvBtn) {
  els.selezioneExportCsvBtn.addEventListener("click", exportSelezioneCsv);
}
if (els.selezioneResetBtn) {
  els.selezioneResetBtn.addEventListener("click", resetSelezioneForm);
}

// Estrai Dati
const diocesiExportBtn = document.getElementById("diocesiExportCsvBtn");
if (diocesiExportBtn) diocesiExportBtn.addEventListener("click", exportDiocesiCsv);
const parrocchieExportBtn = document.getElementById("parrocchieExportCsvBtn");
if (parrocchieExportBtn) parrocchieExportBtn.addEventListener("click", exportParrocchieCsv);
const tappeExportBtn = document.getElementById("tappeExportCsvBtn");
if (tappeExportBtn) tappeExportBtn.addEventListener("click", exportTappeCsv);

// Toolbar globale
if (els.refreshBtn) els.refreshBtn.addEventListener("click", refreshActive);
if (els.saveBtn) els.saveBtn.addEventListener("click", saveCurrent);

// Danger Modal
if (els.dangerModalClose) els.dangerModalClose.addEventListener("click", closeDangerModal);
if (els.dangerModal) {
  els.dangerModal.addEventListener("click", (event) => {
    if (event.target?.dataset?.close) closeDangerModal();
  });
}
if (els.dangerForm) {
  els.dangerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const phrase = "Confermo eliminazione";
    const value = els.dangerConfirmInput ? els.dangerConfirmInput.value.trim() : "";
    if (value !== phrase) {
      setStatus("Conferma non valida.");
      return;
    }
    const action = dangerState.action;
    closeDangerModal();
    if (typeof action === "function") await action();
  });
}

// ─── Inizializzazione ─────────────────────────────────────────────────────────

const initApp = () => {
  if (state.appInitialized) return;
  state.appInitialized = true;
  loadTappe();
  clearSelezioneOutput();
  setStatus("Pronto.");
};

// Esposto a window per compatibilità con auth.js (non-module)
window.initApp = initApp;
window.applyPassaggiReadOnly = applyPassaggiReadOnly;
window.applyCatechesiReadOnly = applyCatechesiReadOnly;
