# Architettura dell'Applicazione – CnC Lombardia

## Panoramica

Applicazione web per la gestione dei dati del Cammino Neocatecumenale in Lombardia.  
Stack: **Node.js + Express** (backend), **Vanilla JS + HTML/CSS** (frontend), **Microsoft Access** (database `.accdb`).

---

## Struttura delle Cartelle

```
CnC_Lombardia/
├── NewComunita.accdb          # Database Access (fonte dati)
├── newcomunita-web/           # Applicazione principale
│   ├── server.js              # Server Express + tutta la logica API
│   ├── package.json
│   └── public/                # Frontend statico servito da Express
│       ├── index.html         # SPA monolitica (tutta la UI)
│       ├── app.js             # Logica frontend (~3000 righe)
│       ├── auth.js            # Gestione autenticazione frontend (~490 righe)
│       └── styles.css         # Stili (~595 righe)
├── scripts/                   # Utilità Python
│   ├── generate-docx.py
│   ├── generate-schema.mjs
│   └── update_newcomunita_from_old.py
├── docs/                      # ← Documentazione tecnica (questa cartella)
└── app/                       # Cartella Next.js (attualmente non usata in produzione)
```

---

## Backend – `server.js`

### Tecnologie
- **Express 4** per routing HTTP
- **node-adodb** per connessione al database Access tramite OLEDB (`Microsoft.ACE.OLEDB.12.0`)
- **Sessioni in-memory** (Map): nessun database di sessioni, perso al riavvio del server
- **Cookie HTTP-only** (`session_id`) per il tracking della sessione (durata 8h)

### Architettura DB
Le query vengono **serializzate** tramite una coda promise (`dbQueue`) per evitare race condition con node-adodb che non supporta query concorrenti.

```
rawConnection (ADODB) → enqueueDb() → connection.query/execute → route handler
```

### Schema Database

| Alias JS    | Tabella Access        | Descrizione                          |
|-------------|----------------------|--------------------------------------|
| `comunita`  | `Comunità`           | Comunità neocatecumenali             |
| `diocesi`   | `Diocesi`            | Diocesi lombarde e limitrofe         |
| `parrocchia`| `Parrocchie`         | Parrocchie per diocesi               |
| `tappe`     | `Tappe`              | Tappe del cammino                    |
| `passaggi`  | `Passaggi`           | Convocazioni/passaggi di tappa       |
| `catechesi` | `Catechesi`          | Sessioni di catechesi                |
| `gmgSeul`   | `Iscritto_GMG`       | Iscritti GMG SEUL (fallback: `Isritto_GMG`) |

### Autenticazione e Utenti

Gli utenti sono **hardcodati** in `server.js` nell'oggetto `USERS`:

| Username | Password       | Accesso              | ReadOnly |
|----------|----------------|----------------------|----------|
| `cnc`    | `CnCLombardia` | passaggi, catechesi  | No       |
| `cammino`| `neocatecumenale` | passaggi, catechesi | **Sì** |
| `Daniele`| `Beowolf1@`    | **Full access**      | No       |
| `Gestione` | (password per parrocchia) | comunita, catechesi, passaggi, gmg-seul | No |

#### Utente Gestione
- Seleziona **diocesi + parrocchia** al login
- La password corrisponde a un numero ordinale italiano (es. "Uno", "Due"…)
- Ha accesso **scopato** solo ai propri dati (tutte le query filtrano per `diocesiId` + `parrocchiaId`)

### Middleware di Autorizzazione
```
requireAuth          → sessione valida
requireFullAccess    → fullAccess === true
requireSectionAccess → fullAccess || sections.includes(section)
requireWriteAccess   → requireSectionAccess + !readOnly
```

### Endpoint API

