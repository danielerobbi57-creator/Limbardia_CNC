# Schema Database – NewComunita.accdb

## Tabelle

### Diocesi
| Campo JS       | Campo Access | Tipo    | Note               |
|----------------|--------------|---------|--------------------|
| `id`           | `ID`         | Numero  | Chiave primaria    |
| `descrizione`  | `Diocesi`    | Testo   |                    |
| `vescovo`      | `Vescovo`    | Testo   |                    |
| `telefono`     | `Telefono`   | Testo   |                    |
| `email`        | `E-Mail`     | Testo   |                    |

---

### Parrocchie
| Campo JS       | Campo Access  | Tipo    | Note                      |
|----------------|---------------|---------|---------------------------|
| `id`           | `ID`          | Numero  | Chiave primaria           |
| `diocesiId`    | `IDDiocesi`   | Numero  | FK → Diocesi.ID           |
| `descrizione`  | `Parrocchia`  | Testo   |                           |
| `parroco`      | `Parroco`     | Testo   |                           |
| `telefono`     | `Telefono`    | Testo   |                           |
| `email`        | `E-Mail`      | Testo   |                           |

---

### Comunità
| Campo JS                  | Campo Access              | Tipo     | Note                    |
|---------------------------|---------------------------|----------|-------------------------|
| `id`                      | `ID`                      | Numero   | Chiave primaria         |
| `diocesiId`               | `IDDiocesi`               | Numero   | FK → Diocesi.ID         |
| `parrocchiaId`            | `IDParrocchia`            | Numero   | FK → Parrocchie.ID      |
| `tappaId`                 | `IDTappa`                 | Numero   | FK → Tappe.IDTappa      |
| `comunita`                | `Comunità`                | Testo    | Nome comunità           |
| `numerocatechisti`        | `NumeroCatechisti`        | Numero   |                         |
| `NTC`                     | `NTC`                     | Numero   | N. fratelli totali      |
| `NRF`                     | `NRF`                     | Numero   | N. frequentanti         |
| `nata`                    | `Nata`                    | Data     |                         |
| `dataPassaggio`           | `DataPassaggio`           | Data     | Data ultimo passaggio   |
| `responsabile`            | `Responsabile`            | Testo    |                         |
| `telefono`                | `Telefono`                | Testo    |                         |
| `email`                   | `email`                   | Testo    | NB: minuscolo in Access |
| `collaboratoreZona`       | `CollaboratoreZona`       | Booleano |                         |
| `backup`                  | `Backup`                  | Booleano |                         |
| `ostiario`                | `Ostiario`                | Booleano |                         |
| `primaComunita`           | `PrimaComunità`           | Booleano |                         |
| `altrecomunita`           | `AltreComunità`           | Booleano |                         |
| `nomail`                  | `NoMail`                  | Booleano |                         |
| `carcere`                 | `Carcere`                 | Booleano |                         |
| `scrutatio`               | `Scrutatio`               | Booleano |                         |
| `pellegrinaggi`           | `Pellegrinaggi`           | Booleano |                         |
| `postCresima`             | `PostCresima`             | Booleano |                         |
| `seguitaitineranti`       | `SeguitaItineranti`       | Booleano |                         |
| `inizioCorsoItineranti`   | `InizioCorsoItineranti`   | Booleano |                         |
| `inizioCorsoResponsabili` | `InizioCorsoResponsabili` | Booleano |                         |
| `deveFareAnnuncio`        | `DeveFareAnnuncio`        | Booleano |                         |
| `contaPerComunita`        | `ContaPerComunità`        | Booleano |                         |

---

### Tappe
| Campo JS      | Campo Access | Tipo   | Note            |
|---------------|--------------|--------|-----------------|
| `id`          | `IDTappa`    | Numero | Chiave primaria |
| `descrizione` | `Tappa`      | Testo  |                 |

---

