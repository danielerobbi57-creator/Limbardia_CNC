const gestioneScopeMap = {
  Bergamo: {
    "Bergamo Maria Assunta Cologno": "Uno",
    "Bergamo S.Antonio da Padova": "Due",
  },
  Brescia: {
    "Brescia Chiari": "Tre",
    "Brescia Erbanno": "Quattro",
    "Brescia Gottolengo": "Cinque",
    "Brescia Nozza": "Sei",
    "Brescia San Pancrazio": "Sette",
    "Brescia Santissima Trinità": "Otto",
    "Brescia Verolanova": "Nove",
    "Brescia Volta": "Dieci",
  },
  Cremona: {
    "Cremona Cassano D'Adda": "Undici",
    "Cremona Sant'Ilario": "Dodici",
    "Cremona Viadana": "Tredici",
  },
  Fidenza: {
    "Fidenza Pellegrino Parmense": "Quattordici",
    "Fidenza San Pedretto": "Quindici",
  },
  Mantova: {
    "Mantova San Pio X": "Sedici",
  },
  Milano: {
    "Milano Baggio": "Diciassette",
    "Milano Madonna dei poveri": "Diciotto",
    "Milano Mezzate": "Diciannove",
    "Milano S. Benedetto Don Orione": "Venti",
    "Milano S. Giovanni Crisostomo": "Ventuno",
    "Milano San Donato": "Ventidue",
    "Milano San Gerolamo Emiliani": "Ventitre",
    "Milano San Martino": "Ventiquattro",
    "Milano Sant' Agostino": "Venticonque",
    "Milano Santa Rita": "Ventisei",
    "Milano Santi Nabore e Felice": "Ventisette",
    "Milano Zivido": "Ventotto",
  },
  Pavia: {
    "Pavia San Francesco": "Ventinove",
    "Pavia Santa Maria della Scala": "Trenta",
  },
  Piacenza: {
    "Piacenza Borgonovo Val Tidone": "Trentuno",
    "Piacenza Caorso": "Trentadue",
    "Piacenza Sacra Famiglia": "Trentatre",
    "Piacenza San Giuseppe Operaio": "Trentaquattro",
    "Piacenza Santi Angeli Custodi": "Trentacinque",
    "Piacenza Santissima Trinità": "Trentasei",
  },
  Verona: {
    "Verona Borgonuovo Beata Vergine Maria": "Trentasette",
    "Verona Cà degli Oppi": "Trentotto",
    "Verona Carcere": "Trentanove",
    "Verona Madonna della Fraternità": "Quaranta",
    "Verona Polpenazze": "Quarantuno",
    "Verona San Pietro Apostolo": "Quarantadue",
    "Verona Sanguinetto": "Quarantatre",
    "Verona Santa Teresa": "Quarantaquattro",
    "Verona Tempio Votivo": "Quarantacinque",
  },
};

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
    const parrocchiaSelect = document.getElementById("loginParrocchia");

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e));
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => this.logout());
    }

    if (togglePasswordBtn) {
      togglePasswordBtn.addEventListener("click", () =>
        this.toggleLoginPassword(togglePasswordBtn)
      );
    }

    if (userIdInput) {
      userIdInput.addEventListener("input", () => this.handleUserIdChange());
    }

    if (diocesiSelect) {
      diocesiSelect.addEventListener("change", () => this.handleDiocesiChange());
    }

    if (parrocchiaSelect) {
      parrocchiaSelect.addEventListener("change", () => this.handleUserIdChange());
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    const userId = document.getElementById("loginUserId").value.trim();
    const password = document.getElementById("loginPassword").value;
    const diocesi = document.getElementById("loginDiocesi").value;
    const parrocchia = document.getElementById("loginParrocchia").value;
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
      return;
    }

    if (isGestione && !parrocchia) {
      if (errorEl) {
        errorEl.textContent = "Seleziona una parrocchia.";
      }
      return;
    }

    if (!password) {
      if (errorEl) {
        errorEl.textContent = "Inserisci la password.";
      }
      return;
    }

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, password, diocesi, parrocchia }),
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
    const parrocchiaSelect = document.getElementById("loginParrocchia");
    if (passwordInput && togglePasswordBtn) {
      passwordInput.type = "password";
      togglePasswordBtn.textContent = "Mostra";
      togglePasswordBtn.setAttribute("aria-pressed", "false");
      passwordInput.disabled = false;
      togglePasswordBtn.disabled = false;
    }

    if (diocesiSelect) {
      diocesiSelect.disabled = true;
      this.fillSelectOptions(diocesiSelect, Object.keys(gestioneScopeMap), "Seleziona diocesi");
    }

    if (parrocchiaSelect) {
      parrocchiaSelect.disabled = true;
      this.fillSelectOptions(parrocchiaSelect, [], "Seleziona parrocchia");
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
        this.scope && this.scope.diocesiDescrizione && this.scope.parrocchiaDescrizione
          ? ` (${this.scope.diocesiDescrizione} / ${this.scope.parrocchiaDescrizione})`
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
      allowedSections = ["comunita", "catechesi", "passaggi", "gmg-seul"];
    } else if (this.permissions.fullAccess) {
      allowedSections = [
        "diocesi",
        "parrocchie",
        "comunita",
        "selezione-daniele",
        "gmg-seul",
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

  fillParrocchieForDiocesi(diocesi, keepCurrentSelection = true) {
    const parrocchiaSelect = document.getElementById("loginParrocchia");
    if (!parrocchiaSelect) {
      return;
    }
    const previousValue = keepCurrentSelection ? parrocchiaSelect.value : "";
    const parrocchie = diocesi ? Object.keys(gestioneScopeMap[diocesi] || {}) : [];
    this.fillSelectOptions(parrocchiaSelect, parrocchie, "Seleziona parrocchia");
    if (keepCurrentSelection && previousValue && parrocchie.includes(previousValue)) {
      parrocchiaSelect.value = previousValue;
    }
  },

  handleUserIdChange() {
    const userId = document.getElementById("loginUserId")?.value.trim() || "";
    const diocesiSelect = document.getElementById("loginDiocesi");
    const parrocchiaSelect = document.getElementById("loginParrocchia");
    const passwordInput = document.getElementById("loginPassword");
    const togglePasswordBtn = document.getElementById("toggleLoginPassword");
    const isGestione = userId === "Gestione";

    if (diocesiSelect) {
      diocesiSelect.disabled = !isGestione;
      if (!isGestione) {
        diocesiSelect.value = "";
      }
    }

    if (parrocchiaSelect) {
      if (!isGestione) {
        this.fillSelectOptions(parrocchiaSelect, [], "Seleziona parrocchia");
        parrocchiaSelect.disabled = true;
      } else {
        const diocesi = diocesiSelect?.value || "";
        if (!diocesi) {
          this.fillSelectOptions(parrocchiaSelect, [], "Seleziona parrocchia");
        }
        parrocchiaSelect.disabled = !diocesi;
      }
    }

    if (passwordInput && togglePasswordBtn) {
      const canTypePassword = !isGestione || Boolean(parrocchiaSelect?.value);
      passwordInput.disabled = !canTypePassword;
      togglePasswordBtn.disabled = !canTypePassword;
      if (!canTypePassword) {
        passwordInput.value = "";
      }
    }
  },

  handleDiocesiChange() {
    const diocesiSelect = document.getElementById("loginDiocesi");
    const parrocchiaSelect = document.getElementById("loginParrocchia");
    const diocesi = diocesiSelect?.value || "";
    this.fillParrocchieForDiocesi(diocesi, false);
    if (parrocchiaSelect) {
      parrocchiaSelect.disabled = !diocesi;
    }
    this.handleUserIdChange();
  },
};

window.auth = auth;

document.addEventListener("DOMContentLoaded", () => {
  auth.init();
});
