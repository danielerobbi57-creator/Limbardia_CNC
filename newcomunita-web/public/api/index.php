<?php
declare(strict_types=1);

session_name('cnc_session');
session_start();

header('Content-Type: application/json; charset=utf-8');

$baseDir = dirname(__DIR__, 3);
$dbPath = $baseDir . DIRECTORY_SEPARATOR . 'NewComunita.accdb';
$csvExportPath = $baseDir . DIRECTORY_SEPARATOR . 'selezione_output.csv';

$users = [
    'cnc' => [
        'password' => 'CnCLombardia',
        'fullAccess' => false,
        'sections' => ['passaggi', 'catechesi'],
        'readOnly' => false,
    ],
    'cammino' => [
        'password' => 'neocatecumenale',
        'fullAccess' => false,
        'sections' => ['passaggi', 'catechesi'],
        'readOnly' => true,
    ],
    'Daniele' => [
        'password' => 'Beowolf1@',
        'fullAccess' => true,
        'sections' => ['*'],
        'readOnly' => false,
    ],
];

$schema = [
    'tables' => [
        'comunita' => 'Comunità',
        'diocesi' => 'Diocesi',
        'parrocchia' => 'Parrocchie',
        'tappe' => 'Tappe',
        'passaggi' => 'Passaggi',
        'catechesi' => 'Catechesi',
    ],
    'diocesi' => [
        'id' => 'ID',
        'descrizione' => 'Diocesi',
        'vescovo' => 'Vescovo',
        'telefono' => 'Telefono',
        'email' => 'E-Mail',
    ],
    'parrocchia' => [
        'id' => 'ID',
        'diocesiId' => 'IDDiocesi',
        'descrizione' => 'Parrocchia',
        'parroco' => 'Parroco',
        'telefono' => 'Telefono',
        'email' => 'E-Mail',
    ],
    'tappe' => [
        'id' => 'IDTappa',
        'descrizione' => 'Tappa',
    ],
    'comunita' => [
        'id' => 'ID',
        'diocesiId' => 'IDDiocesi',
        'parrocchiaId' => 'IDParrocchia',
        'tappaId' => 'IDTappa',
        'comunita' => 'Comunità',
        'numerocatechisti' => 'NumeroCatechisti',
        'NTC' => 'NTC',
        'NRF' => 'NRF',
        'nata' => 'Nata',
        'dataPassaggio' => 'DataPassaggio',
        'responsabile' => 'Responsabile',
        'telefono' => 'Telefono',
        'email' => 'email',
        'collaboratoreZona' => 'CollaboratoreZona',
        'backup' => 'Backup',
        'ostiario' => 'Ostiario',
        'primaComunita' => 'PrimaComunità',
        'altrecomunita' => 'AltreComunità',
        'nomail' => 'NoMail',
        'carcere' => 'Carcere',
        'scrutatio' => 'Scrutatio',
        'pellegrinaggi' => 'Pellegrinaggi',
        'postCresima' => 'PostCresima',
        'seguitaitineranti' => 'SeguitaItineranti',
        'inizioCorsoItineranti' => 'InizioCorsoItineranti',
        'inizioCorsoResponsabili' => 'InizioCorsoResponsabili',
        'deveFareAnnuncio' => 'DeveFareAnnuncio',
        'contaPerComunita' => 'ContaPerComunità',
    ],
    'passaggi' => [
        'id' => 'ID_Pass',
        'tappaId' => 'IDTappa',
        'diocesiId' => 'ID_Diocesi',
        'parrocchiaId' => 'ID_Parrocchia',
        'dataConv' => 'DataConv',
        'equipe' => 'Equipe',
        'telEquipe' => 'TelEquipe',
        'email' => 'E-Mail',
        'luogo' => 'Luogo',
    ],
    'catechesi' => [
        'id' => 'ID_Cat',
        'diocesiId' => 'ID_Diocesi',
        'parrocchiaId' => 'ID_Parrocchia',
        'equipe' => 'Equipe',
        'telEquipe' => 'TelEquipe',
        'email' => 'E-Mail',
        'luogo' => 'Luogo',
        'dataAnnuncio' => 'DataAnnuncio',
        'dataInizio' => 'DataInizio',
        'giorni' => 'Giorni',
    ],
];

function json_response(int $status, $payload): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function read_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function q(string $name): string {
    return '[' . str_replace(']', ']]', $name) . ']';
}

function to_number($value): string {
    if ($value === '' || $value === null) {
        return 'NULL';
    }
    return is_numeric($value) ? (string)(0 + $value) : 'NULL';
}

function to_boolean($value): string {
    return $value ? '1' : '0';
}

function to_text($value, PDO $pdo): string {
    if ($value === '' || $value === null) {
        return 'NULL';
    }
    return $pdo->quote((string)$value);
}

