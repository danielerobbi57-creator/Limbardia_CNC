export async function POST(request) {
	const filters = await request.json();
	// Simulazione dati
	const dati = [
		{ attivo: true, tipo: "A", nome: "Mario", data: "2026-02-20", diocesi: "Milano", parrocchia: "San Paolo", checks: ["check1"] },
		{ attivo: false, tipo: "B", nome: "Anna", data: "2026-02-21", diocesi: "Brescia", parrocchia: "San Pietro", checks: ["check2"] },
		{ attivo: true, tipo: "B", nome: "Luca", data: "2026-02-22", diocesi: "Milano", parrocchia: "San Paolo", checks: ["check1", "check3"] }
	];
	// Filtra solo con i filtri valorizzati
	const risultati = dati.filter((record) => {
		// Filtra rigorosamente: se il filtro è valorizzato, il record deve corrispondere
		// Regola combinata: Diocesi, Parrocchia, Check
		// Logica rigorosa: ogni filtro deve essere rispettato
		// Se nessun filtro Diocesi o Parrocchia è selezionato, mostra tutto
		if (filters.diocesi && record.diocesi !== filters.diocesi) return false;
		if (filters.parrocchia && record.parrocchia !== filters.parrocchia) return false;
		// Se nessun filtro Diocesi o Parrocchia è selezionato, mostra tutto SOLO se nessun check è selezionato
		if (!filters.diocesi && !filters.parrocchia && (!filters.checks || filters.checks.length === 0)) return true;
		// Se sono selezionati dei check, applica il filtro
		if (filters.checks && filters.checks.length > 0) {
			if (!record.checks) return false;
			if (!filters.checks.some((check) => record.checks.includes(check))) return false;
		}
		// Check: almeno uno dei check selezionati (logica OR)
		if (filters.checks && filters.checks.length > 0) {
			if (!record.checks) return false;
			if (!filters.checks.some((check) => record.checks.includes(check))) return false;
		}
		if (filters.dataDa && record.data < filters.dataDa) return false;
		if (filters.dataA && record.data > filters.dataA) return false;
		// Altri filtri
		return Object.entries(filters).every(([k, v]) => {
			if (["diocesi", "parrocchia", "checks", "dataDa", "dataA"].includes(k)) return true;
			if (typeof v === "boolean") return record[k] === v;
			return v === "" || record[k] === v;
		});
	});
	return new Response(JSON.stringify(risultati), { status: 200 });
}