### Passaggi
| Campo JS       | Campo Access   | Tipo  | Note                    |
|----------------|----------------|-------|-------------------------|
| `id`           | `ID_Pass`      | Numero | Chiave primaria        |
| `tappaId`      | `IDTappa`      | Numero | FK → Tappe.IDTappa     |
| `diocesiId`    | `ID_Diocesi`   | Numero | FK → Diocesi.ID        |
| `parrocchiaId` | `ID_Parrocchia`| Numero | FK → Parrocchie.ID     |
| `comunita`     | `ID_Com`       | Numero | FK → Comunità.ID       |
| `dataConv`     | `DataConv`     | Testo  | Data convocazione      |
| `equipe`       | `Equipe`       | Testo  |                        |
| `telEquipe`    | `TelEquipe`    | Testo  |                        |
| `email`        | `E-Mail`       | Testo  |                        |
| `luogo`        | `Luogo`        | Testo  |                        |

---

### Catechesi
| Campo JS       | Campo Access    | Tipo  | Note                |
|----------------|-----------------|-------|---------------------|
| `id`           | `ID_Cat`        | Numero | Chiave primaria    |
| `diocesiId`    | `ID_Diocesi`    | Numero | FK → Diocesi.ID    |
| `parrocchiaId` | `ID_Parrocchia` | Numero | FK → Parrocchie.ID |
| `equipe`       | `Equipe`        | Testo  |                    |
| `telEquipe`    | `TelEquipe`     | Testo  |                    |
| `email`        | `E-Mail`        | Testo  |                    |
| `luogo`        | `Luogo`        | Testo  | Non salvato su DB  |
| `dataAnnuncio` | `DataAnnuncio`  | Data   |                    |
| `dataInizio`   | `DataInizio`    | Data   |                    |
| `giorni`       | `Giorni`        | Testo  |                    |

---

### Iscritto_GMG (GMG SEUL)

> Nota: il nome tabella ha una variante `Isritto_GMG` (typo storico). Il server prova entrambe.

| Campo                | Tipo     | Note                              |
|----------------------|----------|-----------------------------------|
| `ID_iscritto`        | Numero   | Chiave primaria                   |
| `ID_Diocesi`         | Numero   | FK → Diocesi.ID                   |
| `ID_Parrocchia`      | Numero   | FK → Parrocchie.ID                |
| `id_comunità`        | Numero   | FK → Comunità.ID                  |
| `flgAttesa`          | Booleano |                                   |
| `DataIscriz`         | Data     |                                   |
| `Tipo`               | Numero   |                                   |
| `Cognome`            | Testo    |                                   |
| `Nome`               | Testo    |                                   |
| `Data di nascita`    | Data     |                                   |
| `TipDoc`             | Testo    |                                   |
| `Documento`          | Testo    |                                   |
| `Telefono`           | Testo    |                                   |
| `E_Mail`             | Testo    |                                   |
| `Numero Bus`         | Numero   |                                   |
| `Note`               | Testo    |                                   |
| `Canc`               | Booleano |                                   |
| `Taglia`             | Testo    |                                   |
| `Età`                | Numero   |                                   |
| `Camera`             | Testo    |                                   |
| `Nstanza`            | Numero   |                                   |
| `flgBus`             | Booleano |                                   |
| `ScadDoc`            | Data     | Scadenza documento                |
| `Luogo`              | Testo    |                                   |
| `Prov`               | Testo    |                                   |
| `Stato`              | Testo    |                                   |
| `TesseraSan`         | Testo    |                                   |
| `Allergie`           | Testo    |                                   |
| `ID_VoloA`           | Numero   | ID volo andata                    |
| `ID_VoloR`           | Numero   | ID volo ritorno                   |

---

## Note SQL Access

- I nomi di campo con spazi, caratteri speciali o parole riservate vanno racchiusi in parentesi quadre: `[Data di nascita]`
- Le date in Access usano il formato `#YYYY-MM-DD#`
- I booleani sono `1` / `0`
- Non sono supportate le stored procedure o i prepared statements via ADODB
- L'escape delle stringhe si fa manualmente con `''` (apice singolo raddoppiato)