function format_access_date($value): string {
    if (!$value) {
        return 'NULL';
    }
    $timestamp = strtotime((string)$value);
    if ($timestamp === false) {
        return 'NULL';
    }
    return '#' . date('Y-m-d', $timestamp) . '#';
}

function get_session_user(): ?array {
    if (!isset($_SESSION['user']) || !is_array($_SESSION['user'])) {
        return null;
    }
    return $_SESSION['user'];
}

function require_auth(): array {
    $session = get_session_user();
    if (!$session) {
        json_response(401, ['error' => 'Non autenticato']);
    }
    return $session;
}

function require_full_access(array $user): void {
    if (!($user['fullAccess'] ?? false)) {
        json_response(403, ['error' => 'Accesso negato']);
    }
}

function require_section_access(array $user, string $section): void {
    if (($user['fullAccess'] ?? false) === true) {
        return;
    }
    if (!isset($user['sections']) || !is_array($user['sections']) || !in_array($section, $user['sections'], true)) {
        json_response(403, ['error' => 'Accesso negato']);
    }
}

function require_write_access(array $user, string $section): void {
    require_section_access($user, $section);
    if (($user['readOnly'] ?? true) === true) {
        json_response(403, ['error' => 'Accesso negato']);
    }
}

function db_connection(string $dbPath): PDO {
    if (!file_exists($dbPath)) {
        json_response(500, ['error' => 'Database Access non trovato']);
    }

    $dsn = 'odbc:Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=' . $dbPath . ';Uid=Admin;Pwd=;';

    try {
        $pdo = new PDO($dsn);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    } catch (Throwable $e) {
        json_response(500, ['error' => 'Connessione Access fallita: ' . $e->getMessage()]);
    }
}

function fetch_all(PDO $pdo, string $sql): array {
    $stmt = $pdo->query($sql);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    return is_array($rows) ? $rows : [];
}

$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '/';
$apiScriptPath = preg_replace('#/index\.php$#', '', $_SERVER['SCRIPT_NAME'] ?? '/api/index.php');
$route = str_starts_with($uriPath, $apiScriptPath) ? substr($uriPath, strlen($apiScriptPath)) : $uriPath;
$route = '/' . ltrim((string)$route, '/');
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'POST' && $route === '/login') {
    $body = read_json_body();
    $userId = trim((string)($body['userId'] ?? ''));
    $password = (string)($body['password'] ?? '');

    if (!isset($users[$userId])) {
        json_response(401, ['error' => 'Credenziali non valide']);
    }

    $record = $users[$userId];
    if (!hash_equals((string)$record['password'], $password)) {
        json_response(401, ['error' => 'Credenziali non valide']);
    }

    $session = [
        'userId' => $userId,
        'fullAccess' => (bool)($record['fullAccess'] ?? false),
        'sections' => $record['sections'] ?? [],
        'readOnly' => (bool)($record['readOnly'] ?? true),
    ];

    $_SESSION['user'] = $session;

    json_response(200, [
        'userId' => $session['userId'],
        'fullAccess' => $session['fullAccess'],
        'sections' => $session['sections'],
        'readOnly' => $session['readOnly'],
    ]);
}

if ($method === 'POST' && $route === '/logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(200, ['ok' => true]);
}

if ($method === 'GET' && $route === '/session') {
    $session = get_session_user();
    if (!$session) {
        json_response(200, ['authenticated' => false]);
    }

    json_response(200, [
        'authenticated' => true,
        'userId' => $session['userId'],
        'fullAccess' => (bool)$session['fullAccess'],
        'sections' => $session['sections'],
        'readOnly' => (bool)$session['readOnly'],
    ]);
}

$user = require_auth();
$pdo = db_connection($dbPath);

if ($method === 'GET' && $route === '/diocesi') {
    $tables = $schema['tables'];
    $diocesi = $schema['diocesi'];
    $sql = 'SELECT '
        . q($diocesi['id']) . ' AS id, '
        . q($diocesi['descrizione']) . ' AS descrizione_val, '
        . q($diocesi['vescovo']) . ' AS vescovo_val, '
        . q($diocesi['telefono']) . ' AS telefono_val, '
        . q($diocesi['email']) . ' AS email_val '
        . 'FROM ' . q($tables['diocesi']) . ' '
        . 'ORDER BY ' . q($diocesi['descrizione']);
    json_response(200, fetch_all($pdo, $sql));
}

