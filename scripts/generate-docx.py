from docx import Document
from docx.shared import Pt

output_path = r"C:\Users\Utente\Desktop\Progetto VS_Code\DocumentoTecnico.docx"

doc = Document()

def add_heading(text, level=1):
    doc.add_heading(text, level=level)


def add_paragraph(text):
    doc.add_paragraph(text)


def add_bullets(items):
    for item in items:
        doc.add_paragraph(item, style="List Bullet")


add_heading("Documento tecnico - Gestione Comunita", level=0)
add_paragraph("Scopo: descrivere in dettaglio funzionalita, architettura e flussi per ricostruire la stessa applicazione in un nuovo progetto.")
add_paragraph("Data riferimento: 11/02/2026.")

add_heading("1. Stack e struttura del progetto", level=1)
add_bullets([
    "Backend Node.js + Express (file: newcomunita-web/server.js).",
    "Database Microsoft Access: NewComunita.accdb (connessione via node-adodb).",
    "Frontend statico (public/index.html, public/app.js, public/auth.js, public/styles.css).",
    "Single Page App: una pagina con sezioni e modali, interazione via fetch su API REST.",
])

add_heading("2. Avvio e requisiti", level=1)
add_bullets([
    "Richiede Node.js e npm.",
    "Driver Access: Microsoft.ACE.OLEDB.12.0 disponibile sul sistema Windows.",
    "Avvio: aprire la cartella newcomunita-web, eseguire 'npm install' e 'npm start'.",
    "Porta di default: 3000 (variabile PORT supportata).",
])

add_heading("3. Autenticazione e sessioni", level=1)
add_bullets([
    "Login POST /api/login con { userId, password }.",
    "Sessione su cookie HttpOnly 'session_id' con durata 8 ore (SameSite=Lax).",
    "GET /api/session per ripristino sessione nel frontend.",
    "POST /api/logout per chiusura sessione.",
    "Utenti definiti nel server (oggetto USERS), con permessi di sezione e sola lettura.",
])

add_heading("4. Permessi e accesso sezioni", level=1)
add_bullets([
    "fullAccess: accesso completo a tutte le sezioni e scrittura.",
    "sections: elenco sezioni abilitate (es. passaggi, catechesi).",
    "readOnly: se true disabilita scrittura (niente inserimento/modifica/cancellazione).",
    "Middleware: requireAuth, requireFullAccess, requireSectionAccess, requireWriteAccess.",
    "Frontend: menu nascosto per sezioni non permesse; pulsanti di scrittura nascosti in sola lettura.",
])

add_heading("5. Modello dati (Access)", level=1)
add_paragraph("Tabelle e colonne principali (mappate nello schema server):")
add_bullets([
    "Diocesi: ID, Diocesi, Vescovo, Telefono, E-Mail.",
    "Parrocchie: ID, IDDiocesi, Parrocchia, Parroco, Telefono, E-Mail.",
    "Tappe: IDTappa, Tappa.",
    "Comunita: ID, IDDiocesi, IDParrocchia, IDTappa, Comunita, NumeroCatechisti, NTC, NRF, Nata, DataPassaggio, Responsabile, Telefono, email, flag vari.",
    "Passaggi: ID_Pass, IDTappa, ID_Diocesi, ID_Parrocchia, DataConv, Equipe, TelEquipe, E-Mail, Luogo.",
    "Catechesi: ID_Cat, ID_Diocesi, ID_Parrocchia, Equipe, TelEquipe, E-Mail, Luogo, DataAnnuncio, DataInizio, Giorni.",
])

