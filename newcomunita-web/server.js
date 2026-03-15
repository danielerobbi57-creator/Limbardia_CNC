const path = require("path");
const crypto = require("crypto");
const fs = require("fs");
const express = require("express");
const ADODB = require("node-adodb");

const app = express();
const PORT = process.env.PORT || 3000;
const COOKIE_NAME = "session_id";

const USERS = {
	cnc: {
		password: "CnCLombardia",
		fullAccess: false,
		sections: ["passaggi", "catechesi"],
		readOnly: false,
	},
	cammino: {
		password: "neocatecumenale",
		fullAccess: false,
		sections: ["passaggi", "catechesi"],
		readOnly: true,
	},
	Daniele: {
		password: "Beowolf1@",
		fullAccess: true,
		sections: ["*"],
		readOnly: false,
	},
};

const sessions = new Map();

// Update these if your table/column names differ in Access.
const DB_PATH = path.join(__dirname, "..", "NewComunita_Ultimate.accdb");
const CSV_EXPORT_DIR = "E:/Scrivania Cammino Neocatecumenale/CNCLombardia_Ultimate/CSV";
const schema = {
	tables: {
		comunita: "Comunità",
		diocesi: "Diocesi",
		parrocchia: "Parrocchie",
		tappe: "Tappe",
		passaggi: "Passaggi",
		catechesi: "Catechesi",
	},
	diocesi: {
		id: "ID",
		descrizione: "Diocesi",
		vescovo: "Vescovo",
		telefono: "Telefono",
		email: "E-Mail",
	},
	parrocchia: {
		id: "ID",
		diocesiId: "IDDiocesi",
		descrizione: "Parrocchia",
		parroco: "Parroco",
		telefono: "Telefono",
		email: "E-Mail",
	},
	tappe: {
		id: "IDTappa",
		descrizione: "Tappa",
	},
	comunita: {
		id: "ID",
		diocesiId: "IDDiocesi",
		parrocchiaId: "IDParrocchia",
		comunita: "NrComunità",
		tappaId: "IDTappa",
		dataTappa: "DataTappa",
		nrFratelli: "NrFratelli",
		nrCatechisti: "NRCatechisti",
		nomeResponsabile: "NomeResponsabile",
		emailResponsabile: "EMailResponsabile",
		telefonoResponsabile: "TelefonoResponsabile",
		pedriodoNascita: "PedriodoNascita",
		equipeCatechisti: "EquipeCatechisti",
		capoEquipe: "CapoEquipe",
		telefonoCapoEquipe: "TelefonoCapoEquipe",
		emailCapoEquipe: "EMailCapoEquipe",
		fratello1: "Fratello1",
		fratello2: "Fratello2",
		fratello3: "Fratello3",
		fratello4: "Fratello4",
		fratello5: "Fratello5",
		fratello6: "Fratello6",
		fratello7: "Fratello7",
		fratello8: "Fratello8",
		fratello9: "Fratello9",
		fratello10: "Fratello10",
		collaboratoreZona: "CollaboratoreZona",
		ostiario: "Ostiario",
		primaComunita: "PrimaComunità",
		altrecomunita: "AltreComunità",
		postCresima: "PostCresima",
		eUnaComunita: "EUnaComunita",
		catechesiInCarcere: "CatechesiInCarcere",
		deveFareAnnuncio: "DeveFareAnnuncio",
		pellegrinaggiRagazzi: "PellegrinaggiRagazzi",
		corsoItineranti: "CorsoItineranti",
		corsoResponsabili: "CorsoResponsbili",
		seguitaitineranti: "SeguitaItineranti",
		scrutatio: "Scrutatio",
		cancellato: "Cancellato",
		uno: "Uno"
	},
	passaggi: {
		id: "ID_Pass",
		tappaId: "IDTappa",
		diocesiId: "ID_Diocesi",
		parrocchiaId: "ID_Parrocchia",
		comunita: "ID_Com",
		dataConv: "DataConv",
		equipe: "Equipe",
		telEquipe: "TelEquipe",
		email: "E-Mail",
		luogo: "Luogo",
	},
	catechesi: {
		id: "ID_Cat",
		diocesiId: "ID_Diocesi",
		parrocchiaId: "ID_Parrocchia",
		equipe: "Equipe",
		telEquipe: "TelEquipe",
		email: "E-Mail",
		luogo: "Luogo",
		dataAnnuncio: "DataAnnuncio",
		dataInizio: "DataInizio",
		giorni: "Giorni",
	},
};

const rawConnection = ADODB.open(
	`Provider=Microsoft.ACE.OLEDB.12.0;Data Source=${DB_PATH};Persist Security Info=False;`,
	true
);

let dbQueue = Promise.resolve();

const enqueueDb = (operation) => {
	const next = dbQueue.then(() => operation(), () => operation());
	dbQueue = next.catch(() => {});
	return next;
};

const connection = {
	query(sql) {
		return enqueueDb(() => rawConnection.query(sql));
	},
	execute(sql) {
		return enqueueDb(() => rawConnection.execute(sql));
	},
};

const q = (name) => `[${String(name).replace(/]/g, "]]" )}]`;

const formatAccessDate = (value) => {
	if (!value) {
		return "NULL";
	}
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return "NULL";
	}
	const yyyy = date.getFullYear();
	const mm = String(date.getMonth() + 1).padStart(2, "0");
	const dd = String(date.getDate()).padStart(2, "0");
	return `#${yyyy}-${mm}-${dd}#`;
};

const toNumber = (value) => {
	if (value === "" || value === null || value === undefined) {
		return "NULL";
	}
	const num = Number(value);
	return Number.isFinite(num) ? String(num) : "NULL";
};

const toBoolean = (value) => (value ? "1" : "0");