if ($method === 'GET' && $route === '/parrocchie') {
    $tables = $schema['tables'];
    $parrocchia = $schema['parrocchia'];
    $diocesi = $schema['diocesi'];
    $diocesiId = $_GET['diocesiId'] ?? null;
    $where = $diocesiId !== null && $diocesiId !== '' ? 'WHERE p.' . q($parrocchia['diocesiId']) . ' = ' . to_number($diocesiId) : '';
    $sql = 'SELECT '
        . 'p.' . q($parrocchia['id']) . ' AS id, '
        . 'p.' . q($parrocchia['descrizione']) . ' AS descrizione_val, '
        . 'p.' . q($parrocchia['parroco']) . ' AS parroco_val, '
        . 'p.' . q($parrocchia['telefono']) . ' AS telefono_val, '
        . 'p.' . q($parrocchia['email']) . ' AS email_val, '
        . 'p.' . q($parrocchia['diocesiId']) . ' AS diocesiId, '
        . 'd.' . q($diocesi['descrizione']) . ' AS diocesiDescrizione '
        . 'FROM ' . q($tables['parrocchia']) . ' p '
        . 'LEFT JOIN ' . q($tables['diocesi']) . ' d ON p.' . q($parrocchia['diocesiId']) . ' = d.' . q($diocesi['id']) . ' '
        . $where . ' '
        . 'ORDER BY p.' . q($parrocchia['descrizione']);
    json_response(200, fetch_all($pdo, $sql));
}

if ($method === 'GET' && $route === '/tappe') {
    $tables = $schema['tables'];
    $tappe = $schema['tappe'];
    $sql = 'SELECT ' . q($tappe['id']) . ' AS id, ' . q($tappe['descrizione']) . ' AS descrizione_val '
        . 'FROM ' . q($tables['tappe']) . ' '
        . 'ORDER BY ' . q($tappe['id']);
    json_response(200, fetch_all($pdo, $sql));
}

if ($method === 'GET' && $route === '/comunita') {
    require_full_access($user);
    $tables = $schema['tables'];
    $comunita = $schema['comunita'];
    $diocesi = $schema['diocesi'];
    $parrocchia = $schema['parrocchia'];
    $tappe = $schema['tappe'];

    $filters = [];
    if (isset($_GET['diocesiId']) && $_GET['diocesiId'] !== '') {
        $filters[] = 'c.' . q($comunita['diocesiId']) . ' = ' . to_number($_GET['diocesiId']);
    }
    if (isset($_GET['parrocchiaId']) && $_GET['parrocchiaId'] !== '') {
        $filters[] = 'c.' . q($comunita['parrocchiaId']) . ' = ' . to_number($_GET['parrocchiaId']);
    }

    $where = count($filters) ? 'WHERE ' . implode(' AND ', $filters) : '';

    $sql = 'SELECT '
        . 'c.' . q($comunita['id']) . ' AS id, '
        . 'c.' . q($comunita['diocesiId']) . ' AS diocesiId, '
        . 'd.' . q($diocesi['descrizione']) . ' AS diocesiDescrizione, '
        . 'c.' . q($comunita['parrocchiaId']) . ' AS parrocchiaId, '
        . 'p.' . q($parrocchia['descrizione']) . ' AS parrocchiaDescrizione, '
        . 'c.' . q($comunita['tappaId']) . ' AS tappaId, '
        . 't.' . q($tappe['descrizione']) . ' AS tappaDescrizione, '
        . 'c.' . q($comunita['comunita']) . ' AS comunita, '
        . 'c.' . q($comunita['numerocatechisti']) . ' AS numerocatechisti, '
        . 'c.' . q($comunita['NTC']) . ' AS NTC, '
        . 'c.' . q($comunita['NRF']) . ' AS NRF, '
        . 'c.' . q($comunita['nata']) . ' AS nata, '
        . 'c.' . q($comunita['dataPassaggio']) . ' AS dataPassaggio, '
        . 'c.' . q($comunita['responsabile']) . ' AS responsabile, '
        . 'c.' . q($comunita['telefono']) . ' AS telefono, '
        . 'c.' . q($comunita['email']) . ' AS email, '
        . 'c.' . q($comunita['collaboratoreZona']) . ' AS collaboratoreZona, '
        . 'c.' . q($comunita['backup']) . ' AS backup, '
        . 'c.' . q($comunita['ostiario']) . ' AS ostiario, '
        . 'c.' . q($comunita['primaComunita']) . ' AS primaComunita, '
        . 'c.' . q($comunita['altrecomunita']) . ' AS altrecomunita, '
        . 'c.' . q($comunita['nomail']) . ' AS nomail, '
        . 'c.' . q($comunita['carcere']) . ' AS carcere, '
        . 'c.' . q($comunita['scrutatio']) . ' AS scrutatio, '
        . 'c.' . q($comunita['pellegrinaggi']) . ' AS pellegrinaggi, '
        . 'c.' . q($comunita['postCresima']) . ' AS postCresima, '
        . 'c.' . q($comunita['seguitaitineranti']) . ' AS seguitaitineranti, '
        . 'c.' . q($comunita['inizioCorsoItineranti']) . ' AS inizioCorsoItineranti, '
        . 'c.' . q($comunita['inizioCorsoResponsabili']) . ' AS inizioCorsoResponsabili, '
        . 'c.' . q($comunita['deveFareAnnuncio']) . ' AS deveFareAnnuncio, '
        . 'c.' . q($comunita['contaPerComunita']) . ' AS contaPerComunita '
        . 'FROM (('
        . q($tables['comunita']) . ' c '
        . 'LEFT JOIN ' . q($tables['diocesi']) . ' d ON c.' . q($comunita['diocesiId']) . ' = d.' . q($diocesi['id'])
        . ') '
        . 'LEFT JOIN ' . q($tables['parrocchia']) . ' p ON c.' . q($comunita['parrocchiaId']) . ' = p.' . q($parrocchia['id'])
        . ') '
        . 'LEFT JOIN ' . q($tables['tappe']) . ' t ON c.' . q($comunita['tappaId']) . ' = t.' . q($tappe['id']) . ' '
        . $where . ' '
        . 'ORDER BY d.' . q($diocesi['descrizione']) . ', p.' . q($parrocchia['descrizione']) . ', c.' . q($comunita['comunita']);

    json_response(200, fetch_all($pdo, $sql));
}

