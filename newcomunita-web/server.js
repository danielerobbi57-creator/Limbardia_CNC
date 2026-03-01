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

const GESTIONE_SCOPE_MAP = {
	Bergamo: {
		"Bergamo Maria Assunta Cologno": "Uno",
		"Bergamo S.Antonio da Padova": "Due",
	},
	Brescia: {
		"Brescia Chiari": "Tre",
		"Brescia Erbanno": "Quattro",
		"Brescia Gottolengo": "Cinque",
		"Brescia Nozza": "Sei",
		"Brescia San Pancrazio": "Sette",
		"Brescia Santissima Trinità": "Otto",
		"Brescia Verolanova": "Nove",
		"Brescia Volta": "Dieci",
	},
	Cremona: {
		"Cremona Cassano D'Adda": "Undici",
		"Cremona Sant'Ilario": "Dodici",
		"Cremona Viadana": "Tredici",
	},
	Fidenza: {
		"Fidenza Pellegrino Parmense": "Quattordici",
		"Fidenza San Pedretto": "Quindici",
	},
	Mantova: {
		"Mantova San Pio X": "Sedici",
	},
	Milano: {
		"Milano Baggio": "Diciassette",
		"Milano Madonna dei poveri": "Diciotto",
		"Milano Mezzate": "Diciannove",
		"Milano S. Benedetto Don Orione": "Venti",
		"Milano S. Giovanni Crisostomo": "Ventuno",
		"Milano San Donato": "Ventidue",
		"Milano San Gerolamo Emiliani": "Ventitre",
		"Milano San Martino": "Ventiquattro",
		"Milano Sant' Agostino": "Venticonque",
		"Milano Santa Rita": "Ventisei",
		"Milano Santi Nabore e Felice": "Ventisette",
		"Milano Zivido": "Ventotto",
	},
	Pavia: {
		"Pavia San Francesco": "Ventinove",
		"Pavia Santa Maria della Scala": "Trenta",
	},
	Piacenza: {
		"Piacenza Borgonovo Val Tidone": "Trentuno",
		"Piacenza Caorso": "Trentadue",
		"Piacenza Sacra Famiglia": "Trentatre",
		"Piacenza San Giuseppe Operaio": "Trentaquattro",
		"Piacenza Santi Angeli Custodi": "Trentacinque",
		"Piacenza Santissima Trinità": "Trentasei",
	},
	Verona: {
		"Verona Borgonuovo Beata Vergine Maria": "Trentasette",
		"Verona Cà degli Oppi": "Trentotto",
		"Verona Carcere": "Trentanove",
		"Verona Madonna della Fraternità": "Quaranta",
		"Verona Polpenazze": "Quarantuno",
		"Verona San Pietro Apostolo": "Quarantadue",
		"Verona Sanguinetto": "Quarantatre",
		"Verona Santa Teresa": "Quarantaquattro",
		"Verona Tempio Votivo": "Quarantacinque",
	},
};

const sessions = new Map();

