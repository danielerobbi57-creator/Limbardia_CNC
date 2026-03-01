import React, { useState, useEffect } from "react";

interface Diocesi {
  id: string;
  nome: string;
}
interface Parrocchia {
  id: string;
  nome: string;
}
interface IscrittoGMG {
  id?: string;
  [key: string]: any;
}

export default function Pellegrinaggi() {
  const [diocesi, setDiocesi] = useState<Diocesi[]>([]);
  const [parrocchie, setParrocchie] = useState<Parrocchia[]>([]);
  const [tipi, setTipi] = useState<string[]>(["Sacerdote", "Laico", "Religioso", "Altro"]); // esempio tipi
  const [selectedDiocesi, setSelectedDiocesi] = useState("");
  const [selectedParrocchia, setSelectedParrocchia] = useState("");
  const [selectedTipo, setSelectedTipo] = useState("");
  const [iscrittoGMG, setIscrittoGMG] = useState<IscrittoGMG[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<IscrittoGMG | null>(null);

  useEffect(() => {
    // Carica elenco diocesi da API o tabella
    fetch("/api/diocesi")
      .then(res => res.json())
      .then(data => setDiocesi(data));
  }, []);

  useEffect(() => {
    if (selectedDiocesi) {
      fetch(`/api/parrocchie?diocesi=${selectedDiocesi}`)
        .then(res => res.json())
        .then(data => setParrocchie(data));
    } else {
      setParrocchie([]);
      setSelectedParrocchia("");
    }
  }, [selectedDiocesi]);

  useEffect(() => {
    let url = "/api/iscritto_gmg";
    if (selectedDiocesi && selectedParrocchia) {
      url += `?diocesi=${selectedDiocesi}&parrocchia=${selectedParrocchia}`;
    } else if (selectedDiocesi) {
      url += `?diocesi=${selectedDiocesi}`;
    }
    fetch(url)
      .then(res => res.json())
      .then(data => setIscrittoGMG(data));
  }, [selectedDiocesi, selectedParrocchia]);

  const handleRowClick = (record) => {
    setModalData(record);
    setModalOpen(true);
  };

  const handleInsert = () => {
    setModalData({});
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setModalData(null);
  };

  const handleSave = async () => {
    // Inserimento nuovo record
    if (!modalData) return;
    await fetch('/api/iscritto_gmg', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(modalData)
    });
    setModalOpen(false);
    setModalData(null);
    // Ricarica dati
    let url = "/api/iscritto_gmg";
    if (selectedDiocesi && selectedParrocchia) {
      url += `?diocesi=${selectedDiocesi}&parrocchia=${selectedParrocchia}`;
    } else if (selectedDiocesi) {
      url += `?diocesi=${selectedDiocesi}`;
    }
    fetch(url)
      .then(res => res.json())
      .then(data => setIscrittoGMG(data));
  };

  const handleUpdate = async () => {
    // Modifica record esistente
    if (!modalData || !modalData.id) return;
    await fetch(`/api/iscritto_gmg/${modalData.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(modalData)
    });
    setModalOpen(false);
    setModalData(null);
    let url = "/api/iscritto_gmg";
    if (selectedDiocesi && selectedParrocchia) {
      url += `?diocesi=${selectedDiocesi}&parrocchia=${selectedParrocchia}`;
    } else if (selectedDiocesi) {
      url += `?diocesi=${selectedDiocesi}`;
    }
    fetch(url)
      .then(res => res.json())
      .then(data => setIscrittoGMG(data));
  };

  const handleDelete = async () => {
    // Elimina record
    if (!modalData || !modalData.id) return;
    await fetch(`/api/iscritto_gmg/${modalData.id}`, {
      method: 'DELETE'
    });
    setModalOpen(false);
    setModalData(null);
    let url = "/api/iscritto_gmg";
    if (selectedDiocesi && selectedParrocchia) {
      url += `?diocesi=${selectedDiocesi}&parrocchia=${selectedParrocchia}`;
    } else if (selectedDiocesi) {
      url += `?diocesi=${selectedDiocesi}`;
    }
    fetch(url)
      .then(res => res.json())
      .then(data => setIscrittoGMG(data));
  };

  // Mostra solo i campi richiesti per la tabella GMG
  const columns = [
    "id",
    "DIOCESI",
    "PARROCCHIA",
    "TIPO",
    "COGNOME",
    "NOME",
    "EMAIL",
    "TELEFONO"
  ];

  return (
    <div style={{ padding: "24px" }}>
      <h2>Pellegrinaggi</h2>
      <div style={{ marginBottom: "16px" }}>
        <label>Diocesi: </label>
        <select
          value={selectedDiocesi}
          onChange={e => setSelectedDiocesi(e.target.value)}
        >
          <option value="">Seleziona Diocesi</option>
          {diocesi.map(d => (
            <option key={d.id} value={d.id}>{d.nome}</option>
          ))}
        </select>
        <label style={{ marginLeft: "16px" }}>Parrocchia: </label>
        <select
          value={selectedParrocchia}
          onChange={e => setSelectedParrocchia(e.target.value)}
          disabled={!selectedDiocesi}
        >
          <option value="">Seleziona Parrocchia</option>
          {parrocchie.map(p => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
        <label style={{ marginLeft: "16px" }}>Tipo: </label>
        <select
          value={selectedTipo}
          onChange={e => setSelectedTipo(e.target.value)}
        >
          <option value="">Seleziona Tipo</option>
          {tipi.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button style={{ marginLeft: "16px" }} onClick={handleInsert}>Inserisci nuovo</button>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col} style={{ border: "1px solid #ccc", padding: "8px" }}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {iscrittoGMG.map((row, idx) => (
            <tr key={idx} onClick={() => handleRowClick(row)} style={{ cursor: "pointer" }}>
              {columns.map(col => (
                <td key={col} style={{ border: "1px solid #ccc", padding: "8px" }}>{row[col]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {modalOpen && modalData && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "24px", borderRadius: "8px", minWidth: "400px" }}>
            <h3>{modalData.id ? "Modifica Pellegrinaggio" : "Inserisci nuovo Pellegrinaggio"}</h3>
            {/* Mostra tutti i campi della riga selezionata */}
            {columns.map(col => (
              <div key={col} style={{ marginBottom: "8px" }}>
                <label>{col}: </label>
                {col === "TIPO" ? (
                  <select
                    value={modalData[col] || ""}
                    onChange={e => setModalData({ ...modalData, [col]: e.target.value })}
                  >
                    <option value="">Seleziona Tipo</option>
                    {tipi.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={modalData[col] || ""}
                    onChange={e => setModalData({ ...modalData, [col]: e.target.value })}
                    disabled={col === "id"}
                  />
                )}
              </div>
            ))}
            <div style={{ marginTop: "16px" }}>
              {modalData.id ? (
                <>
                  <button style={{ marginRight: "8px" }} onClick={handleUpdate}>Salva modifiche</button>
                  <button style={{ marginRight: "8px" }} onClick={handleDelete}>Elimina</button>
                </>
              ) : (
                <button style={{ marginRight: "8px" }} onClick={handleSave}>Salva</button>
              )}
              <button onClick={handleModalClose}>Chiudi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
