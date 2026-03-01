import React, { useState } from "react";

export default function SelezioneMaschera() {
	const [filters, setFilters] = useState({
		attivo: false,
		tipo: "",
		nome: "",
		dataDa: "",
		dataA: "",
		diocesi: "",
		parrocchia: "",
		checks: []
	});

	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		if (name === "checks") {
			setFilters((prev) => {
				let arr;
				if (checked) {
					arr = [...prev.checks, value].filter((v, i, self) => self.indexOf(v) === i);
				} else {
					arr = prev.checks.filter((v) => v !== value);
				}
				return { ...prev, checks: arr };
			});
		} else {
			setFilters((prev) => ({
				...prev,
				[name]: type === "checkbox" ? checked : value
			}));
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		// Costruisci oggetto solo con filtri valorizzati
		const activeFilters = Object.fromEntries(
			Object.entries(filters).filter(([k, v]) => {
				if (Array.isArray(v)) return v.length > 0;
				if (typeof v === "boolean") return v;
				return v !== "";
			})
		);
		const res = await fetch("/api/comunita", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(activeFilters)
		});
		const data = await res.json();
		alert("Risultati: " + JSON.stringify(data));
	};

	return (
		<form onSubmit={handleSubmit}>
			<label>
				Diocesi:
				<input type="text" name="diocesi" value={filters.diocesi} onChange={handleChange} />
			</label>
			<br />
			<label>
				Parrocchia:
				<input type="text" name="parrocchia" value={filters.parrocchia} onChange={handleChange} />
			</label>
			<br />
			<label>
				Attivo:
				<input type="checkbox" name="attivo" checked={filters.attivo} onChange={handleChange} />
			</label>
			<br />
			<label>
				Tipo:
				<select name="tipo" value={filters.tipo} onChange={handleChange}>
					<option value="">-- Seleziona --</option>
					<option value="A">A</option>
					<option value="B">B</option>
				</select>
			</label>
			<br />
			<label>
				Nome:
				<input type="text" name="nome" value={filters.nome} onChange={handleChange} />
			</label>
			<br />
			<label>
				Data Da:
				<input type="date" name="dataDa" value={filters.dataDa} onChange={handleChange} />
			</label>
			<br />
			<label>
				Data A:
				<input type="date" name="dataA" value={filters.dataA} onChange={handleChange} />
			</label>
			<br />
			<label>
				Check:
				<input type="checkbox" name="checks" value="check1" checked={filters.checks.includes("check1")} onChange={handleChange} /> Check1
				<input type="checkbox" name="checks" value="check2" checked={filters.checks.includes("check2")} onChange={handleChange} /> Check2
				<input type="checkbox" name="checks" value="check3" checked={filters.checks.includes("check3")} onChange={handleChange} /> Check3
			</label>
			<br />
			<button type="submit">Cerca</button>
		</form>
	);
}