if ($method === 'POST' && $route === '/selezione/export-csv') {
    require_full_access($user);
    $body = read_json_body();
    $rows = isset($body['rows']) && is_array($body['rows']) ? $body['rows'] : [];

    if (!count($rows)) {
        json_response(400, ['error' => 'Nessun record da esportare.']);
    }

    $header = ['diocesi', 'parrocchia', 'comunità', 'responsabile', 'email', 'telefono'];
    $lines = [implode(',', array_map(fn($v) => '"' . str_replace('"', '""', (string)$v) . '"', $header))];

    foreach ($rows as $row) {
        $lineValues = [
            (string)($row['diocesi'] ?? ''),
            (string)($row['parrocchia'] ?? ''),
            (string)($row['comunita'] ?? ''),
            (string)($row['responsabile'] ?? ''),
            (string)($row['email'] ?? ''),
            (string)($row['telefono'] ?? ''),
        ];

        $lines[] = implode(',', array_map(fn($v) => '"' . str_replace('"', '""', $v) . '"', $lineValues));
    }

    $result = @file_put_contents($csvExportPath, "\xEF\xBB\xBF" . implode("\r\n", $lines));
    if ($result === false) {
        json_response(500, ['error' => 'Errore durante export CSV.']);
    }

    json_response(200, ['ok' => true, 'filePath' => $csvExportPath, 'rows' => count($rows)]);
}

if ($method === 'POST' && $route === '/comunita') {
    require_full_access($user);
    $tables = $schema['tables'];
    $comunita = $schema['comunita'];
    $body = read_json_body();

    $values = [
        [$comunita['diocesiId'], to_number($body['diocesiId'] ?? null)],
        [$comunita['parrocchiaId'], to_number($body['parrocchiaId'] ?? null)],
        [$comunita['tappaId'], to_number($body['tappaId'] ?? null)],
        [$comunita['comunita'], to_text($body['comunita'] ?? null, $pdo)],
        [$comunita['numerocatechisti'], to_number($body['numerocatechisti'] ?? null)],
        [$comunita['NTC'], to_number($body['NTC'] ?? null)],
        [$comunita['NRF'], to_number($body['NRF'] ?? null)],
        [$comunita['nata'], format_access_date($body['nata'] ?? null)],
        [$comunita['dataPassaggio'], format_access_date($body['dataPassaggio'] ?? null)],
        [$comunita['responsabile'], to_text($body['responsabile'] ?? null, $pdo)],
        [$comunita['telefono'], to_text($body['telefono'] ?? null, $pdo)],
        [$comunita['email'], to_text($body['email'] ?? null, $pdo)],
        [$comunita['collaboratoreZona'], to_boolean($body['collaboratoreZona'] ?? false)],
        [$comunita['backup'], to_boolean($body['backup'] ?? false)],
        [$comunita['ostiario'], to_boolean($body['ostiario'] ?? false)],
        [$comunita['primaComunita'], to_boolean($body['primaComunita'] ?? false)],
        [$comunita['altrecomunita'], to_boolean($body['altrecomunita'] ?? false)],
        [$comunita['nomail'], to_boolean($body['nomail'] ?? false)],
        [$comunita['carcere'], to_boolean($body['carcere'] ?? false)],
        [$comunita['scrutatio'], to_boolean($body['scrutatio'] ?? false)],
        [$comunita['pellegrinaggi'], to_boolean($body['pellegrinaggi'] ?? false)],
        [$comunita['postCresima'], to_boolean($body['postCresima'] ?? false)],
        [$comunita['seguitaitineranti'], to_boolean($body['seguitaitineranti'] ?? false)],
        [$comunita['inizioCorsoItineranti'], to_boolean($body['inizioCorsoItineranti'] ?? false)],
        [$comunita['inizioCorsoResponsabili'], to_boolean($body['inizioCorsoResponsabili'] ?? false)],
        [$comunita['deveFareAnnuncio'], to_boolean($body['deveFareAnnuncio'] ?? false)],
        [$comunita['contaPerComunita'], to_boolean($body['contaPerComunita'] ?? false)],
    ];

    $columnsList = implode(', ', array_map(fn($row) => q((string)$row[0]), $values));
    $valuesList = implode(', ', array_map(fn($row) => (string)$row[1], $values));
    $sql = 'INSERT INTO ' . q($tables['comunita']) . ' (' . $columnsList . ') VALUES (' . $valuesList . ')';

    try {
        $pdo->exec($sql);
        json_response(200, ['ok' => true]);
    } catch (Throwable $e) {
        json_response(500, ['error' => $e->getMessage()]);
    }
}