// Update these if your table/column names differ in Access.
const DB_PATH = path.join(__dirname, "..", "NewComunita.accdb");
const CSV_EXPORT_DIR = path.join(__dirname, "..");
const schema = {
	tables: {
		comunita: "Comunità",
		diocesi: "Diocesi",
		parrocchia: "Parrocchie",
		tappe: "Tappe",
		passaggi: "Passaggi",
		catechesi: "Catechesi",
		gmgSeul: "Iscritto_GMG",
		gmgSeulFallback: "Isritto_GMG",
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
		tappaId: "IDTappa",
		comunita: "Comunità",
		numerocatechisti: "NumeroCatechisti",
		NTC: "NTC",
		NRF: "NRF",
		nata: "Nata",
		dataPassaggio: "DataPassaggio",
		responsabile: "Responsabile",
		telefono: "Telefono",
		email: "email",
		collaboratoreZona: "CollaboratoreZona",
		backup: "Backup",
		ostiario: "Ostiario",
		primaComunita: "PrimaComunità",
		altrecomunita: "AltreComunità",
		nomail: "NoMail",
		carcere: "Carcere",
		scrutatio: "Scrutatio",
		pellegrinaggi: "Pellegrinaggi",
		postCresima: "PostCresima",
		seguitaitineranti: "SeguitaItineranti",
		inizioCorsoItineranti: "InizioCorsoItineranti",
		inizioCorsoResponsabili: "InizioCorsoResponsabili",
		deveFareAnnuncio: "DeveFareAnnuncio",
		contaPerComunita: "ContaPerComunità",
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
	gmgSeul: {
		id: "ID_iscritto",
		diocesiId: "ID_Diocesi",
		parrocchiaId: "ID_Parrocchia",
		columns: [
			"ID_iscritto",
			"ID_Diocesi",
			"ID_Parrocchia",
			"id_comunità",
			"flgAttesa",
			"DataIscriz",
			"Tipo",
			"Cognome",
			"Nome",
			"Data di nascita",
			"TipDoc",
			"Documento",
			"Telefono",
			"E_Mail",
			"Numero Bus",
			"Note",
			"Canc",
			"Taglia",
			"Età",
			"Camera",
			"Nstanza",
			"flgBus",
			"ScadDoc",
			"Luogo",
			"Prov",
			"Stato",
			"TesseraSan",
			"Allergie",
			"ID_VoloA",
			"ID_VoloR",
		],
		booleanColumns: ["flgAttesa", "Canc", "flgBus"],
		numberColumns: [
			"ID_Diocesi",
			"ID_Parrocchia",
			"id_comunità",
			"Tipo",
			"Numero Bus",
			"Nstanza",
			"ID_VoloA",
			"ID_VoloR",
		],
		dateColumns: ["DataIscriz", "Data di nascita", "ScadDoc"],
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

const getGmgColumnType = (columnName) => {
	const { gmgSeul } = schema;
	if (gmgSeul.booleanColumns.includes(columnName)) {
		return "boolean";
	}
	if (gmgSeul.numberColumns.includes(columnName)) {
		return "number";
	}
	if (gmgSeul.dateColumns.includes(columnName)) {
		return "date";
	}
	return "text";
};

const toGmgSqlValue = (columnName, value) => {
	const type = getGmgColumnType(columnName);
	if (type === "boolean") {
		return toBoolean(Boolean(value));
	}
	if (type === "number") {
		return toNumber(value);
	}
	if (type === "date") {
		return formatAccessDate(value);
	}
	return toText(value);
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

let resolvedGmgTableName = null;

const resolveGmgTableName = async () => {
	if (resolvedGmgTableName) {
		return resolvedGmgTableName;
	}

	const candidates = [schema.tables.gmgSeul, schema.tables.gmgSeulFallback].filter(Boolean);
	for (const tableName of candidates) {
		try {
			await connection.query(`SELECT TOP 1 * FROM ${q(tableName)}`);
			resolvedGmgTableName = tableName;
			return tableName;
		} catch (_error) {
			// try next candidate
		}
	}

	resolvedGmgTableName = schema.tables.gmgSeul;
	return resolvedGmgTableName;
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
	filters.push(`${parrocchiaSqlExpr} = ${toNumber(scope.parrocchiaId)}`);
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

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/login", async (req, res) => {
	const body = req.body || {};
	const userId = String(body.userId || "").trim();
	const password = String(body.password || "");
	const diocesi = String(body.diocesi || "").trim();
	const parrocchia = String(body.parrocchia || "").trim();

	let session = null;

	if (userId === "Gestione") {
		const diocesiMap = GESTIONE_SCOPE_MAP[diocesi];
		const expectedPassword = diocesiMap ? diocesiMap[parrocchia] : null;
		if (!diocesiMap || !expectedPassword) {
			res.status(400).json({ error: "Seleziona diocesi e parrocchia valide." });
			return;
		}
		if (!password || password !== expectedPassword) {
			res.status(401).json({ error: "Password errata" });
			return;
		}

		try {
			const scope = await resolveScopeByNames(diocesi, parrocchia);
			if (!scope) {
				res.status(400).json({ error: "Diocesi o parrocchia non trovate nel database." });
				return;
			}
			session = {
				userId,
				fullAccess: true,
				sections: ["*"],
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
	}
});

app.get("/api/comunita", requireFullAccess, async (req, res) => {
	const { tables, comunita, diocesi, parrocchia, tappe } = schema;
	const { diocesiId, parrocchiaId } = req.query;
	const filters = [];

	if (diocesiId) {
		filters.push(`c.${q(comunita.diocesiId)} = ${toNumber(diocesiId)}`);
	}
	if (parrocchiaId) {
		filters.push(`c.${q(comunita.parrocchiaId)} = ${toNumber(parrocchiaId)}`);
	}
	applyScopeFilters(req, filters, `c.${q(comunita.diocesiId)}`, `c.${q(comunita.parrocchiaId)}`);

	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const sql = `SELECT
			c.${q(comunita.id)} AS id,
			c.${q(comunita.diocesiId)} AS diocesiId,
			d.${q(diocesi.descrizione)} AS diocesiDescrizione,
			c.${q(comunita.parrocchiaId)} AS parrocchiaId,
			p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
			c.${q(comunita.tappaId)} AS tappaId,
			t.${q(tappe.descrizione)} AS tappaDescrizione,
			c.${q(comunita.comunita)} AS comunita,
			c.${q(comunita.numerocatechisti)} AS numerocatechisti,
			c.${q(comunita.NTC)} AS NTC,
			c.${q(comunita.NRF)} AS NRF,
			c.${q(comunita.nata)} AS nata,
			c.${q(comunita.dataPassaggio)} AS dataPassaggio,
			c.${q(comunita.responsabile)} AS responsabile,
			c.${q(comunita.telefono)} AS telefono,
			c.${q(comunita.email)} AS email,
			c.${q(comunita.collaboratoreZona)} AS collaboratoreZona,
			c.${q(comunita.backup)} AS backup,
			c.${q(comunita.ostiario)} AS ostiario,
			c.${q(comunita.primaComunita)} AS primaComunita,
			c.${q(comunita.altrecomunita)} AS altrecomunita,
			c.${q(comunita.nomail)} AS nomail,
			c.${q(comunita.carcere)} AS carcere,
			c.${q(comunita.scrutatio)} AS scrutatio,
			c.${q(comunita.pellegrinaggi)} AS pellegrinaggi,
			c.${q(comunita.postCresima)} AS postCresima,
			c.${q(comunita.seguitaitineranti)} AS seguitaitineranti,
			c.${q(comunita.inizioCorsoItineranti)} AS inizioCorsoItineranti,
			c.${q(comunita.inizioCorsoResponsabili)} AS inizioCorsoResponsabili,
			c.${q(comunita.deveFareAnnuncio)} AS deveFareAnnuncio,
			c.${q(comunita.contaPerComunita)} AS contaPerComunita
		FROM ((
			${q(tables.comunita)} c
			LEFT JOIN ${q(tables.diocesi)} d ON c.${q(comunita.diocesiId)} = d.${q(diocesi.id)}
			)
			LEFT JOIN ${q(tables.parrocchia)} p ON c.${q(comunita.parrocchiaId)} = p.${q(
			parrocchia.id
		)}
			)
			LEFT JOIN ${q(tables.tappe)} t ON c.${q(comunita.tappaId)} = t.${q(tappe.id)}
		${where}
		ORDER BY d.${q(diocesi.descrizione)}, p.${q(parrocchia.descrizione)}, c.${q(
		comunita.comunita
	)}`;

	try {
		const rows = await connection.query(sql);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
});

app.get("/api/gmg-seul/schema", requireSectionAccess("gmg-seul"), (_req, res) => {
	const { gmgSeul } = schema;
	res.json({
		columns: gmgSeul.columns.map((name) => ({ name, type: getGmgColumnType(name) })),
	});
});

app.get("/api/gmg-seul", requireSectionAccess("gmg-seul"), async (req, res) => {
	const { tables, gmgSeul, diocesi, parrocchia, comunita } = schema;
	const { diocesiId, parrocchiaId } = req.query;
	const filters = [];

	if (diocesiId) {
		const diocesiValue = toNumber(diocesiId);
		filters.push(
			`(g.${q(gmgSeul.diocesiId)} = ${diocesiValue} OR (g.${q(
				gmgSeul.diocesiId
			)} IS NULL AND p.${q(parrocchia.diocesiId)} = ${diocesiValue}))`
		);
	}
	if (parrocchiaId) {
		filters.push(`g.${q(gmgSeul.parrocchiaId)} = ${toNumber(parrocchiaId)}`);
	}

	const scope = getGestioneScope(req);
	if (scope) {
		filters.push(`g.${q(gmgSeul.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
		filters.push(
			`(g.${q(gmgSeul.diocesiId)} = ${toNumber(scope.diocesiId)} OR g.${q(
				gmgSeul.diocesiId
			)} IS NULL)`
		);
	}

	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const gmgTableName = await resolveGmgTableName();
	const sql = `SELECT
			g.*, 
			IIf(IsNull(d.${q(diocesi.descrizione)}), d2.${q(diocesi.descrizione)}, d.${q(
			diocesi.descrizione
		)}) AS diocesiDescrizione,
			p.${q(parrocchia.descrizione)} AS parrocchiaDescrizione,
			c.${q(comunita.comunita)} AS comunitaDescrizione
		FROM (
			(
				${q(gmgTableName)} g
				LEFT JOIN ${q(tables.diocesi)} d ON g.${q(gmgSeul.diocesiId)} = d.${q(diocesi.id)}
			)
			LEFT JOIN (
				${q(tables.parrocchia)} p
				LEFT JOIN ${q(tables.diocesi)} d2 ON p.${q(parrocchia.diocesiId)} = d2.${q(diocesi.id)}
			) ON g.${q(gmgSeul.parrocchiaId)} = p.${q(parrocchia.id)}
		)
		LEFT JOIN ${q(tables.comunita)} c ON g.${q("id_comunità")} = c.${q(comunita.id)}
		${where}
		ORDER BY g.${q("Cognome")}, g.${q("Nome")}, g.${q(gmgSeul.id)}`;

	try {
		const rows = await connection.query(sql);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.get("/api/gmg-seul/comunita-options", requireSectionAccess("gmg-seul"), async (req, res) => {
	const { tables, comunita } = schema;
	const filters = [];
	applyScopeFilters(req, filters, `c.${q(comunita.diocesiId)}`, `c.${q(comunita.parrocchiaId)}`);
	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const sql = `SELECT
			c.${q(comunita.id)} AS id,
			c.${q(comunita.diocesiId)} AS diocesiId,
			c.${q(comunita.parrocchiaId)} AS parrocchiaId,
			c.${q(comunita.comunita)} AS comunita
		FROM ${q(tables.comunita)} c
		${where}
		ORDER BY c.${q(comunita.diocesiId)}, c.${q(comunita.parrocchiaId)}, c.${q(comunita.comunita)}`;

	try {
		const rows = await connection.query(sql);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.post("/api/gmg-seul", requireWriteAccess("gmg-seul"), async (req, res) => {
	const { gmgSeul } = schema;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body[gmgSeul.diocesiId] = scope.diocesiId;
		body[gmgSeul.parrocchiaId] = scope.parrocchiaId;
	}
	const editableColumns = gmgSeul.columns.filter((column) => column !== gmgSeul.id);
	const values = editableColumns.map((column) => [column, toGmgSqlValue(column, body[column])]);

	const columnsList = values.map(([column]) => q(column)).join(", ");
	const valuesList = values.map(([, value]) => value).join(", ");
	const gmgTableName = await resolveGmgTableName();
	const sql = `INSERT INTO ${q(gmgTableName)} (${columnsList}) VALUES (${valuesList})`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.put("/api/gmg-seul/:id", requireWriteAccess("gmg-seul"), async (req, res) => {
	const { gmgSeul } = schema;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body[gmgSeul.diocesiId] = scope.diocesiId;
		body[gmgSeul.parrocchiaId] = scope.parrocchiaId;
	}
	const id = req.params.id;
	const editableColumns = gmgSeul.columns.filter((column) => column !== gmgSeul.id);
	const updates = editableColumns.map((column) => `${q(column)} = ${toGmgSqlValue(column, body[column])}`);

	const gmgTableName = await resolveGmgTableName();
	const whereFilters = [`${q(gmgSeul.id)} = ${toNumber(id)}`];
	if (scope) {
		whereFilters.push(`${q(gmgSeul.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
		whereFilters.push(
			`(${q(gmgSeul.diocesiId)} = ${toNumber(scope.diocesiId)} OR ${q(gmgSeul.diocesiId)} IS NULL)`
		);
	}
	const sql = `UPDATE ${q(gmgTableName)} SET ${updates.join(", ")} WHERE ${whereFilters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: formatDbError(error) });
	}
});

app.delete("/api/gmg-seul/:id", requireWriteAccess("gmg-seul"), async (req, res) => {
	const { gmgSeul } = schema;
	const id = req.params.id;
	const scope = getGestioneScope(req);
	const gmgTableName = await resolveGmgTableName();
	const filters = [`${q(gmgSeul.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(gmgSeul.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
		filters.push(
			`(${q(gmgSeul.diocesiId)} = ${toNumber(scope.diocesiId)} OR ${q(gmgSeul.diocesiId)} IS NULL)`
		);
	}
	const sql = `DELETE FROM ${q(gmgTableName)} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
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
	const lines = [header.join(",")];

	normalizedRows.forEach((row) => {
		lines.push(
			[
				escapeCsv(row.diocesi),
				escapeCsv(row.parrocchia),
				escapeCsv(row.comunita),
				escapeCsv(row.responsabile),
				escapeCsv(row.email),
				escapeCsv(row.telefono),
			].join(",")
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

app.post("/api/gmg-seul/export-csv", requireSectionAccess("gmg-seul"), async (req, res) => {
	const body = req.body || {};
	const rows = Array.isArray(body.rows) ? body.rows : [];
	const normalizedRows = rows.map((row) => ({
		id: String(row?.id ?? ""),
		cognome: String(row?.cognome || ""),
		nome: String(row?.nome || ""),
		telefono: String(row?.telefono || ""),
		email: String(row?.email || ""),
		diocesi: String(row?.diocesi || ""),
		parrocchia: String(row?.parrocchia || ""),
	}));

	if (!normalizedRows.length) {
		res.status(400).json({ error: "Nessun record GMG SEUL da esportare." });
		return;
	}

	const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
	const header = ["id", "cognome", "nome", "telefono", "email", "diocesi", "parrocchia"];
	const lines = [header.join(",")];

	normalizedRows.forEach((row) => {
		lines.push(
			[
				escapeCsv(row.id),
				escapeCsv(row.cognome),
				escapeCsv(row.nome),
				escapeCsv(row.telefono),
				escapeCsv(row.email),
				escapeCsv(row.diocesi),
				escapeCsv(row.parrocchia),
			].join(",")
		);
	});

	const csvExportPath = path.join(CSV_EXPORT_DIR, "GMG_SEUL.csv");

	try {
		fs.writeFileSync(csvExportPath, `\uFEFF${lines.join("\r\n")}`, "utf8");
		res.json({ ok: true, filePath: csvExportPath, rows: normalizedRows.length });
	} catch (error) {
		res.status(500).json({ error: error.message || "Errore durante export CSV GMG SEUL." });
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
		[comunita.numerocatechisti, toNumber(body.numerocatechisti)],
		[comunita.NTC, toNumber(body.NTC)],
		[comunita.NRF, toNumber(body.NRF)],
		[comunita.nata, formatAccessDate(body.nata)],
		[comunita.dataPassaggio, formatAccessDate(body.dataPassaggio)],
		[comunita.responsabile, toText(body.responsabile)],
		[comunita.telefono, toText(body.telefono)],
		[comunita.email, toText(body.email)],
		[comunita.collaboratoreZona, toBoolean(body.collaboratoreZona)],
		[comunita.backup, toBoolean(body.backup)],
		[comunita.ostiario, toBoolean(body.ostiario)],
		[comunita.primaComunita, toBoolean(body.primaComunita)],
		[comunita.altrecomunita, toBoolean(body.altrecomunita)],
		[comunita.nomail, toBoolean(body.nomail)],
		[comunita.carcere, toBoolean(body.carcere)],
		[comunita.scrutatio, toBoolean(body.scrutatio)],
		[comunita.pellegrinaggi, toBoolean(body.pellegrinaggi)],
		[comunita.postCresima, toBoolean(body.postCresima)],
		[comunita.seguitaitineranti, toBoolean(body.seguitaitineranti)],
		[comunita.inizioCorsoItineranti, toBoolean(body.inizioCorsoItineranti)],
		[comunita.inizioCorsoResponsabili, toBoolean(body.inizioCorsoResponsabili)],
		[comunita.deveFareAnnuncio, toBoolean(body.deveFareAnnuncio)],
		[comunita.contaPerComunita, toBoolean(body.contaPerComunita)],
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
	const { tables, passaggi } = schema;
	const comunitaSelect = passaggi.comunita
		? `${q(passaggi.comunita)} AS comunita,`
		: "NULL AS comunita,";
	const filters = [];
	applyScopeFilters(req, filters, q(passaggi.diocesiId), q(passaggi.parrocchiaId));
	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
	const sqlPassaggi = `SELECT
			${q(passaggi.id)} AS id,
			${q(passaggi.tappaId)} AS tappaId,
			${q(passaggi.diocesiId)} AS diocesiId,
			${q(passaggi.parrocchiaId)} AS parrocchiaId,
			${comunitaSelect}
			${q(passaggi.dataConv)} AS dataConv,
			${q(passaggi.equipe)} AS equipe,
			${q(passaggi.telEquipe)} AS telEquipe,
			${q(passaggi.email)} AS email,
			${q(passaggi.luogo)} AS luogo
		FROM ${q(tables.passaggi)}
		${where}
		ORDER BY ${q(passaggi.tappaId)}, ${q(passaggi.id)}`;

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
		res.status(500).json({ error: error.message });
	}
});

app.get("/api/catechesi", requireSectionAccess("catechesi"), async (req, res) => {
	const { tables, catechesi, diocesi, parrocchia } = schema;
	const filters = [];
	applyScopeFilters(req, filters, `c.${q(catechesi.diocesiId)}`, `c.${q(catechesi.parrocchiaId)}`);
	const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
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
		${where}
		ORDER BY d.${q(diocesi.descrizione)}, p.${q(parrocchia.descrizione)}, c.${q(
			catechesi.id
		)}`;

	try {
		const rows = await connection.query(sql);
		res.json(rows);
	} catch (error) {
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
	}
});

app.put("/api/comunita/:id", requireFullAccess, async (req, res) => {
	const { tables, comunita } = schema;
	const id = req.params.id;
	const body = { ...(req.body || {}) };
	const scope = getGestioneScope(req);
	if (scope) {
		body.diocesiId = scope.diocesiId;
		body.parrocchiaId = scope.parrocchiaId;
	}

	const updates = [
		[comunita.comunita, toText(body.comunita)],
		[comunita.numerocatechisti, toNumber(body.numerocatechisti)],
		[comunita.NTC, toNumber(body.NTC)],
		[comunita.NRF, toNumber(body.NRF)],
		[comunita.nata, formatAccessDate(body.nata)],
		[comunita.dataPassaggio, formatAccessDate(body.dataPassaggio)],
		[comunita.responsabile, toText(body.responsabile)],
		[comunita.telefono, toText(body.telefono)],
		[comunita.email, toText(body.email)],
		[comunita.collaboratoreZona, toBoolean(body.collaboratoreZona)],
		[comunita.backup, toBoolean(body.backup)],
		[comunita.ostiario, toBoolean(body.ostiario)],
		[comunita.primaComunita, toBoolean(body.primaComunita)],
		[comunita.altrecomunita, toBoolean(body.altrecomunita)],
		[comunita.nomail, toBoolean(body.nomail)],
		[comunita.carcere, toBoolean(body.carcere)],
		[comunita.scrutatio, toBoolean(body.scrutatio)],
		[comunita.pellegrinaggi, toBoolean(body.pellegrinaggi)],
		[comunita.postCresima, toBoolean(body.postCresima)],
		[comunita.seguitaitineranti, toBoolean(body.seguitaitineranti)],
		[comunita.inizioCorsoItineranti, toBoolean(body.inizioCorsoItineranti)],
		[comunita.inizioCorsoResponsabili, toBoolean(body.inizioCorsoResponsabili)],
		[comunita.deveFareAnnuncio, toBoolean(body.deveFareAnnuncio)],
		[comunita.contaPerComunita, toBoolean(body.contaPerComunita)],
	];

	const setClause = updates.map(([col, val]) => `${q(col)} = ${val}`).join(", ");
	const filters = [`${q(comunita.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(comunita.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(comunita.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const sql = `UPDATE ${q(tables.comunita)} SET ${setClause} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
	}
});

app.delete("/api/comunita/:id", requireFullAccess, async (req, res) => {
	const { tables, comunita } = schema;
	const id = req.params.id;
	const scope = getGestioneScope(req);
	const filters = [`${q(comunita.id)} = ${toNumber(id)}`];
	if (scope) {
		filters.push(`${q(comunita.diocesiId)} = ${toNumber(scope.diocesiId)}`);
		filters.push(`${q(comunita.parrocchiaId)} = ${toNumber(scope.parrocchiaId)}`);
	}
	const sql = `DELETE FROM ${q(tables.comunita)} WHERE ${filters.join(" AND ")}`;

	try {
		await connection.execute(sql);
		res.json({ ok: true });
	} catch (error) {
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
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
		res.status(500).json({ error: error.message });
	}
});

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
		res.status(500).json({ error: error.message });
	}
});

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`);
});