add_heading("6. API REST", level=1)
add_paragraph("Tutte le API sono protette da autenticazione (/api) e restituiscono JSON.")
add_bullets([
    "GET /api/diocesi (lista diocesi).",
    "GET /api/parrocchie?diocesiId= (lista parrocchie, filtro facoltativo).",
    "GET /api/tappe (lista tappe).",
    "GET /api/comunita?diocesiId=&parrocchiaId= (solo fullAccess).",
    "POST /api/comunita (inserimento, fullAccess).",
    "PUT /api/comunita/:id (modifica, fullAccess).",
    "DELETE /api/comunita/:id (cancellazione, fullAccess).",
    "GET /api/passaggi (sezione passaggi).",
    "POST /api/passaggi (scrittura passaggi).",
    "PUT /api/passaggi/:id (scrittura passaggi).",
    "DELETE /api/passaggi/:id e DELETE /api/passaggi (cancella tutti).",
    "GET /api/catechesi (sezione catechesi).",
    "POST /api/catechesi (scrittura catechesi).",
    "PUT /api/catechesi/:id (scrittura catechesi).",
    "DELETE /api/catechesi/:id e DELETE /api/catechesi (cancella tutti).",
    "PUT /api/diocesi/:id, /api/parrocchie/:id, /api/tappe/:id (fullAccess).",
    "DELETE /api/diocesi/:id, /api/parrocchie/:id, /api/tappe/:id (fullAccess).",
    "GET /api/schema/:table (diagnostica, fullAccess).",
])

add_heading("7. Frontend: pagine e sezioni", level=1)
add_bullets([
    "Login: form con userId/password e toggle mostra/nascondi password.",
    "Header: titolo, badge utente, pulsanti Aggiorna/Salva/Esci.",
    "Menu sezioni: Diocesi, Parrocchie, Comunita, Catechesi, Passaggi, Tappe.",
    "Sezione Comunita + Altri fratelli: filtri diocesi/parrocchia e lista con dettagli in modale.",
    "Sezione Diocesi: lista e modale dettagli (descrizione, vescovo, contatti).",
    "Sezione Parrocchie: filtro per diocesi e modale dettagli.",
    "Sezione Tappe: lista e modale.",
    "Sezione Passaggi e Catechesi: liste con pulsanti inserimento e cancella tutto.",
])

add_heading("8. Regole di visualizzazione attuali", level=1)
add_bullets([
    "Comunita: mostra solo record con numero comunita > 0.",
    "Altri fratelli: mostra solo record con numero comunita < 1.",
    "Lista comunita: non mostra record con diocesi = 'Non fornita'.",
    "Lista diocesi: non mostra record con descrizione 'Non fornita' o 'Tutte'.",
    "Lista parrocchie: non mostra record con descrizione 'Non fornita'.",
    "Menu a tendina: restano completi e includono tutti i valori di sistema.",
])

add_heading("9. Flusso dati nel client", level=1)
add_bullets([
    "Stato centrale in public/app.js (state.*).",
    "Caricamenti: loadDiocesi, loadParrocchie, loadParrocchieList, loadComunita, loadTappe, loadPassaggi, loadCatechesi.",
    "refreshActive ricarica la sezione attiva e aggiorna selettori e liste.",
    "Selezione record apre modale e popola dettagli; salvataggi inviano PUT/POST alle API.",
    "Cancellazioni singole o totali con chiamate DELETE.",
])

add_heading("10. Regole di formattazione dati", level=1)
add_bullets([
    "Date: convertite in formato Access con #YYYY-MM-DD# (server).",
    "Campi numerici: toNumber gestisce NULL e numeri invalidi.",
    "Testo: toText escapa apici singoli.",
    "Booleani: memorizzati come 1/0.",
])

add_heading("11. Punti di configurazione", level=1)
add_bullets([
    "Percorso DB: const DB_PATH in server.js.",
    "Schema Access: oggetto schema in server.js (nome tabelle/colonne).",
    "Utenti e permessi: oggetto USERS in server.js.",
    "Porta server: PORT (default 3000).",
])

add_heading("12. Linee guida per rifare l'app", level=1)
add_bullets([
    "Ricreare backend Express con le stesse API e mapping Access.",
    "Implementare sessione su cookie e permessi (fullAccess/sections/readOnly).",
    "Ricreare frontend statico con sezioni, liste e modali, usando fetch su API.",
    "Replicare filtri e regole di visibilita come sopra.",
    "Garantire compatibilita con Access e driver ACE OLEDB.",
])

# Improve readability
for p in doc.paragraphs:
    if p.style.name == "Normal":
        for run in p.runs:
            run.font.size = Pt(11)


doc.save(output_path)
print(f"Creato: {output_path}")