| Metodo | Endpoint                    | Auth              | Descrizione                    |
|--------|-----------------------------|-------------------|--------------------------------|
| POST   | `/api/login`                | —                 | Login                          |
| POST   | `/api/logout`               | —                 | Logout                         |
| GET    | `/api/session`              | —                 | Stato sessione corrente        |
| GET    | `/api/diocesi`              | auth              | Lista diocesi                  |
| PUT    | `/api/diocesi/:id`          | fullAccess        | Modifica diocesi               |
| DELETE | `/api/diocesi/:id`          | fullAccess        | Elimina diocesi                |
| GET    | `/api/parrocchie`           | auth              | Lista parrocchie               |
| PUT    | `/api/parrocchie/:id`       | fullAccess        | Modifica parrocchia            |
| DELETE | `/api/parrocchie/:id`       | fullAccess        | Elimina parrocchia             |
| GET    | `/api/tappe`                | auth              | Lista tappe                    |
| PUT    | `/api/tappe/:id`            | fullAccess        | Modifica tappa                 |
| DELETE | `/api/tappe/:id`            | fullAccess        | Elimina tappa                  |
| GET    | `/api/comunita`             | fullAccess        | Lista comunità                 |
| POST   | `/api/comunita`             | fullAccess        | Nuova comunità                 |
| PUT    | `/api/comunita/:id`         | fullAccess        | Modifica comunità              |
| DELETE | `/api/comunita/:id`         | fullAccess        | Elimina comunità               |
| GET    | `/api/passaggi`             | section:passaggi  | Lista passaggi                 |
| POST   | `/api/passaggi`             | write:passaggi    | Nuovo passaggio                |
| PUT    | `/api/passaggi/:id`         | write:passaggi    | Modifica passaggio             |
| DELETE | `/api/passaggi/:id`         | write:passaggi    | Elimina passaggio              |
| DELETE | `/api/passaggi`             | write:passaggi    | Elimina tutti i passaggi       |
| GET    | `/api/catechesi`            | section:catechesi | Lista catechesi                |
| POST   | `/api/catechesi`            | write:catechesi   | Nuova catechesi                |
| PUT    | `/api/catechesi/:id`        | write:catechesi   | Modifica catechesi             |
| DELETE | `/api/catechesi/:id`        | write:catechesi   | Elimina catechesi              |
| DELETE | `/api/catechesi`            | write:catechesi   | Elimina tutte catechesi        |
| GET    | `/api/gmg-seul`             | section:gmg-seul  | Lista iscritti GMG             |
| POST   | `/api/gmg-seul`             | write:gmg-seul    | Nuovo iscritto GMG             |
| PUT    | `/api/gmg-seul/:id`         | write:gmg-seul    | Modifica iscritto GMG          |
| DELETE | `/api/gmg-seul/:id`         | write:gmg-seul    | Elimina iscritto GMG           |
| GET    | `/api/gmg-seul/schema`      | section:gmg-seul  | Schema colonne GMG             |
| GET    | `/api/gmg-seul/comunita-options` | section:gmg-seul | Opzioni comunità per GMG  |
| POST   | `/api/selezione/export-csv` | fullAccess        | Esporta selezione in CSV       |
| POST   | `/api/gmg-seul/export-csv`  | section:gmg-seul  | Esporta GMG in CSV             |
| GET    | `/api/schema/:table`        | fullAccess        | Metadati tabella               |

---

## Frontend – `public/`

### Struttura
- **Single Page Application** (nessun framework, Vanilla JS)
- Tutti i dati sono in un oggetto `state` globale
- Tutti gli elementi DOM sono referenziati in un oggetto `els` globale

### File principali

| File        | Righe | Responsabilità                                          |
|-------------|-------|---------------------------------------------------------|
| `index.html`| ~691  | Struttura HTML: nav, sezioni, modali, form              |
| `app.js`    | ~3027 | Logica app: fetch dati, render liste, gestione modali  |
| `auth.js`   | ~492  | Login/logout, gestione sessione, permessi UI            |
| `styles.css`| ~595  | Design system (variabili CSS, layout, componenti)       |

### Sezioni dell'applicazione

| Sezione            | Visibile a                        | Descrizione                        |
|--------------------|-----------------------------------|------------------------------------|
| `comunita`         | fullAccess, Gestione              | Gestione comunità (con filtri)     |
| `altri-fratelli`   | fullAccess                        | Vista comunità "altri fratelli"    |
| `parrocchie`       | fullAccess                        | Gestione parrocchie                |
| `diocesi`          | fullAccess                        | Gestione diocesi                   |
| `tappe`            | fullAccess                        | Gestione tappe del cammino         |
| `catechesi`        | cnc, cammino, Gestione            | Sessioni di catechesi              |
| `passaggi`         | cnc, cammino, Gestione            | Passaggi di tappa                  |
| `selezione-daniele`| fullAccess                        | Maschera di selezione + export CSV |
| `gmg-seul`         | Gestione, sezione gmg-seul        | Gestione iscritti GMG SEUL         |

### Design System (CSS)

Variabili principali:
```css
--bg: #f4f1e7          /* sfondo pagina */
--panel: #fff7ee       /* sfondo pannelli */
--ink: #2a241f         /* testo principale */
--accent: #c45a2a      /* arancio CnC */
```
Font: **Newsreader** (headings) + **Space Grotesk** (corpo).

---

## Problemi Noti e Debito Tecnico

### Critici
1. **Password in chiaro nel codice** – `USERS` e `GESTIONE_SCOPE_MAP` con password hardcodate in `server.js`
2. **Sessioni in-memory** – perse ad ogni riavvio; nessuna persistenza; nessun limite di sessioni
3. **Nessun rate limit** sul login – vulnerabilità a brute-force

### Architetturali
4. **`app.js` monolitico** (~3000 righe) – nessuna modularizzazione
5. **`GESTIONE_SCOPE_MAP` duplicato** – presente sia in `server.js` che in `auth.js`
6. **Nessuna validazione input SQL-safe robusta** – usa escape manuale, no prepared statements (Access non li supporta tramite ADODB)
7. **Connessione Access a 32-bit** – richiede runtime OLEDB 32-bit installato su Windows

### UX / Funzionalità
8. **Nessun feedback di caricamento** sulle liste durante fetch
9. **Nessuna paginazione** – tutte le righe caricate in memoria
10. **Nessun sistema di ricerca globale**

---

## Dipendenze

```json
{
  "express": "^4.19.2",
  "node-adodb": "^5.0.3"
}
```

Node-adodb richiede il driver **Microsoft ACE OLEDB** (32-bit) installato sulla macchina Windows.
