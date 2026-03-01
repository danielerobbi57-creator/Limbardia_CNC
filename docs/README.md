# Documentazione – CnC Lombardia

Raccolta della documentazione tecnica del progetto **Cammino Neocatecumenale Lombardia**.

## Indice

| File | Contenuto |
|------|-----------|
| [ARCHITETTURA.md](./ARCHITETTURA.md) | Panoramica completa dell'app: struttura, backend, frontend, API, problemi noti |
| [SCHEMA_DATABASE.md](./SCHEMA_DATABASE.md) | Schema di tutte le tabelle Access con mapping JS ↔ Access |
| [REFACTORING.md](./REFACTORING.md) | Piano di refactoring per priorità e nuove funzionalità da sviluppare |
| [GUIDA_SVILUPPO.md](./GUIDA_SVILUPPO.md) | Come avviare l'app, aggiungere endpoint, helper disponibili, debug |

## Stack tecnico

- **Backend:** Node.js + Express + node-adodb (Access via OLEDB)
- **Frontend:** Vanilla JS + HTML + CSS (SPA senza framework)
- **Database:** Microsoft Access (`.accdb`)
- **OS:** Windows (vincolo per OLEDB)

## Quick start

```powershell
cd newcomunita-web
npm install
npm start
# http://localhost:3000
```

## Prossimi sviluppi consigliati

1. Sicurezza: spostare credenziali in `.env` + rate limiting login
2. Refactoring backend: modularizzare `server.js` (fatto per il frontend ✅)
3. UX: aggiungere ricerca testo libero sulle comunità
4. Feature: dashboard statistiche per diocesi
