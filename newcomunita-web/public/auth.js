// Diocesi disponibili per utente Gestione (devono corrispondere alle password in server.js)
const gestioneDiocesiList = [
  "Bergamo", "Brescia", "Cremona", "Fidenza",
  "Mantova", "Milano", "Pavia", "Piacenza", "Verona"
];

const auth = {
  isAuthenticated: false,
  currentUser: null,
  scope: null,
  permissions: {
    fullAccess: false,
    sections: [],
    readOnly: true,
  },

  init() {
    this.setupEventListeners();
    this.resetLoginForm();
    this.restoreSession();
  },

  setupEventListeners() {
    const loginForm = document.getElementById("loginForm");
    const logoutBtn = document.getElementById("logoutBtn");
    const togglePasswordBtn = document.getElementById("toggleLoginPassword");
    const userIdInput = document.getElementById("loginUserId");
    const diocesiSelect = document.getElementById("loginDiocesi");

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => this.logout());
    }
    if (togglePasswordBtn) {
      togglePasswordBtn.addEventListener("click", () => this.toggleLoginPassword(togglePasswordBtn));
    }
    if (userIdInput) {
      userIdInput.addEventListener("input", () => this.handleUserIdChange());
    }
    if (diocesiSelect) {
      diocesiSelect.addEventListener("change", () => this.handleDiocesiChange());
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    const userId = document.getElementById("loginUserId").value.trim();
    const password = document.getElementById("loginPassword").value;
    const diocesi = document.getElementById("loginDiocesi").value;
    const errorEl = document.getElementById("loginError");
    const isGestione = userId === "Gestione";

    if (!userId) {
      if (errorEl) {
        errorEl.textContent = "Inserisci user ID.";
      }
      return;
    }

    if (isGestione && !diocesi) {
      if (errorEl) {
        errorEl.textContent = "Seleziona una diocesi.";
      }
      // Blocca la richiesta password se manca la diocesi
      document.getElementById("loginPassword").disabled = true;
      document.getElementById("toggleLoginPassword").disabled = true;
      return;
    }
    if (isGestione && !password) {
      if (errorEl) {
        errorEl.textContent = "Inserisci la password.";
      }
      return;
    }
    if (!isGestione && !password) {
      if (errorEl) {
        errorEl.textContent = "Inserisci la password.";
      }
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, password, diocesi }),
      });

      if (!res.ok) {
        throw new Error("User ID o password non corretti.");
      }

      const payload = await res.json();
      if (errorEl) {
        errorEl.textContent = "";
      }

      this.isAuthenticated = true;
      this.currentUser = payload.userId;
      this.permissions = {
        fullAccess: Boolean(payload.fullAccess),
        sections: payload.sections || [],
        readOnly: Boolean(payload.readOnly),
      };
      this.scope = payload.scope || null;

      this.updateCurrentUserBadge();
      this.applyPermissions();
      this.showApp();
      this.updateMenuAccess();
      this.resetLoginForm();
    } catch (error) {
      if (errorEl) {
        errorEl.textContent = error.message;
      }
    }
  },

  resetLoginForm() {
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
      loginForm.reset();
    }
    const errorEl = document.getElementById("loginError");
    if (errorEl) {
      errorEl.textContent = "";
    }

    const passwordInput = document.getElementById("loginPassword");
    const togglePasswordBtn = document.getElementById("toggleLoginPassword");
    const diocesiSelect = document.getElementById("loginDiocesi");
    // Campo parrocchia rimosso
    if (passwordInput && togglePasswordBtn) {
      passwordInput.type = "password";
      togglePasswordBtn.textContent = "Mostra";
      togglePasswordBtn.setAttribute("aria-pressed", "false");
      passwordInput.disabled = false;
      togglePasswordBtn.disabled = false;
    }

    if (diocesiSelect) {
      diocesiSelect.disabled = true;
      this.fillSelectOptions(diocesiSelect, gestioneDiocesiList, "Seleziona diocesi");
    }

    this.handleUserIdChange();
  },

  toggleLoginPassword(buttonEl) {
    const passwordInput = document.getElementById("loginPassword");
    if (!passwordInput || !buttonEl) {
      return;
    }

    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    buttonEl.textContent = isHidden ? "Nascondi" : "Mostra";
    buttonEl.setAttribute("aria-pressed", String(isHidden));
  },

  async restoreSession() {
    try {
      const res = await fetch("/api/session");
      if (!res.ok) {
        return;
      }
      const session = await res.json();
      if (!session.authenticated) {
        return;
      }

      this.isAuthenticated = true;
      this.currentUser = session.userId;
      this.permissions = {
        fullAccess: Boolean(session.fullAccess),
        sections: session.sections || [],
        readOnly: Boolean(session.readOnly),
      };
      this.scope = session.scope || null;

      this.updateCurrentUserBadge();
      this.applyPermissions();
      this.showApp();
      this.updateMenuAccess();
    } catch (error) {
      console.error("Errore ripristino sessione:", error);
    }
  },

  applyPermissions() {
    window.appPermissions = {
      fullAccess: this.permissions.fullAccess,
      sections: this.permissions.sections,
      readOnly: this.permissions.readOnly,
      scope: this.scope,
    };
  },

  updateCurrentUserBadge() {
    const badge = document.getElementById("currentUserBadge");
    if (!badge) {
      return;
    }

    if (this.isAuthenticated && this.currentUser) {
      const scopeLabel =
        this.scope && this.scope.diocesiDescrizione
          ? ` (${this.scope.diocesiDescrizione})`
          : "";
      badge.textContent = `Utente: ${this.currentUser}${scopeLabel}`;
      badge.style.display = "inline-flex";
    } else {
      badge.textContent = "";
      badge.style.display = "none";
    }
  },

  showApp() {
    const loginPage = document.getElementById("loginPage");
    const mainApp = document.getElementById("mainApp");

    if (loginPage) {
      loginPage.classList.remove("is-visible");
    }

    if (mainApp) {
      mainApp.style.display = "";
    }

    if (typeof window.initApp === "function") {
      window.initApp();
    }
  },

  hideApp() {
    const loginPage = document.getElementById("loginPage");
    const mainApp = document.getElementById("mainApp");

    if (loginPage) {
      loginPage.classList.add("is-visible");
    }

    if (mainApp) {
      mainApp.style.display = "none";
    }

    this.resetLoginForm();
  },

  updateMenuAccess() {

    const menuButtons = document.querySelectorAll(".menu button");
    let allowedSections;
    // Special case for Gestione: only show specific sections
    if (this.currentUser === "Gestione") {
      allowedSections = ["comunita", "catechesi", "passaggi"];
    } else if (this.permissions.fullAccess) {
      allowedSections = [
        "diocesi",
        "parrocchie",
        "comunita",
        "selezione-daniele",
        "catechesi",
        "passaggi",
        "tappe",
      ];
    } else {
      allowedSections = (this.permissions.sections || []).flatMap((section) =>
        section === "comunita"
          ? ["comunita", "altri-fratelli", "selezione-daniele"]
          : [section]
      );
    }

    menuButtons.forEach((button) => {
      const section = button.dataset.section;
      const allowed = allowedSections.includes(section);
      button.style.display = allowed ? "" : "none";
    });

    const defaultSection = allowedSections[0] || "passaggi";
    const defaultButton = Array.from(menuButtons).find(
      (button) => button.dataset.section === defaultSection
    );
    if (defaultButton) {
      defaultButton.click();
    }

    if (typeof window.applyPassaggiReadOnly === "function") {
      window.applyPassaggiReadOnly();
    }
    if (typeof window.applyCatechesiReadOnly === "function") {
      window.applyCatechesiReadOnly();
    }
  },

  async logout() {
    if (!confirm("Sei sicuro di voler uscire?")) {
      return;
    }

    try {
      await fetch("/api/logout", { method: "POST" });
    } catch (error) {
      console.error("Errore logout:", error);
    }

    this.isAuthenticated = false;
    this.currentUser = null;
    this.permissions = {
      fullAccess: false,
      sections: [],
      readOnly: true,
    };
    this.scope = null;
    this.updateCurrentUserBadge();
    this.applyPermissions();
    this.hideApp();
  },

  handleUnauthorized() {
    this.isAuthenticated = false;
    this.currentUser = null;
    this.permissions = {
      fullAccess: false,
      sections: [],
      readOnly: true,
    };
    this.scope = null;
    this.updateCurrentUserBadge();
    this.applyPermissions();
    this.hideApp();
  },

  fillSelectOptions(selectEl, values, placeholder) {
    if (!selectEl) {
      return;
    }
    const options = [`<option value="">${placeholder}</option>`]
      .concat(values.map((value) => `<option value="${value}">${value}</option>`))
      .join("");
    selectEl.innerHTML = options;
  },

  handleUserIdChange() {
    const userId = document.getElementById("loginUserId")?.value.trim() || "";
    const diocesiSelect = document.getElementById("loginDiocesi");
    const passwordInput = document.getElementById("loginPassword");
    const togglePasswordBtn = document.getElementById("toggleLoginPassword");
    const isGestione = userId === "Gestione";

    if (diocesiSelect) {
      diocesiSelect.disabled = !isGestione;
      if (!isGestione) {
        diocesiSelect.value = "";
        this.fillSelectOptions(diocesiSelect, gestioneDiocesiList, "Seleziona diocesi");
      } else if (!diocesiSelect.options || diocesiSelect.options.length <= 1) {
        // Popola la lista diocesi con i valori statici
        this.fillSelectOptions(diocesiSelect, gestioneDiocesiList, "Seleziona diocesi");
      }
    }

    // Sblocca password solo se Gestione e diocesi selezionata, oppure se non è Gestione
    if (passwordInput && togglePasswordBtn) {
      if (!isGestione) {
        passwordInput.disabled = false;
        togglePasswordBtn.disabled = false;
      } else {
        if (diocesiSelect && diocesiSelect.value) {
          passwordInput.disabled = false;
          togglePasswordBtn.disabled = false;
        } else {
          passwordInput.disabled = true;
          togglePasswordBtn.disabled = true;
          passwordInput.value = "";
        }
      }
    }
  },

  handleDiocesiChange() {
    // Aggiorna lo stato della password quando cambia la diocesi
    this.handleUserIdChange();
  },
};

window.auth = auth;

document.addEventListener("DOMContentLoaded", () => {
  auth.init();
});