if ($method === 'POST' && $route === '/passaggi') {
    require_write_access($user, 'passaggi');
    $tables = $schema['tables'];
    $passaggi = $schema['passaggi'];
    $body = read_json_body();

    $values = [
        [$passaggi['tappaId'], to_number($body['tappaId'] ?? null)],
        [$passaggi['diocesiId'], to_number($body['diocesiId'] ?? null)],
        [$passaggi['parrocchiaId'], to_number($body['parrocchiaId'] ?? null)],
        [$passaggi['dataConv'], to_text($body['dataConv'] ?? null, $pdo)],
        [$passaggi['equipe'], to_text($body['equipe'] ?? null, $pdo)],
        [$passaggi['telEquipe'], to_text($body['telEquipe'] ?? null, $pdo)],
        [$passaggi['email'], to_text($body['email'] ?? null, $pdo)],
        [$passaggi['luogo'], to_text($body['luogo'] ?? null, $pdo)],
    ];

    $columnsList = implode(', ', array_map(fn($row) => q((string)$row[0]), $values));
    $valuesList = implode(', ', array_map(fn($row) => (string)$row[1], $values));
    $sql = 'INSERT INTO ' . q($tables['passaggi']) . ' (' . $columnsList . ') VALUES (' . $valuesList . ')';

    try {
        $pdo->exec($sql);
        json_response(200, ['ok' => true]);
    } catch (Throwable $e) {
        json_response(500, ['error' => $e->getMessage()]);
    }
}

if ($method === 'GET' && $route === '/passaggi') {
    require_section_access($user, 'passaggi');
    $tables = $schema['tables'];
    $passaggi = $schema['passaggi'];
    $tappe = $schema['tappe'];
    $diocesi = $schema['diocesi'];
    $parrocchia = $schema['parrocchia'];

    $sql = 'SELECT '
        . 'p.' . q($passaggi['id']) . ' AS id, '
        . 'p.' . q($passaggi['tappaId']) . ' AS tappaId, '
        . 't.' . q($tappe['descrizione']) . ' AS tappaDescrizione, '
        . 'p.' . q($passaggi['diocesiId']) . ' AS diocesiId, '
        . 'd.' . q($diocesi['descrizione']) . ' AS diocesiDescrizione, '
        . 'p.' . q($passaggi['parrocchiaId']) . ' AS parrocchiaId, '
        . 'r.' . q($parrocchia['descrizione']) . ' AS parrocchiaDescrizione, '
        . 'p.' . q($passaggi['dataConv']) . ' AS dataConv, '
        . 'p.' . q($passaggi['equipe']) . ' AS equipe, '
        . 'p.' . q($passaggi['telEquipe']) . ' AS telEquipe, '
        . 'p.' . q($passaggi['email']) . ' AS email, '
        . 'p.' . q($passaggi['luogo']) . ' AS luogo '
        . 'FROM (('
        . q($tables['passaggi']) . ' p '
        . 'LEFT JOIN ' . q($tables['tappe']) . ' t ON p.' . q($passaggi['tappaId']) . ' = t.' . q($tappe['id'])
        . ') '
        . 'LEFT JOIN ' . q($tables['diocesi']) . ' d ON p.' . q($passaggi['diocesiId']) . ' = d.' . q($diocesi['id'])
        . ') '
        . 'LEFT JOIN ' . q($tables['parrocchia']) . ' r ON p.' . q($passaggi['parrocchiaId']) . ' = r.' . q($parrocchia['id']) . ' '
        . 'ORDER BY p.' . q($passaggi['tappaId']) . ', p.' . q($passaggi['id']);

    json_response(200, fetch_all($pdo, $sql));
}

if ($method === 'POST' && $route === '/catechesi') {
    require_write_access($user, 'catechesi');
    $tables = $schema['tables'];
    $catechesi = $schema['catechesi'];
    $body = read_json_body();

    $values = [
        [$catechesi['diocesiId'], to_number($body['diocesiId'] ?? null)],
        [$catechesi['parrocchiaId'], to_number($body['parrocchiaId'] ?? null)],
        [$catechesi['equipe'], to_text($body['equipe'] ?? null, $pdo)],
        [$catechesi['telEquipe'], to_text($body['telEquipe'] ?? null, $pdo)],
        [$catechesi['email'], to_text($body['email'] ?? null, $pdo)],
        [$catechesi['dataAnnuncio'], format_access_date($body['dataAnnuncio'] ?? null)],
        [$catechesi['dataInizio'], format_access_date($body['dataInizio'] ?? null)],
        [$catechesi['giorni'], to_text($body['giorni'] ?? null, $pdo)],
    ];

    $columnsList = implode(', ', array_map(fn($row) => q((string)$row[0]), $values));
    $valuesList = implode(', ', array_map(fn($row) => (string)$row[1], $values));
    $sql = 'INSERT INTO ' . q($tables['catechesi']) . ' (' . $columnsList . ') VALUES (' . $valuesList . ')';

    try {
        $pdo->exec($sql);
        json_response(200, ['ok' => true]);
    } catch (Throwable $e) {
        json_response(500, ['error' => $e->getMessage()]);
    }
}