const toText = (value) => {
	if (value === "" || value === null || value === undefined) {
		return "NULL";
	}
	const escaped = String(value).replace(/'/g, "''");
	return `'${escaped}'`;
};

const formatDbError = (error) => {
	if (!error) {
		return "Errore sconosciuto";
	}
	if (typeof error.process === "string") {
		try {
			const parsed = JSON.parse(error.process);
			if (parsed && parsed.message) {
				return parsed.message;
			}
		} catch (parseError) {
			return error.process;
		}
		return error.process;
	}
	if (error.process && error.process.message) {
		return error.process.message;
	}
	return error.message || "Errore sconosciuto";
};

const parseCookies = (cookieHeader) => {
	if (!cookieHeader) {
		return {};
	}
	return cookieHeader.split(";").reduce((acc, part) => {
		const [rawKey, ...rest] = part.trim().split("=");
		if (!rawKey) {
			return acc;
		}
		acc[rawKey] = decodeURIComponent(rest.join("="));
		return acc;
	}, {});
};

const getSession = (req) => {
	const cookies = parseCookies(req.headers.cookie);
	const sessionId = cookies[COOKIE_NAME];
	if (!sessionId) {
		return null;
	}
	return sessions.get(sessionId) || null;
};

const setSessionCookie = (res, sessionId) => {
	const maxAge = 8 * 60 * 60;
	res.setHeader(
		"Set-Cookie",
		`${COOKIE_NAME}=${sessionId}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`
	);
};

const clearSessionCookie = (res) => {
	res.setHeader(
		"Set-Cookie",
		`${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
	);
};

const requireAuth = (req, res, next) => {
	const session = getSession(req);
	if (!session) {
		res.status(401).json({ error: "Non autenticato" });
		return;
	}
	req.user = session;
	next();
};

const requireFullAccess = (req, res, next) => {
	if (req.user && req.user.fullAccess) {
		next();
		return;
	}
	res.status(403).json({ error: "Accesso negato" });
};

const requireSectionAccess = (section) => (req, res, next) => {
	if (req.user && req.user.fullAccess) {
		next();
		return;
	}
	if (!req.user || !Array.isArray(req.user.sections)) {
		res.status(403).json({ error: "Accesso negato" });
		return;
	}
	if (!req.user.sections.includes(section)) {
		res.status(403).json({ error: "Accesso negato" });
		return;
	}
	next();
};

const requireWriteAccess = (section) => (req, res, next) => {
	if (req.user && req.user.fullAccess) {
		next();
		return;
	}
	if (!req.user || !Array.isArray(req.user.sections)) {
		res.status(403).json({ error: "Accesso negato" });
		return;
	}
	if (!req.user.sections.includes(section) || req.user.readOnly) {
		res.status(403).json({ error: "Accesso negato" });
		return;
	}
	next();
};

const getGestioneScope = (req) => {
	if (!req || !req.user || req.user.userId !== "Gestione" || !req.user.scope) {
		return null;
	}
	return req.user.scope;
};

const applyScopeFilters = (req, filters, diocesiSqlExpr, parrocchiaSqlExpr) => {
	const scope = getGestioneScope(req);
	if (!scope) {
		return;
	}
	filters.push(`${diocesiSqlExpr} = ${toNumber(scope.diocesiId)}`);
	// Se l'utente è Gestione, non filtrare per parrocchia
	if (scope.parrocchiaId) {
		filters.push(`${parrocchiaSqlExpr} = ${toNumber(scope.parrocchiaId)}`);
	}
};

const normalizeScopeName = (value) =>
	String(value || "")
		.toLowerCase()
		.replace(/[’`´]/g, "'")
		.replace(/\s+/g, " ")
		.trim();

const resolveScopeByNames = async (diocesiDescrizione, parrocchiaDescrizione) => {
	const { tables, diocesi, parrocchia } = schema;
	const sql = `SELECT
			d.${q(diocesi.id)} AS diocesiId,
			d.${q(diocesi.descrizione)} AS diocesiDescrizione,
			p.${q(parrocchia.id)} AS parrocchiaId,
			p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione
		FROM ${q(tables.diocesi)} d
		INNER JOIN ${q(tables.parrocchia)} p ON p.${q(parrocchia.diocesiId)} = d.${q(diocesi.id)}
		WHERE d.${q(diocesi.descrizione)} = ${toText(diocesiDescrizione)}`;
	const rows = await connection.query(sql);
	const targetParrocchia = normalizeScopeName(parrocchiaDescrizione);
	const row = rows.find(
		(item) => normalizeScopeName(item.parrocchiaDescrizione) === targetParrocchia
	);
	if (!row) {
		return null;
	}
	return {
		diocesiId: Number(row.diocesiId),
		parrocchiaId: Number(row.parrocchiaId),
		diocesiDescrizione,
		parrocchiaDescrizione,
	};
};

// ─── Builder SQL comunità (evita duplicazione tra GET all e GET by ID) ────────
const buildComunitaSql = (whereClause, orderByClause = null) => {
	const { tables, comunita, diocesi, parrocchia, tappe } = schema;
	return `SELECT
		c.${q(comunita.id)} AS id,
		c.${q(comunita.diocesiId)} AS diocesiId,
		d.${q(diocesi.descrizione)} AS diocesiDescrizione,
		c.${q(comunita.parrocchiaId)} AS parrocchiaId,
		p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
		c.${q(comunita.tappaId)} AS tappaId,
		t.${q(tappe.descrizione)} AS tappaDescrizione,
		c.${q(comunita.comunita)} AS comunita,
		c.${q(comunita.dataTappa)} AS dataTappa,
		c.${q(comunita.nrFratelli)} AS nrFratelli,
		c.${q(comunita.nrCatechisti)} AS nrCatechisti,
		c.${q(comunita.nomeResponsabile)} AS nomeResponsabile,
		c.${q(comunita.emailResponsabile)} AS emailResponsabile,
		c.${q(comunita.telefonoResponsabile)} AS telefonoResponsabile,
		c.${q(comunita.pedriodoNascita)} AS pedriodoNascita,
		c.${q(comunita.equipeCatechisti)} AS equipeCatechisti,
		c.${q(comunita.capoEquipe)} AS capoEquipe,
		c.${q(comunita.telefonoCapoEquipe)} AS telefonoCapoEquipe,
		c.${q(comunita.emailCapoEquipe)} AS emailCapoEquipe,
		c.${q(comunita.fratello1)} AS fratello1,
		c.${q(comunita.fratello2)} AS fratello2,
		c.${q(comunita.fratello3)} AS fratello3,
		c.${q(comunita.fratello4)} AS fratello4,
		c.${q(comunita.fratello5)} AS fratello5,
		c.${q(comunita.fratello6)} AS fratello6,
		c.${q(comunita.fratello7)} AS fratello7,
		c.${q(comunita.fratello8)} AS fratello8,
		c.${q(comunita.fratello9)} AS fratello9,
		c.${q(comunita.fratello10)} AS fratello10,
		c.${q(comunita.collaboratoreZona)} AS collaboratoreZona,
		c.${q(comunita.ostiario)} AS ostiario,
		c.${q(comunita.primaComunita)} AS primaComunita,
		c.${q(comunita.altrecomunita)} AS altrecomunita,
		c.${q(comunita.postCresima)} AS postCresima,
		c.${q(comunita.eUnaComunita)} AS eUnaComunita,
		c.${q(comunita.catechesiInCarcere)} AS catechesiInCarcere,
		c.${q(comunita.deveFareAnnuncio)} AS deveFareAnnuncio,
		c.${q(comunita.pellegrinaggiRagazzi)} AS pellegrinaggiRagazzi,
		c.${q(comunita.corsoItineranti)} AS corsoItineranti,
		c.${q(comunita.corsoResponsabili)} AS corsoResponsabili,
		c.${q(comunita.seguitaitineranti)} AS seguitaitineranti,
		c.${q(comunita.scrutatio)} AS scrutatio,
		c.${q(comunita.cancellato)} AS cancellato,
		c.${q(comunita.uno)} AS uno
	FROM ((
		${q(tables.comunita)} c
		LEFT JOIN ${q(tables.diocesi)} d ON c.${q(comunita.diocesiId)} = d.${q(diocesi.id)}
		)
		LEFT JOIN ${q(tables.parrocchia)} p ON c.${q(comunita.parrocchiaId)} = p.${q(parrocchia.id)}
		)
		LEFT JOIN ${q(tables.tappe)} t ON c.${q(comunita.tappaId)} = t.${q(tappe.id)}
	${whereClause}${orderByClause ? `\n\tORDER BY ${orderByClause}` : ""}`;
};

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/login", async (req, res) => {
	const body = req.body || {};
	const userId = String(body.userId || "").trim();
	const password = String(body.password || "");
	const diocesi = String(body.diocesi || "").trim();

	let session = null;

	if (userId === "Gestione") {
		// Password per diocesi
		const diocesiPasswords = {
			Bergamo: "Uno",
			Brescia: "Due",
			Cremona: "Tre",
			Fidenza: "Quattro",
			Mantova: "Cinque",
			Milano: "Sei",
			Pavia: "Sette",
			Piacenza: "Otto",
			Verona: "Nove",
		};
		const expectedPassword = diocesiPasswords[diocesi];
		if (!expectedPassword) {
			res.status(400).json({ error: "Seleziona una diocesi valida." });
			return;
		}
		if (!password || password !== expectedPassword) {
			res.status(401).json({ error: "Password errata" });
			return;
		}

		try {
			// Recupera solo la diocesi selezionata come scope
			const { tables, diocesi: diocesiSchema } = schema;
			const sql = `SELECT d.${q(diocesiSchema.id)} AS diocesiId, d.${q(diocesiSchema.descrizione)} AS diocesiDescrizione FROM ${q(tables.diocesi)} d WHERE d.${q(diocesiSchema.descrizione)} = ${toText(diocesi)}`;
			const rows = await connection.query(sql);
			if (!rows.length) {
				res.status(400).json({ error: "Diocesi non trovata nel database." });
				return;
			}
			const scope = {
				diocesiId: Number(rows[0].diocesiId),
				diocesiDescrizione: diocesi,
			};
			session = {
				userId,
				fullAccess: true,
				sections: ["comunita", "catechesi", "passaggi"],
				readOnly: false,
				scope,
			};
		} catch (error) {
			res.status(500).json({ error: formatDbError(error) });
			return;
		}
	} else {
		const record = USERS[userId];
		if (!record || record.password !== password) {
			res.status(401).json({ error: "Credenziali non valide" });
			return;
		}
		session = {
			userId,
			fullAccess: Boolean(record.fullAccess),
			sections: record.sections || [],
			readOnly: Boolean(record.readOnly),
			scope: null,
		};
	}

	const sessionId = crypto.randomBytes(24).toString("hex");
	sessions.set(sessionId, session);
	setSessionCookie(res, sessionId);
	res.json({
		userId: session.userId,
		fullAccess: session.fullAccess,
		sections: session.sections,
		readOnly: session.readOnly,
		scope: session.scope,
	});
});

