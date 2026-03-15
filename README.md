# CnC Lombardia – Documentazione Completa

## Panoramica
Applicazione web per la gestione dei dati del Cammino Neocatecumenale in Lombardia.

- **Backend:** Node.js + Express + node-adodb (Access via OLEDB)
- **Frontend:** Vanilla JS + HTML + CSS (SPA senza framework)
- **Database:** Microsoft Access (.accdb)
- **OS:** Windows (vincolo per OLEDB)

---

## Struttura delle Cartelle

```
CnC_Lombardia/
├── NewComunita.accdb          # Database Access (fonte dati)
├── newcomunita-web/           # Applicazione principale
│   ├── server.js              # Server Express + logica API
│   ├── package.json
│   └── public/                # Frontend statico servito da Express
│       ├── index.html         # SPA shell (nav, sezioni, modali)
│       ├── auth.js            # Gestione autenticazione frontend
│       ├── styles.css         # Stili
│       ├── js/                # Moduli core ES Modules
│       │   ├── main.js        # Entry point – event listener, navigazione
│       │   ├── state.js       # Stato globale e riferimenti DOM
│       │   ├── api.js         # Wrapper fetch centralizzato
│       │   ├── utils.js       # Funzioni di utilità pure
│       │   └── permissions.js # Controllo permessi e UI read-only
│       └── sections/          # Moduli per sezione applicativa
│           ├── comunita.js    # CRUD comunità + altri fratelli
│           ├── diocesi.js     # CRUD diocesi
│           ├── parrocchie.js  # CRUD parrocchie
│           ├── tappe.js       # CRUD tappe
│           ├── passaggi.js    # CRUD passaggi
│           ├── catechesi.js   # CRUD catechesi + filtri/sort
│           ├── selezione.js   # Selezione Daniele + export CSV
│           └── dangerModal.js # Modale di conferma eliminazione
├── scripts/                   # Utilità Python/JS
│   ├── generate-docx.py
│   ├── generate-schema.mjs
│   └── update_newcomunita_from_old.py
├── docs/                      # Documentazione tecnica
└── app/                       # Cartella Next.js (non usata in produzione)
```

---

## Backend

- **Express 4** per routing HTTP
- **node-adodb** per connessione al database Access tramite OLEDB
- **Sessioni in-memory** (Map): nessun database di sessioni, perso al riavvio del server
- **Cookie HTTP-only** (`session_id`) per il tracking della sessione (durata 8h)
- Le query vengono serializzate tramite una coda promise (`dbQueue`) per evitare race condition.

### Architettura DB
```
rawConnection (ADODB) → enqueueDb() → connection.query/execute → route handler
```

---

## Frontend

- SPA con Vanilla JS, HTML, CSS.
- Moduli principali: main.js (entry point), state.js (stato globale), api.js (fetch), utils.js (utility), permissions.js (permessi).
- Sezioni: comunita.js, diocesi.js, parrocchie.js, tappe.js, passaggi.js, catechesi.js, selezione.js, dangerModal.js.

---

## Database

Schema dettagliato delle tabelle (vedi docs/SCHEMA_DATABASE.md):
- Diocesi, Parrocchie, Comunità, Tappe, Passaggi, Catechesi, ecc.
- Mapping tra campi JS e Access.

---

## Guida Sviluppo

### Prerequisiti
- **Windows** (obbligatorio: il driver OLEDB per Access è solo Windows)
- **Node.js** ≥ 18
- **Microsoft Access Database Engine 2016** (32-bit o 64-bit, deve corrispondere alla versione di Node.js)
  - Download: https://www.microsoft.com/en-us/download/details.aspx?id=54920

### Avvio
```
powershell
cd newcomunita-web
npm install
npm start
# http://localhost:3000
```

### Utenti di test
| User ID    | Password        | Accesso                                |
|------------|-----------------|----------------------------------------|
| Daniele    | Beowolf1@       | Completo (tutte le sezioni)            |
| cnc        | CnCLombardia    | Passaggi e Catechesi (lettura+scrittura)|
| cammino    | neocatecumenale | Passaggi e Catechesi (solo lettura)    |
| Gestione   | vedi docs       | Dati scopati per parrocchia            |

---

## Come aggiungere un endpoint

1. In server.js, aggiungere il route handler dopo il middleware `app.use("/api", requireAuth)`:

```javascript
app.get("/api/nuova-entity", requireAuth, async (req, res) => {
  try {
    const rows = await connection.query(`SELECT * FROM [NuovaTabella]`);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: formatDbError(error) });
  }
});
```

---

## Prossimi sviluppi consigliati

1. Sicurezza: spostare credenziali in `.env` + rate limiting login
2. Refactoring backend: modularizzare `server.js`
3. UX: aggiungere ricerca testo libero sulle comunità
4. Feature: dashboard statistiche per diocesi

---

## Riferimenti

- docs/ARCHITETTURA.md: Panoramica completa dell'app
- docs/SCHEMA_DATABASE.md: Schema tabelle Access
- docs/REFACTORING.md: Piano refactoring
- docs/GUIDA_SVILUPPO.md: Guida sviluppo, debug, test

---

Per dettagli tecnici, consultare i file nella cartella docs.