if ($method === 'GET' && $route === '/catechesi') {
    require_section_access($user, 'catechesi');
    $tables = $schema['tables'];
    $catechesi = $schema['catechesi'];
    $diocesi = $schema['diocesi'];
    $parrocchia = $schema['parrocchia'];

    $sql = 'SELECT '
        . 'c.' . q($catechesi['id']) . ' AS id, '
        . 'c.' . q($catechesi['diocesiId']) . ' AS diocesiId, '
        . 'd.' . q($diocesi['descrizione']) . ' AS diocesiDescrizione, '
        . 'c.' . q($catechesi['parrocchiaId']) . ' AS parrocchiaId, '
        . 'p.' . q($parrocchia['descrizione']) . ' AS parrocchiaDescrizione, '
        . 'c.' . q($catechesi['equipe']) . ' AS equipe, '
        . 'c.' . q($catechesi['telEquipe']) . ' AS telEquipe, '
        . 'c.' . q($catechesi['email']) . ' AS email, '
        . "'' AS luogo, "
        . 'c.' . q($catechesi['dataAnnuncio']) . ' AS dataAnnuncio, '
        . 'c.' . q($catechesi['dataInizio']) . ' AS dataInizio, '
        . 'c.' . q($catechesi['giorni']) . ' AS giorni '
        . 'FROM ('
        . q($tables['catechesi']) . ' c '
        . 'LEFT JOIN ' . q($tables['diocesi']) . ' d ON c.' . q($catechesi['diocesiId']) . ' = d.' . q($diocesi['id'])
        . ') '
        . 'LEFT JOIN ' . q($tables['parrocchia']) . ' p ON c.' . q($catechesi['parrocchiaId']) . ' = p.' . q($parrocchia['id']) . ' '
        . 'ORDER BY d.' . q($diocesi['descrizione']) . ', p.' . q($parrocchia['descrizione']) . ', c.' . q($catechesi['id']);

    json_response(200, fetch_all($pdo, $sql));
}

$putIdRoutes = [
    ['pattern' => '#^/diocesi/(.+)$#', 'table' => 'diocesi', 'auth' => 'full'],
    ['pattern' => '#^/parrocchie/(.+)$#', 'table' => 'parrocchia', 'auth' => 'full'],
    ['pattern' => '#^/tappe/(.+)$#', 'table' => 'tappe', 'auth' => 'full'],
    ['pattern' => '#^/comunita/(.+)$#', 'table' => 'comunita', 'auth' => 'full'],
    ['pattern' => '#^/passaggi/(.+)$#', 'table' => 'passaggi', 'auth' => 'passaggi-write'],
    ['pattern' => '#^/catechesi/(.+)$#', 'table' => 'catechesi', 'auth' => 'catechesi-write'],
];