app.post("/api/logout", (req, res) => {
	const cookies = parseCookies(req.headers.cookie);
	const sessionId = cookies[COOKIE_NAME];
	if (sessionId) {
		sessions.delete(sessionId);
	}
	clearSessionCookie(res);
	res.json({ ok: true });
});

app.get("/api/session", (req, res) => {
	const session = getSession(req);
	if (!session) {
		res.json({ authenticated: false });
		return;
	}
	res.json({
		authenticated: true,
		userId: session.userId,
		fullAccess: session.fullAccess,
		sections: session.sections,
		readOnly: session.readOnly,
		scope: session.scope,
	});
});

app.use("/api", requireAuth);

app.get("/api/diocesi", async (req, res) => {
	const { tables, diocesi } = schema;
	const filters = [];
	const scope = getGestioneScope(req);
	if (scope) {
		filters.push(`${q(diocesi.id)} = ${toNumber(scope.diocesiId)}`);
	}
	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const sql = `SELECT
			${q(diocesi.id)} AS id,
			${q(diocesi.descrizione)} AS descrizione_val,
			${q(diocesi.vescovo)} AS vescovo_val,
			${q(diocesi.telefono)} AS telefono_val,
			${q(diocesi.email)} AS email_val
		FROM ${q(tables.diocesi)}
		${where}
		ORDER BY ${q(diocesi.descrizione)}`;
	try {
		const rows = await connection.query(sql);
		const normalized = rows.map((row) => ({
			id: row.id,
			descrizione: row.descrizione_val ?? row.Descrizione,
			vescovo: row.vescovo_val ?? row.Vescovo,
			telefono: row.telefono_val ?? row.Telefono,
			email: row.email_val ?? row.Email,
		}));
		res.json(normalized);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/parrocchie", async (req, res) => {
	const { tables, parrocchia, diocesi } = schema;
	const { diocesiId } = req.query;
	const filters = [];
	if (diocesiId) {
		filters.push(`p.${q(parrocchia.diocesiId)} = ${toNumber(diocesiId)}`);
	}
	applyScopeFilters(req, filters, `p.${q(parrocchia.diocesiId)}`, `p.${q(parrocchia.id)}`);
	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const sql = `SELECT
			p.${q(parrocchia.id)} AS id,
			p.${q(parrocchia.descrizione)} AS descrizione_val,
			p.${q(parrocchia.parroco)} AS parroco_val,
			p.${q(parrocchia.telefono)} AS telefono_val,
			p.${q(parrocchia.email)} AS email_val,
			p.${q(parrocchia.diocesiId)} AS diocesiId,
			d.${q(diocesi.descrizione)} AS diocesiDescrizione
		FROM ${q(tables.parrocchia)} p
		LEFT JOIN ${q(tables.diocesi)} d ON p.${q(parrocchia.diocesiId)} = d.${q(diocesi.id)}
		${where}
		ORDER BY p.${q(parrocchia.descrizione)}`;
	try {
		const rows = await connection.query(sql);
		const normalized = rows.map((row) => ({
			id: row.id,
			descrizione: row.descrizione_val ?? row.Descrizione,
			parroco: row.parroco_val ?? row.Parroco,
			telefono: row.telefono_val ?? row.Telefono,
			email: row.email_val ?? row.Email,
			diocesiId: row.diocesiId,
			diocesiDescrizione: row.diocesiDescrizione,
		}));
		res.json(normalized);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/tappe", async (_req, res) => {
	const { tables, tappe } = schema;
	const sql = `SELECT ${q(tappe.id)} AS id, ${q(tappe.descrizione)} AS descrizione_val FROM ${q(
		tables.tappe
	)} ORDER BY ${q(tappe.id)}`;
	try {
		const rows = await connection.query(sql);
		const normalized = rows.map((row) => ({
			id: row.id,
			descrizione: row.descrizione_val ?? row.Descrizione,
		}));
		res.json(normalized);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});


app.get("/api/comunita", requireFullAccess, async (req, res) => {
	const { comunita, diocesi, parrocchia } = schema;
	const { diocesiId, parrocchiaId, eUnaComunita } = req.query;
	const filters = [];

	if (diocesiId) {
		filters.push(`c.${q(comunita.diocesiId)} = ${toNumber(diocesiId)}`);
	}
	if (parrocchiaId) {
		filters.push(`c.${q(comunita.parrocchiaId)} = ${toNumber(parrocchiaId)}`);
	}
	if (typeof eUnaComunita !== "undefined") {
		// Access JET SQL usa True/False come letterali booleani
		filters.push(`c.${q(comunita.eUnaComunita)} = ${eUnaComunita === "true" ? "True" : "False"}`);
	}
	applyScopeFilters(req, filters, `c.${q(comunita.diocesiId)}`, `c.${q(comunita.parrocchiaId)}`);

	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const orderBy = `d.${q(diocesi.descrizione)}, p.${q(parrocchia.descrizione)}, c.${q(comunita.comunita)}`;
	const sql = buildComunitaSql(where, orderBy);

	try {
		const rows = await connection.query(sql);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});


app.post("/api/selezione/export-csv", requireFullAccess, async (req, res) => {
	const body = req.body || {};
	const rows = Array.isArray(body.rows) ? body.rows : [];
	const normalizedRows = rows.map((row) => ({
		diocesi: String(row?.diocesi || ""),
		parrocchia: String(row?.parrocchia || ""),
		comunita: String(row?.comunita || ""),
		responsabile: String(row?.responsabile || ""),
		email: String(row?.email || ""),
		telefono: String(row?.telefono || ""),
	}));

	if (!normalizedRows.length) {
		res.status(400).json({ error: "Nessun record da esportare." });
		return;
	}

	const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
	const header = ["diocesi", "parrocchia", "comunità", "responsabile", "email", "telefono"];
	const lines = [header.join(";")];

	normalizedRows.forEach((row) => {
		lines.push(
			[
				escapeCsv(row.diocesi),
				escapeCsv(row.parrocchia),
				escapeCsv(row.comunita),
				escapeCsv(row.responsabile),
				escapeCsv(row.email),
				escapeCsv(row.telefono),
			].join(";")
		);
	});

	const timestamp = new Date().toISOString().replace(/[.:]/g, "-");
	const csvExportPath = path.join(CSV_EXPORT_DIR, `selezione_output_${timestamp}.csv`);

	try {
		fs.writeFileSync(csvExportPath, `\uFEFF${lines.join("\r\n")}`, "utf8");
		res.json({ ok: true, filePath: csvExportPath, rows: normalizedRows.length });
	} catch (error) {
		res.status(500).json({ error: error.message || "Errore durante export CSV." });
	}
});

app.post("/api/comunita", requireFullAccess, async (req, res) => {
	const { tables, comunita } = schema;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		body.parrocchiaId = scope.parrocchiaId;
	}

	const values = [
		[comunita.diocesiId, toNumber(body.diocesiId)],
		[comunita.parrocchiaId, toNumber(body.parrocchiaId)],
		[comunita.tappaId, toNumber(body.tappaId)],
		[comunita.comunita, toText(body.comunita)],
		[comunita.dataTappa, toText(body.dataTappa)],
		[comunita.nrFratelli, toText(body.nrFratelli)],
		[comunita.nrCatechisti, toNumber(body.nrCatechisti)],
		[comunita.nomeResponsabile, toText(body.nomeResponsabile)],
		[comunita.emailResponsabile, toText(body.emailResponsabile)],
		[comunita.telefonoResponsabile, toText(body.telefonoResponsabile)],
		[comunita.pedriodoNascita, toText(body.pedriodoNascita)],
		[comunita.equipeCatechisti, toText(body.equipeCatechisti)],
		[comunita.capoEquipe, toText(body.capoEquipe)],
		[comunita.telefonoCapoEquipe, toText(body.telefonoCapoEquipe)],
		[comunita.emailCapoEquipe, toText(body.emailCapoEquipe)],
		[comunita.fratello1, toText(body.fratello1)],
		[comunita.fratello2, toText(body.fratello2)],
		[comunita.fratello3, toText(body.fratello3)],
		[comunita.fratello4, toText(body.fratello4)],
		[comunita.fratello5, toText(body.fratello5)],
		[comunita.fratello6, toText(body.fratello6)],
		[comunita.fratello7, toText(body.fratello7)],
		[comunita.fratello8, toText(body.fratello8)],
		[comunita.fratello9, toText(body.fratello9)],
		[comunita.fratello10, toText(body.fratello10)],
		[comunita.collaboratoreZona, toBoolean(body.collaboratoreZona)],
		[comunita.ostiario, toBoolean(body.ostiario)],
		[comunita.primaComunita, toBoolean(body.primaComunita)],
		[comunita.altrecomunita, toBoolean(body.altrecomunita)],
		[comunita.postCresima, toBoolean(body.postCresima)],
		[comunita.eUnaComunita, toBoolean(body.eUnaComunita)],
		[comunita.catechesiInCarcere, toBoolean(body.catechesiInCarcere)],
		[comunita.deveFareAnnuncio, toBoolean(body.deveFareAnnuncio)],
		[comunita.pellegrinaggiRagazzi, toBoolean(body.pellegrinaggiRagazzi)],
		[comunita.corsoItineranti, toBoolean(body.corsoItineranti)],
		[comunita.corsoResponsabili, toBoolean(body.corsoResponsabili)],
		[comunita.seguitaitineranti, toBoolean(body.seguitaitineranti)],
		[comunita.scrutatio, toBoolean(body.scrutatio)],
		[comunita.cancellato, toBoolean(body.cancellato)],
	];

	const columnsList = values.map(([col]) => q(col)).join(", ");
	const valuesList = values.map(([, val]) => val).join(", ");
	const sql = `INSERT INTO ${q(tables.comunita)} (${columnsList}) VALUES (${valuesList})`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.post("/api/passaggi", requireWriteAccess("passaggi"), async (req, res) => {
	const { tables, passaggi } = schema;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		body.parrocchiaId = scope.parrocchiaId;
	}
	const values = [];

	if (passaggi.comunita) {
		values.push([passaggi.comunita, toNumber(body.comunita)]);
	}

	values.push(
		[passaggi.tappaId, toNumber(body.tappaId)],
		[passaggi.diocesiId, toNumber(body.diocesiId)],
		[passaggi.parrocchiaId, toNumber(body.parrocchiaId)],
		[passaggi.dataConv, toText(body.dataConv)],
		[passaggi.equipe, toText(body.equipe)],
		[passaggi.telEquipe, toText(body.telEquipe)],
		[passaggi.email, toText(body.email)],
		[passaggi.luogo, toText(body.luogo)]
	);

	const columnsList = values.map(([col]) => q(col)).join(", ");
	const valuesList = values.map(([, val]) => val).join(", ");
	const sql = `INSERT INTO ${q(tables.passaggi)} (${columnsList}) VALUES (${valuesList})`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/passaggi", requireSectionAccess("passaggi"), async (req, res) => {
	const { tables, passaggi, tappe, diocesi, parrocchia, comunita: com } = schema;
	const sqlPassaggi = `SELECT
			p.${q(passaggi.id)} AS id,
			p.${q(passaggi.tappaId)} AS tappaId,
			t.${q(tappe.descrizione)} AS tappaDescrizione,
			p.${q(passaggi.diocesiId)} AS diocesiId,
			d.${q(diocesi.descrizione)} AS diocesiDescrizione,
			p.${q(passaggi.parrocchiaId)} AS parrocchiaId,
			pr.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
			p.${q(passaggi.comunita)} AS comunita,
			c.${q(com.comunita)} AS comunitaDescrizione,
			p.${q(passaggi.dataConv)} AS dataConv,
			p.${q(passaggi.equipe)} AS equipe,
			p.${q(passaggi.telEquipe)} AS telEquipe,
			p.${q(passaggi.email)} AS email,
			p.${q(passaggi.luogo)} AS luogo
		FROM (((
			${q(tables.passaggi)} p
			LEFT JOIN ${q(tables.tappe)} t ON p.${q(passaggi.tappaId)} = t.${q(tappe.id)}
			) LEFT JOIN ${q(tables.diocesi)} d ON p.${q(passaggi.diocesiId)} = d.${q(diocesi.id)}
			) LEFT JOIN ${q(tables.parrocchia)} pr ON p.${q(passaggi.parrocchiaId)} = pr.${q(parrocchia.id)}
			) LEFT JOIN ${q(tables.comunita)} c ON p.${q(passaggi.comunita)} = c.${q(com.id)}
		ORDER BY t.${q(tappe.descrizione)}, p.${q(passaggi.id)}`;

	try {
		const rows = await connection.query(sqlPassaggi);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.post("/api/catechesi", requireWriteAccess("catechesi"), async (req, res) => {
	const { tables, catechesi } = schema;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		body.parrocchiaId = scope.parrocchiaId;
	}

	const values = [
		[catechesi.diocesiId, toNumber(body.diocesiId)],
		[catechesi.parrocchiaId, toNumber(body.parrocchiaId)],
		[catechesi.equipe, toText(body.equipe)],
		[catechesi.telEquipe, toText(body.telEquipe)],
		[catechesi.email, toText(body.email)],
		[catechesi.dataAnnuncio, formatAccessDate(body.dataAnnuncio)],
		[catechesi.dataInizio, formatAccessDate(body.dataInizio)],
		[catechesi.giorni, toText(body.giorni)],
	];

	const columnsList = values.map(([col]) => q(col)).join(", ");
	const valuesList = values.map(([, val]) => val).join(", ");
	const sql = `INSERT INTO ${q(tables.catechesi)} (${columnsList}) VALUES (${valuesList})`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/catechesi", requireSectionAccess("catechesi"), async (req, res) => {
	const { tables, catechesi, diocesi, parrocchia } = schema;
	const sql = `SELECT
			c.${q(catechesi.id)} AS id,
			c.${q(catechesi.diocesiId)} AS diocesiId,
			d.${q(diocesi.descrizione)} AS diocesiDescrizione,
			c.${q(catechesi.parrocchiaId)} AS parrocchiaId,
			p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
			c.${q(catechesi.equipe)} AS equipe,
			c.${q(catechesi.telEquipe)} AS telEquipe,
			c.${q(catechesi.email)} AS email,
			'' AS luogo,
			c.${q(catechesi.dataAnnuncio)} AS dataAnnuncio,
			c.${q(catechesi.dataInizio)} AS dataInizio,
			c.${q(catechesi.giorni)} AS giorni
		FROM (
			${q(tables.catechesi)} c
			LEFT JOIN ${q(tables.diocesi)} d ON c.${q(catechesi.diocesiId)} = d.${q(diocesi.id)}
			)
			LEFT JOIN ${q(tables.parrocchia)} p ON c.${q(catechesi.parrocchiaId)} = p.${q(
			parrocchia.id
		)}
		ORDER BY d.${q(diocesi.descrizione)}, p.${q(parrocchia.descrizione)}, c.${q(
			catechesi.id
		)}`;

	try {
		const rows = await connection.query(sql);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/diocesi/:id", requireFullAccess, async (req, res) => {
	const { tables, diocesi } = schema;
	const id = req.params.id;
	const body = req.body || {};

	const updates = [
		[diocesi.descrizione, toText(body.descrizione)],
		[diocesi.vescovo, toText(body.vescovo)],
		[diocesi.telefono, toText(body.telefono)],
		[diocesi.email, toText(body.email)],
	];
	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const sql = `UPDATE ${q(tables.diocesi)} SET ${setClause} WHERE ${q(
		diocesi.id
	)} = ${toNumber(id)}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/parrocchie/:id", requireFullAccess, async (req, res) => {
	const { tables, parrocchia } = schema;
	const id = req.params.id;
	const body = req.body || {};

	const updates = [
		[parrocchia.descrizione, toText(body.descrizione)],
		[parrocchia.diocesiId, toNumber(body.diocesiId)],
		[parrocchia.parroco, toText(body.parroco)],
		[parrocchia.telefono, toText(body.telefono)],
		[parrocchia.email, toText(body.email)],
	];
	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const sql = `UPDATE ${q(tables.parrocchia)} SET ${setClause} WHERE ${q(
		parrocchia.id
	)} = ${toNumber(id)}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/tappe/:id", requireFullAccess, async (req, res) => {
	const { tables, tappe } = schema;
	const id = req.params.id;
	const body = req.body || {};

	const updates = [[tappe.descrizione, toText(body.descrizione)]];
	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const sql = `UPDATE ${q(tables.tappe)} SET ${setClause} WHERE ${q(
		tappe.id
	)} = ${toNumber(id)}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/comunita/:id", requireFullAccess, async (req, res) => {
	const { tables, comunita } = schema;
	const id = req.params.id;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		// Se lo scope ha una parrocchia fissa, la imponiamo; altrimenti lasciamo quella del frontend
		if (scope.parrocchiaId) {
			body.parrocchiaId = scope.parrocchiaId;
		}
	}

	const updates = [
		[comunita.comunita, toText(body.comunita)],
		[comunita.tappaId, toNumber(body.tappaId)],
		[comunita.dataTappa, toText(body.dataTappa)],
		[comunita.nrFratelli, toText(body.nrFratelli)],
		[comunita.nrCatechisti, toNumber(body.nrCatechisti)],
		[comunita.nomeResponsabile, toText(body.nomeResponsabile)],
		[comunita.emailResponsabile, toText(body.emailResponsabile)],
		[comunita.telefonoResponsabile, toText(body.telefonoResponsabile)],
		[comunita.pedriodoNascita, toText(body.pedriodoNascita)],
		[comunita.equipeCatechisti, toText(body.equipeCatechisti)],
		[comunita.capoEquipe, toText(body.capoEquipe)],
		[comunita.telefonoCapoEquipe, toText(body.telefonoCapoEquipe)],
		[comunita.emailCapoEquipe, toText(body.emailCapoEquipe)],
		[comunita.fratello1, toText(body.fratello1)],
		[comunita.fratello2, toText(body.fratello2)],
		[comunita.fratello3, toText(body.fratello3)],
		[comunita.fratello4, toText(body.fratello4)],
		[comunita.fratello5, toText(body.fratello5)],
		[comunita.fratello6, toText(body.fratello6)],
		[comunita.fratello7, toText(body.fratello7)],
		[comunita.fratello8, toText(body.fratello8)],
		[comunita.fratello9, toText(body.fratello9)],
		[comunita.fratello10, toText(body.fratello10)],
		[comunita.collaboratoreZona, toBoolean(body.collaboratoreZona)],
		[comunita.ostiario, toBoolean(body.ostiario)],
		[comunita.primaComunita, toBoolean(body.primaComunita)],
		[comunita.altrecomunita, toBoolean(body.altrecomunita)],
		[comunita.postCresima, toBoolean(body.postCresima)],
		[comunita.eUnaComunita, toBoolean(body.eUnaComunita)],
		[comunita.catechesiInCarcere, toBoolean(body.catechesiInCarcere)],
		[comunita.deveFareAnnuncio, toBoolean(body.deveFareAnnuncio)],
		[comunita.pellegrinaggiRagazzi, toBoolean(body.pellegrinaggiRagazzi)],
		[comunita.corsoItineranti, toBoolean(body.corsoItineranti)],
		[comunita.corsoResponsabili, toBoolean(body.corsoResponsabili)],
		[comunita.seguitaitineranti, toBoolean(body.seguitaitineranti)],
		[comunita.scrutatio, toBoolean(body.scrutatio)],
		[comunita.cancellato, toBoolean(body.cancellato)],
	];

	// Aggiorna diocesi/parrocchia se forniti nel payload (modalità Altri Fratelli)
	if (body.diocesiId) {
		updates.push([comunita.diocesiId, toNumber(body.diocesiId)]);
	}
	if (body.parrocchiaId) {
		updates.push([comunita.parrocchiaId, toNumber(body.parrocchiaId)]);
	}

	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const filters = [`${q(comunita.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(comunita.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		if (scope.parrocchiaId) {
			filters.push(`${q(comunita.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
		}
	}
	const sql = `UPDATE ${q(tables.comunita)} SET ${setClause} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/passaggi/:id", requireWriteAccess("passaggi"), async (req, res) => {
	const { tables, passaggi } = schema;
	const id = req.params.id;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		body.parrocchiaId = scope.parrocchiaId;
	}
	const updates = [];

	if (passaggi.comunita) {
		updates.push([passaggi.comunita, toNumber(body.comunita)]);
	}

	updates.push(
		[passaggi.tappaId, toNumber(body.tappaId)],
		[passaggi.diocesiId, toNumber(body.diocesiId)],
		[passaggi.parrocchiaId, toNumber(body.parrocchiaId)],
		[passaggi.dataConv, toText(body.dataConv)],
		[passaggi.equipe, toText(body.equipe)],
		[passaggi.telEquipe, toText(body.telEquipe)],
		[passaggi.email, toText(body.email)],
		[passaggi.luogo, toText(body.luogo)]
	);

	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const filters = [`${q(passaggi.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(passaggi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(passaggi.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const sql = `UPDATE ${q(tables.passaggi)} SET ${setClause} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/catechesi/:id", requireWriteAccess("catechesi"), async (req, res) => {
	const { tables, catechesi } = schema;
	const id = req.params.id;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		body.parrocchiaId = scope.parrocchiaId;
	}

	const updates = [
		[catechesi.diocesiId, toNumber(body.diocesiId)],
		[catechesi.parrocchiaId, toNumber(body.parrocchiaId)],
		[catechesi.equipe, toText(body.equipe)],
		[catechesi.telEquipe, toText(body.telEquipe)],
		[catechesi.email, toText(body.email)],
		[catechesi.dataAnnuncio, formatAccessDate(body.dataAnnuncio)],
		[catechesi.dataInizio, formatAccessDate(body.dataInizio)],
		[catechesi.giorni, toText(body.giorni)],
	];

	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const filters = [`${q(catechesi.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(catechesi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(catechesi.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const sql = `UPDATE ${q(tables.catechesi)} SET ${setClause} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/comunita/:id", requireFullAccess, async (req, res) => {
	const { tables, comunita } = schema;
	const id = req.params.id;
	const scope = getGestioneScope(req);
	const filters = [`${q(comunita.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(comunita.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		if (scope.parrocchiaId) {
			filters.push(`${q(comunita.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
		}
	}
	const sql = `DELETE FROM ${q(tables.comunita)} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/diocesi/:id", requireFullAccess, async (req, res) => {
	const { tables, diocesi } = schema;
	const id = req.params.id;
	const sql = `DELETE FROM ${q(tables.diocesi)} WHERE ${q(diocesi.id)} = ${toNumber(id)}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/parrocchie/:id", requireFullAccess, async (req, res) => {
	const { tables, parrocchia } = schema;
	const id = req.params.id;
	const sql = `DELETE FROM ${q(tables.parrocchia)} WHERE ${q(parrocchia.id)} = ${toNumber(id)}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/tappe/:id", requireFullAccess, async (req, res) => {
	const { tables, tappe } = schema;
	const id = req.params.id;
	const sql = `DELETE FROM ${q(tables.tappe)} WHERE ${q(tappe.id)} = ${toNumber(id)}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/passaggi/:id", requireWriteAccess("passaggi"), async (req, res) => {
	const { tables, passaggi } = schema;
	const id = req.params.id;
	const scope = getGestioneScope(req);
	const filters = [`${q(passaggi.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(passaggi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(passaggi.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const sql = `DELETE FROM ${q(tables.passaggi)} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/passaggi", requireWriteAccess("passaggi"), async (req, res) => {
	const { tables, passaggi } = schema;
	const scope = getGestioneScope(req);
	const filters = [];
	if (scope) {
		filters.push(`${q(passaggi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(passaggi.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const where = filters.length ? ` WHERE ${filters.join(" AND ")}` : "";
	const sql = `DELETE FROM ${q(tables.passaggi)}${where}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/catechesi/:id", requireWriteAccess("catechesi"), async (req, res) => {
	const { tables, catechesi } = schema;
	const id = req.params.id;
	const scope = getGestioneScope(req);
	const filters = [`${q(catechesi.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(catechesi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(catechesi.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const sql = `DELETE FROM ${q(tables.catechesi)} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/catechesi", requireWriteAccess("catechesi"), async (req, res) => {
	const { tables, catechesi } = schema;
	const scope = getGestioneScope(req);
	const filters = [];
	if (scope) {
		filters.push(`${q(catechesi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(catechesi.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const where = filters.length ? ` WHERE ${filters.join(" AND ")}` : "";
	const sql = `DELETE FROM ${q(tables.catechesi)}${where}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

// ─── CSW: recupero riga completa by id ────────────────────────────────────────

app.get("/api/comunita/:id", requireFullAccess, async (req, res) => {
	const { comunita } = schema;
	const id = req.params.id;
	const filters = [`c.${q(comunita.id)} = ${toNumber(id)}`];
	applyScopeFilters(req, filters, `c.${q(comunita.diocesiId)}`, `c.${q(comunita.parrocchiaId)}`);
	const where = `WHERE ${filters.join(" AND ")}`;
	const sql = buildComunitaSql(where);
	try {
		const rows = await connection.query(sql);
		if (!rows.length) { res.status(404).json({ error: "Record non trovato" }); return; }
		res.json(rows[0]);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/passaggi/:id", requireSectionAccess("passaggi"), async (req, res) => {
	const { tables, passaggi, diocesi, parrocchia, tappe } = schema;
	const id = req.params.id;
	const comunitaSelect = passaggi.comunita
		? `pass.${q(passaggi.comunita)} AS comunita,`
		: "NULL AS comunita,";
	const filters = [`pass.${q(passaggi.id)} = ${toNumber(id)}`];
	const scope = getGestioneScope(req);
	if (scope) {
		filters.push(`pass.${q(passaggi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
	}
	const where = `WHERE ${filters.join(" AND ")}`;
	const sql = `SELECT
		pass.${q(passaggi.id)} AS id,
		pass.${q(passaggi.tappaId)} AS tappaId,
		t.${q(tappe.descrizione)} AS tappaDescrizione,
		pass.${q(passaggi.diocesiId)} AS diocesiId,
		d.${q(diocesi.descrizione)} AS diocesiDescrizione,
		pass.${q(passaggi.parrocchiaId)} AS parrocchiaId,
		p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
		${comunitaSelect}
		pass.${q(passaggi.dataConv)} AS dataConv,
		pass.${q(passaggi.equipe)} AS equipe,
		pass.${q(passaggi.telEquipe)} AS telEquipe,
		pass.${q(passaggi.email)} AS email,
		pass.${q(passaggi.luogo)} AS luogo
	FROM (((
		${q(tables.passaggi)} pass
		LEFT JOIN ${q(tables.tappe)} t ON pass.${q(passaggi.tappaId)} = t.${q(tappe.id)}
		)
		LEFT JOIN ${q(tables.diocesi)} d ON pass.${q(passaggi.diocesiId)} = d.${q(diocesi.id)}
		)
		LEFT JOIN ${q(tables.parrocchia)} p ON pass.${q(passaggi.parrocchiaId)} = p.${q(parrocchia.id)}
		)
	${where}`;
	try {
		const rows = await connection.query(sql);
		if (!rows.length) { res.status(404).json({ error: "Record non trovato" }); return; }
		res.json(rows[0]);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/catechesi/:id", requireSectionAccess("catechesi"), async (req, res) => {
	const { tables, catechesi, diocesi, parrocchia } = schema;
	const id = req.params.id;
	const filters = [`c.${q(catechesi.id)} = ${toNumber(id)}`];
	const scope = getGestioneScope(req);
	if (scope) {
		filters.push(`c.${q(catechesi.diocesiId)} = ${toNumber(scope.diocesiId)}`);
	}
	const where = `WHERE ${filters.join(" AND ")}`;
	const sql = `SELECT
		c.${q(catechesi.id)} AS id,
		c.${q(catechesi.diocesiId)} AS diocesiId,
		d.${q(diocesi.descrizione)} AS diocesiDescrizione,
		c.${q(catechesi.parrocchiaId)} AS parrocchiaId,
		p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
		c.${q(catechesi.equipe)} AS equipe,
		c.${q(catechesi.telEquipe)} AS telEquipe,
		c.${q(catechesi.email)} AS email,
		'' AS luogo,
		c.${q(catechesi.dataAnnuncio)} AS dataAnnuncio,
		c.${q(catechesi.dataInizio)} AS dataInizio,
		c.${q(catechesi.giorni)} AS giorni
	FROM (
		${q(tables.catechesi)} c
		LEFT JOIN ${q(tables.diocesi)} d ON c.${q(catechesi.diocesiId)} = d.${q(diocesi.id)}
		)
		LEFT JOIN ${q(tables.parrocchia)} p ON c.${q(catechesi.parrocchiaId)} = p.${q(parrocchia.id)}
	${where}`;
	try {
		const rows = await connection.query(sql);
		if (!rows.length) { res.status(404).json({ error: "Record non trovato" }); return; }
		res.json(rows[0]);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/diocesi/:id", async (req, res) => {
	const { tables, diocesi } = schema;
	const id = req.params.id;
	const filters = [`${q(diocesi.id)} = ${toNumber(id)}`];
	const scope = getGestioneScope(req);
	if (scope) {
		filters.push(`${q(diocesi.id)} = ${toNumber(scope.diocesiId)}`);
	}
	const where = `WHERE ${filters.join(" AND ")}`;
	const sql = `SELECT
		${q(diocesi.id)} AS id,
		${q(diocesi.descrizione)} AS descrizione_val,
		${q(diocesi.vescovo)} AS vescovo_val,
		${q(diocesi.telefono)} AS telefono_val,
		${q(diocesi.email)} AS email_val
	FROM ${q(tables.diocesi)}
	${where}`;
	try {
		const rows = await connection.query(sql);
		if (!rows.length) { res.status(404).json({ error: "Record non trovato" }); return; }
		const row = rows[0];
		res.json({
			id: row.id,
			descrizione: row.descrizione_val,
			vescovo: row.vescovo_val,
			telefono: row.telefono_val,
			email: row.email_val,
		});
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/parrocchie/:id", async (req, res) => {
	const { tables, parrocchia, diocesi } = schema;
	const id = req.params.id;
	const filters = [`p.${q(parrocchia.id)} = ${toNumber(id)}`];
	const scope = getGestioneScope(req);
	if (scope) {
		filters.push(`p.${q(parrocchia.diocesiId)} = ${toNumber(scope.diocesiId)}`);
	}
	const where = `WHERE ${filters.join(" AND ")}`;
	const sql = `SELECT
		p.${q(parrocchia.id)} AS id,
		p.${q(parrocchia.descrizione)} AS descrizione_val,
		p.${q(parrocchia.parroco)} AS parroco_val,
		p.${q(parrocchia.telefono)} AS telefono_val,
		p.${q(parrocchia.email)} AS email_val,
		p.${q(parrocchia.diocesiId)} AS diocesiId,
		d.${q(diocesi.descrizione)} AS diocesiDescrizione
	FROM ${q(tables.parrocchia)} p
	LEFT JOIN ${q(tables.diocesi)} d ON p.${q(parrocchia.diocesiId)} = d.${q(diocesi.id)}
	${where}`;
	try {
		const rows = await connection.query(sql);
		if (!rows.length) { res.status(404).json({ error: "Record non trovato" }); return; }
		const row = rows[0];
		res.json({
			id: row.id,
			descrizione: row.descrizione_val,
			parroco: row.parroco_val,
			telefono: row.telefono_val,
			email: row.email_val,
			diocesiId: row.diocesiId,
			diocesiDescrizione: row.diocesiDescrizione,
		});
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/tappe/:id", async (req, res) => {
	const { tables, tappe } = schema;
	const id = req.params.id;
	const sql = `SELECT ${q(tappe.id)} AS id, ${q(tappe.descrizione)} AS descrizione_val
		FROM ${q(tables.tappe)} WHERE ${q(tappe.id)} = ${toNumber(id)}`;
	try {
		const rows = await connection.query(sql);
		if (!rows.length) { res.status(404).json({ error: "Record non trovato" }); return; }
		const row = rows[0];
		res.json({ id: row.id, descrizione: row.descrizione_val });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

// ──────────────────────────────────────────────────────────────────────────────

app.get("/api/schema/:table", requireFullAccess, async (req, res) => {
	const tableKey = String(req.params.table || "").trim().toLowerCase();
	const tableName = schema.tables[tableKey];

	if (!tableName) {
		res.status(400).json({ error: "Tabella non valida", tables: Object.keys(schema.tables) });
		return;
	}

	const sql = `SELECT TOP 1 * FROM ${q(tableName)}`;
	try {
		const rows = await connection.query(sql);
		const sample = rows[0] || null;
		const columns = sample ? Object.keys(sample) : [];
		res.json({ table: tableName, columns, sample });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`);
});
