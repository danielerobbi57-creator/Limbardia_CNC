# Piano di Refactoring e Sviluppo

## Priorità

Le attività sono ordinate per **impatto / rischio**. Ogni sezione riporta lo stato corrente, l'obiettivo e le azioni concrete.

---

## FASE 1 – Sicurezza e Stabilità (Alta priorità)

### 1.1 – Spostare le credenziali in variabili d'ambiente / file di configurazione

**Problema:** Password e scope hardcodati in `server.js` e `auth.js`.  
**Soluzione:**
- Creare un file `.env` (escluso da git) con le password degli utenti
- Caricare con `dotenv` all'avvio
- Rimuovere `GESTIONE_SCOPE_MAP` da `auth.js` (già presente nel server) e caricarla via API

**File interessati:** `server.js`, `public/auth.js`

---

### 1.2 – Rate limiting sul login

**Problema:** Nessun limite ai tentativi di login.  
**Soluzione:** Aggiungere `express-rate-limit` sull'endpoint `/api/login` (es. max 10 tentativi / 15 min per IP).

**File interessati:** `server.js`

---

### 1.3 – Sessioni persistenti (opzionale)

**Problema:** Sessioni perse ad ogni riavvio del server.  
**Soluzione:** Usare `express-session` con store su filesystem (`session-file-store`) o SQLite.

---

## FASE 2 – Refactoring Backend (Media priorità)

### 2.1 – Modularizzazione di `server.js`

**Problema:** `server.js` è un file unico di ~750 righe con tutto: config, middleware, schema, route.  
**Obiettivo struttura:**

```
newcomunita-web/
├── server.js              # Entry point (solo app.listen)
├── src/
│   ├── config.js          # USERS, GESTIONE_SCOPE_MAP, DB_PATH
│   ├── db.js              # Connessione ADODB, enqueueDb, helper SQL
│   ├── schema.js          # Definizione schema tabelle
│   ├── middleware/
│   │   ├── auth.js        # requireAuth, requireFullAccess, ecc.
│   │   └── session.js     # parseCookies, getSession, setSessionCookie
│   └── routes/
│       ├── login.js       # POST /api/login, /api/logout, /api/session
│       ├── diocesi.js     # GET/PUT/DELETE /api/diocesi
│       ├── parrocchie.js  # GET/PUT/DELETE /api/parrocchie
│       ├── tappe.js       # GET/PUT/DELETE /api/tappe
│       ├── comunita.js    # CRUD /api/comunita
│       ├── passaggi.js    # CRUD /api/passaggi
│       ├── catechesi.js   # CRUD /api/catechesi
│       ├── gmg.js         # CRUD /api/gmg-seul
│       └── selezione.js   # POST /api/selezione/export-csv
```

---

### 2.2 – Rimuovere duplicazione `GESTIONE_SCOPE_MAP`

**Problema:** La mappa diocesi/parrocchie/password è replicata in `server.js` e `auth.js`.  
**Soluzione:** Esporre un endpoint `/api/gestione-scope` (autenticato) che restituisce solo le chiavi (diocesi e parrocchie), senza le password. Il frontend le usa solo per popolare i select del login.

---

## FASE 3 – Refactoring Frontend ✅ COMPLETATA

### 3.1 – Modularizzazione di `app.js` ✅

**Problema:** `app.js` era ~3000 righe non strutturate.  
**Soluzione applicata:** Suddiviso in moduli ES nativi (`<script type="module">`) senza bundler.

```
public/
├── auth.js              # Autenticazione (invariato, classic script)
├── styles.css           # Stili (invariato)
├── js/
│   ├── main.js        # Entry point: initApp(), navigazione, event listener
│   ├── state.js       # Oggetto state globale + refs DOM (els)
│   ├── api.js         # apiFetch(): wrapper fetch centralizzato
│   ├── utils.js       # Funzioni pure (date, filtri, select …)
│   └── permissions.js # Controllo permessi + UI read-only
└── sections/
    ├── comunita.js    # CRUD comunità + altri fratelli
    ├── diocesi.js     # CRUD diocesi
    ├── parrocchie.js  # CRUD parrocchie
    ├── tappe.js       # CRUD tappe
    ├── passaggi.js    # CRUD passaggi + eliminazione bulk
    ├── catechesi.js   # CRUD catechesi + filtri/sort + eliminazione bulk
    ├── selezione.js   # Selezione Daniele + export CSV
    └── dangerModal.js # Modale conferma operazioni distruttive
```

**Bridge auth ↔ main:** `auth.js` (classic) chiama `window.initApp()` esposto da `js/main.js` (ES Module).  
**File rimossi:** `public/app.js` (monolite), `public/api/index.php` (backend PHP alternativo inutilizzato).

---

### 3.2 – Centralizzare le chiamate API ✅

**Soluzione applicata:** `js/api.js` esporta `apiFetch()` — gestisce automaticamente 401 (redirect login) e 403.

---

### 3.3 – Aggiungere ricerca/filtraggio lato client

**Problema:** Nessun campo di ricerca nelle sezioni principali.  
**Da aggiungere:**
- Campo di ricerca testo libero su comunità (per nome, responsabile, email)
- Filtraggio lato client (i dati sono già in `state`)

---

## FASE 4 – Nuove Funzionalità

### 4.1 – Esportazione dati avanzata

- Export PDF delle comunità per parrocchia (via server con `pdf-lib` o `puppeteer`)
- Export Excel (XLSX) invece del solo CSV

### 4.2 – Audit log

- Tracciare le modifiche (chi ha modificato cosa, quando) in una tabella Access dedicata

### 4.3 – Dashboard statistiche

- Riepilogo: numero comunità per diocesi, numero fratelli totali, tappe in corso
- Vista aggregata visualizzabile a schermo (senza download)

### 4.4 – Gestione parrocchie per utente Gestione

- Attualmente l'utente Gestione ha `fullAccess: true` nel server, ma solo le sezioni limitate nella UI
- Allineare la logica: il server dovrebbe applicare lo scope anche senza `fullAccess`

---

## Stato Attuale delle Feature

| Feature                        | Stato         |
|-------------------------------|---------------|
| Login / sessione               | ✅ Funzionante |
| Visualizzazione comunità       | ✅ Funzionante |
| Modifica comunità              | ✅ Funzionante |
| Inserimento/cancellazione com. | ✅ Funzionante |
| Visualizzazione passaggi       | ✅ Funzionante |
| Gestione catechesi             | ✅ Funzionante |
| GMG SEUL CRUD                  | ✅ Funzionante |
| Export CSV selezione           | ✅ Funzionante |
| Export CSV GMG                 | ✅ Funzionante |
| Modularizzazione frontend      | ✅ Completato  |
| Ricerca testo libero           | ❌ Mancante   |
| Paginazione liste              | ❌ Mancante   |
| Export PDF                     | ❌ Mancante   |
| Dashboard statistiche          | ❌ Mancante   |
| Audit log modifiche            | ❌ Mancante   |
| Credenziali sicure (dotenv)    | ❌ Da fare    |
| Rate limiting login            | ❌ Da fare    |
| Modularizzazione backend       | ❌ Da fare    |