if ($method === 'PUT') {
    foreach ($putIdRoutes as $routeDef) {
        if (!preg_match($routeDef['pattern'], $route, $matches)) {
            continue;
        }

        $id = $matches[1];
        if ($routeDef['auth'] === 'full') {
            require_full_access($user);
        }
        if ($routeDef['auth'] === 'passaggi-write') {
            require_write_access($user, 'passaggi');
        }
        if ($routeDef['auth'] === 'catechesi-write') {
            require_write_access($user, 'catechesi');
        }

        $body = read_json_body();
        $setClauses = [];

        if ($routeDef['table'] === 'diocesi') {
            $map = $schema['diocesi'];
            $setClauses = [
                q($map['descrizione']) . ' = ' . to_text($body['descrizione'] ?? null, $pdo),
                q($map['vescovo']) . ' = ' . to_text($body['vescovo'] ?? null, $pdo),
                q($map['telefono']) . ' = ' . to_text($body['telefono'] ?? null, $pdo),
                q($map['email']) . ' = ' . to_text($body['email'] ?? null, $pdo),
            ];
            $sql = 'UPDATE ' . q($schema['tables']['diocesi']) . ' SET ' . implode(', ', $setClauses)
                . ' WHERE ' . q($map['id']) . ' = ' . to_number($id);
        } elseif ($routeDef['table'] === 'parrocchia') {
            $map = $schema['parrocchia'];
            $setClauses = [
                q($map['descrizione']) . ' = ' . to_text($body['descrizione'] ?? null, $pdo),
                q($map['diocesiId']) . ' = ' . to_number($body['diocesiId'] ?? null),
                q($map['parroco']) . ' = ' . to_text($body['parroco'] ?? null, $pdo),
                q($map['telefono']) . ' = ' . to_text($body['telefono'] ?? null, $pdo),
                q($map['email']) . ' = ' . to_text($body['email'] ?? null, $pdo),
            ];
            $sql = 'UPDATE ' . q($schema['tables']['parrocchia']) . ' SET ' . implode(', ', $setClauses)
                . ' WHERE ' . q($map['id']) . ' = ' . to_number($id);
        } elseif ($routeDef['table'] === 'tappe') {
            $map = $schema['tappe'];
            $sql = 'UPDATE ' . q($schema['tables']['tappe']) . ' SET '
                . q($map['descrizione']) . ' = ' . to_text($body['descrizione'] ?? null, $pdo)
                . ' WHERE ' . q($map['id']) . ' = ' . to_number($id);
        } elseif ($routeDef['table'] === 'comunita') {
            $map = $schema['comunita'];
            $setClauses = [
                q($map['comunita']) . ' = ' . to_text($body['comunita'] ?? null, $pdo),
                q($map['numerocatechisti']) . ' = ' . to_number($body['numerocatechisti'] ?? null),
                q($map['NTC']) . ' = ' . to_number($body['NTC'] ?? null),
                q($map['NRF']) . ' = ' . to_number($body['NRF'] ?? null),
                q($map['nata']) . ' = ' . format_access_date($body['nata'] ?? null),
                q($map['dataPassaggio']) . ' = ' . format_access_date($body['dataPassaggio'] ?? null),
                q($map['responsabile']) . ' = ' . to_text($body['responsabile'] ?? null, $pdo),
                q($map['telefono']) . ' = ' . to_text($body['telefono'] ?? null, $pdo),
                q($map['email']) . ' = ' . to_text($body['email'] ?? null, $pdo),
                q($map['collaboratoreZona']) . ' = ' . to_boolean($body['collaboratoreZona'] ?? false),
                q($map['backup']) . ' = ' . to_boolean($body['backup'] ?? false),
                q($map['ostiario']) . ' = ' . to_boolean($body['ostiario'] ?? false),
                q($map['primaComunita']) . ' = ' . to_boolean($body['primaComunita'] ?? false),
                q($map['altrecomunita']) . ' = ' . to_boolean($body['altrecomunita'] ?? false),
                q($map['nomail']) . ' = ' . to_boolean($body['nomail'] ?? false),
                q($map['carcere']) . ' = ' . to_boolean($body['carcere'] ?? false),
                q($map['scrutatio']) . ' = ' . to_boolean($body['scrutatio'] ?? false),
                q($map['pellegrinaggi']) . ' = ' . to_boolean($body['pellegrinaggi'] ?? false),
                q($map['postCresima']) . ' = ' . to_boolean($body['postCresima'] ?? false),
                q($map['seguitaitineranti']) . ' = ' . to_boolean($body['seguitaitineranti'] ?? false),
                q($map['inizioCorsoItineranti']) . ' = ' . to_boolean($body['inizioCorsoItineranti'] ?? false),
                q($map['inizioCorsoResponsabili']) . ' = ' . to_boolean($body['inizioCorsoResponsabili'] ?? false),
                q($map['deveFareAnnuncio']) . ' = ' . to_boolean($body['deveFareAnnuncio'] ?? false),
                q($map['contaPerComunita']) . ' = ' . to_boolean($body['contaPerComunita'] ?? false),
            ];
            $sql = 'UPDATE ' . q($schema['tables']['comunita']) . ' SET ' . implode(', ', $setClauses)
                . ' WHERE ' . q($map['id']) . ' = ' . to_number($id);
        } elseif ($routeDef['table'] === 'passaggi') {
            $map = $schema['passaggi'];
            $setClauses = [
                q($map['tappaId']) . ' = ' . to_number($body['tappaId'] ?? null),
                q($map['diocesiId']) . ' = ' . to_number($body['diocesiId'] ?? null),
                q($map['parrocchiaId']) . ' = ' . to_number($body['parrocchiaId'] ?? null),
                q($map['dataConv']) . ' = ' . to_text($body['dataConv'] ?? null, $pdo),
                q($map['equipe']) . ' = ' . to_text($body['equipe'] ?? null, $pdo),
                q($map['telEquipe']) . ' = ' . to_text($body['telEquipe'] ?? null, $pdo),
                q($map['email']) . ' = ' . to_text($body['email'] ?? null, $pdo),
                q($map['luogo']) . ' = ' . to_text($body['luogo'] ?? null, $pdo),
            ];
            $sql = 'UPDATE ' . q($schema['tables']['passaggi']) . ' SET ' . implode(', ', $setClauses)
                . ' WHERE ' . q($map['id']) . ' = ' . to_number($id);
        } else {
            $map = $schema['catechesi'];
            $setClauses = [
                q($map['diocesiId']) . ' = ' . to_number($body['diocesiId'] ?? null),
                q($map['parrocchiaId']) . ' = ' . to_number($body['parrocchiaId'] ?? null),
                q($map['equipe']) . ' = ' . to_text($body['equipe'] ?? null, $pdo),
                q($map['telEquipe']) . ' = ' . to_text($body['telEquipe'] ?? null, $pdo),
                q($map['email']) . ' = ' . to_text($body['email'] ?? null, $pdo),
                q($map['dataAnnuncio']) . ' = ' . format_access_date($body['dataAnnuncio'] ?? null),
                q($map['dataInizio']) . ' = ' . format_access_date($body['dataInizio'] ?? null),
                q($map['giorni']) . ' = ' . to_text($body['giorni'] ?? null, $pdo),
            ];
            $sql = 'UPDATE ' . q($schema['tables']['catechesi']) . ' SET ' . implode(', ', $setClauses)
                . ' WHERE ' . q($map['id']) . ' = ' . to_number($id);
        }

        try {
            $pdo->exec($sql);
            json_response(200, ['ok' => true]);
        } catch (Throwable $e) {
            json_response(500, ['error' => $e->getMessage()]);
        }
    }
}

