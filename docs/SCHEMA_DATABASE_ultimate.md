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
| `comunita`                | `NrComunità`              | Testo    | Nome comunità           |
| `tappaId`                 | `IDTappa`                 | Numero   | FK → Tappe.IDTappa      |
| `DataTappa`               | `DataTappa`               | Testo    |                         |
| `NrFratelli`              | `NrFratelli`              | Testo    |                         |
| `NrCatechisti`            | `NRCatechisti`            | Numero   |                         |
| `NomeResponsabile`        | `NomeResponsabile`        | Testo    |                         |
| `EMailResponsabile`       | `EMailResponsabile`       | Testo    |                         |
| `TelefonoResponsabile`    | `TelefonoResponsabile`    | Testo    |                         |
| `PedriodoNascita`         | `PedriodoNascita`         | Testo    |                         |
| `EquipeCatechisti`        | `EquipeCatechisti`        | Testo    |                         |
| `CapoEquipe`              | `CapoEquipe`              | Testo    |                         |
| `TelefonoCapoEquipe`      | `TelefonoCapoEquipe`      | Testo    |                         |
| `EMailCapoEquipe`         | `EMailCapoEquipe`         | Testo    |                         |
| `Fratello1`               | `Fratello1`               | Testo    |                         |
| `Fratello2`               | `Fratello2`               | Testo    |                         |
| `Fratello3`               | `Fratello3`               | Testo    |                         |
| `Fratello4`               | `Fratello4`               | Testo    |                         |
| `Fratello5`               | `Fratello5`               | Testo    |                         |
| `Fratello6`               | `Fratello6`               | Testo    |                         |
| `Fratello7`               | `Fratello7`               | Testo    |                         |
| `Fratello8`               | `Fratello8`               | Testo    |                         |
| `Fratello9`               | `Fratello9`               | Testo    |                         |
| `Fratello10`              | `Fratello10`              | Testo    |                         |
| `collaboratoreZona`       | `CollaboratoreZona`       | Booleano |                         |
| `ostiario`                | `Ostiario`                | Booleano |                         |
| `primaComunita`           | `PrimaComunità`           | Booleano |                         |
| `altrecomunita`           | `AltreComunità`           | Booleano |                         |
| `postCresima`             | `PostCresima`             | Booleano |                         |
| `EUnaComunità`            | `EUnaComunità`            | Booleano |                         |
| `CatechesiInCarcere`      | `CatechesiInCarcere`      | Booleano |                         |
| `deveFareAnnuncio`        | `DeveFareAnnuncio`        | Booleano |                         |
| `PellegrinaggiRagazzi`    | `PellegrinaggiRagazzi`    | Booleano |                         |
| `CorsoItineranti`         | `CorsoItineranti`         | Booleano |                         |
| `CorsoResponsabili`       | `CorsoResponsabili`       | Booleano |                         |
| `seguitaitineranti`       | `SeguitaItineranti`       | Booleano |                         |
| `scrutatio`               | `Scrutatio`               | Booleano |                         |
| `Cancellato`              | `Cancellato`              | Booleano |                         |
| `Uno`                     | `Uno`                     | Numero   |                         |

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
