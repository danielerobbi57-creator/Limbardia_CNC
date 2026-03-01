# Guida per lo Sviluppo

## Prerequisiti

- **Windows** (obbligatorio: il driver OLEDB per Access è solo Windows)
- **Node.js** ≥ 18
- **Microsoft Access Database Engine 2016** (32-bit o 64-bit, deve corrispondere alla versione di Node.js)
  - Download: https://www.microsoft.com/en-us/download/details.aspx?id=54920

## Avvio dell'applicazione

```powershell
cd newcomunita-web
npm install
npm start
# → Server in ascolto su http://localhost:3000
```

## Utenti di test

| User ID    | Password        | Accesso                                |
|------------|-----------------|----------------------------------------|
| `Daniele`  | `Beowolf1@`     | Completo (tutte le sezioni)            |
| `cnc`      | `CnCLombardia`  | Passaggi e Catechesi (lettura+scrittura)|
| `cammino`  | `neocatecumenale` | Passaggi e Catechesi (solo lettura)  |
| `Gestione` | vedi sotto      | Dati scopati per parrocchia            |

### Login utente Gestione
1. Inserire `Gestione` come User ID
2. Selezionare Diocesi (es. Milano)
3. Selezionare Parrocchia (es. Milano Baggio)
4. Inserire la password corrispondente (es. `Diciassette`)

La mappatura completa è in:
- Backend: `server.js` → `GESTIONE_SCOPE_MAP`
- Frontend: `public/auth.js` → `gestioneScopeMap`

## Struttura dei file principali

```
newcomunita-web/
├── server.js          # ← Tutto il backend (Express + API + DB)
└── public/
    ├── index.html     # ← Tutta la UI (HTML)
    ├── app.js         # ← Logica frontend (~3000 righe)
    ├── auth.js        # ← Login/permessi frontend (~490 righe)
    └── styles.css     # ← Stili
```

## Come aggiungere un nuovo endpoint

1. In `server.js`, aggiungere il route handler dopo il middleware `app.use("/api", requireAuth)`:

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

2. In `public/app.js`, aggiungere la funzione fetch e il render.
3. In `public/index.html`, aggiungere la sezione/modal HTML se necessario.
4. In `public/auth.js`, aggiungere la sezione all'array `allowedSections` per gli utenti che devono vederla.

## Come aggiungere un campo alla tabella Comunità

1. Aggiungere il campo in Access nel file `NewComunita.accdb`
2. In `server.js` → `schema.comunita`, aggiungere il mapping:
   ```javascript
   nuovoCampo: "NomeCampoInAccess",
   ```
3. Aggiungere il campo nelle query SELECT, INSERT, UPDATE in `server.js` (sezioni `GET /api/comunita`, `POST /api/comunita`, `PUT /api/comunita/:id`)
4. In `public/index.html`, aggiungere l'input nel modal `comunitaModal`
5. In `public/app.js`, aggiungere la lettura e scrittura del campo nelle funzioni di caricamento/salvataggio del modal

## Helper SQL disponibili in `server.js`

| Funzione              | Uso                                              |
|-----------------------|--------------------------------------------------|
| `q(name)`             | Racchiude un nome in `[...]` per Access          |
| `toText(value)`       | Converte in stringa SQL (`'valore'` o `NULL`)    |
| `toNumber(value)`     | Converte in numero SQL (`123` o `NULL`)          |
| `toBoolean(value)`    | Converte in `1` o `0`                            |
| `formatAccessDate(v)` | Converte in data Access (`#YYYY-MM-DD#` o NULL)  |

## Debug comune

### "Errore ADODB" al primo avvio
- Verificare che `NewComunita.accdb` sia al percorso corretto (`../NewComunita.accdb` rispetto a `server.js`)
- Verificare che il runtime ACE OLEDB sia installato
- Verificare che la versione (32/64-bit) di Node.js e OLEDB coincidano

### Le sessioni scadono al riavvio
- Comportamento atteso: le sessioni sono in-memory. Fare di nuovo login.

### Errore "tabella non trovata"
- Controllare il nome della tabella in Access (attenzione agli accenti, es. `Comunità` con accent)
- Usare `/api/schema/:table` per verificare il nome reale della tabella

## Convenzioni di codice

- **Backend:** CommonJS (`require`/`module.exports`), async/await, nessun ORM
- **Frontend:** Vanilla JS ES5/ES6 senza moduli (no `import`), tutto nello scope globale
- **Nomi:** italiano per variabili di dominio, inglese per infrastruttura
- **SQL:** sempre usare `q()` per i nomi di campo/tabella per evitare errori con caratteri speciali