if ($method === 'DELETE' && $route === '/passaggi') {
    require_write_access($user, 'passaggi');
    try {
        $pdo->exec('DELETE FROM ' . q($schema['tables']['passaggi']));
        json_response(200, ['ok' => true]);
    } catch (Throwable $e) {
        json_response(500, ['error' => $e->getMessage()]);
    }
}

if ($method === 'DELETE' && $route === '/catechesi') {
    require_write_access($user, 'catechesi');
    try {
        $pdo->exec('DELETE FROM ' . q($schema['tables']['catechesi']));
        json_response(200, ['ok' => true]);
    } catch (Throwable $e) {
        json_response(500, ['error' => $e->getMessage()]);
    }
}

if ($method === 'DELETE') {
    $deleteMap = [
        ['pattern' => '#^/comunita/(.+)$#', 'table' => 'comunita', 'idCol' => $schema['comunita']['id'], 'auth' => 'full'],
        ['pattern' => '#^/diocesi/(.+)$#', 'table' => 'diocesi', 'idCol' => $schema['diocesi']['id'], 'auth' => 'full'],
        ['pattern' => '#^/parrocchie/(.+)$#', 'table' => 'parrocchia', 'idCol' => $schema['parrocchia']['id'], 'auth' => 'full'],
        ['pattern' => '#^/tappe/(.+)$#', 'table' => 'tappe', 'idCol' => $schema['tappe']['id'], 'auth' => 'full'],
        ['pattern' => '#^/passaggi/(.+)$#', 'table' => 'passaggi', 'idCol' => $schema['passaggi']['id'], 'auth' => 'passaggi-write'],
        ['pattern' => '#^/catechesi/(.+)$#', 'table' => 'catechesi', 'idCol' => $schema['catechesi']['id'], 'auth' => 'catechesi-write'],
    ];

    foreach ($deleteMap as $def) {
        if (!preg_match($def['pattern'], $route, $matches)) {
            continue;
        }

        if ($def['auth'] === 'full') {
            require_full_access($user);
        }
        if ($def['auth'] === 'passaggi-write') {
            require_write_access($user, 'passaggi');
        }
        if ($def['auth'] === 'catechesi-write') {
            require_write_access($user, 'catechesi');
        }

        $id = $matches[1];
        $sql = 'DELETE FROM ' . q($schema['tables'][$def['table']]) . ' WHERE ' . q($def['idCol']) . ' = ' . to_number($id);

        try {
            $pdo->exec($sql);
            json_response(200, ['ok' => true]);
        } catch (Throwable $e) {
            json_response(500, ['error' => $e->getMessage()]);
        }
    }
}

if ($method === 'GET' && preg_match('#^/schema/(.+)$#', $route, $matches)) {
    require_full_access($user);
    $tableKey = strtolower(trim((string)$matches[1]));
    if (!isset($schema['tables'][$tableKey])) {
        json_response(400, ['error' => 'Tabella non valida', 'tables' => array_keys($schema['tables'])]);
    }

    $tableName = $schema['tables'][$tableKey];
    $sql = 'SELECT TOP 1 * FROM ' . q($tableName);

    try {
        $rows = fetch_all($pdo, $sql);
        $sample = $rows[0] ?? null;
        $columns = $sample ? array_keys($sample) : [];
        json_response(200, ['table' => $tableName, 'columns' => $columns, 'sample' => $sample]);
    } catch (Throwable $e) {
        json_response(500, ['error' => $e->getMessage()]);
    }
}

json_response(404, ['error' => 'Endpoint non trovato']);
