<?php
// backend/getData.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once "db.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);

function respond($arr) {
    echo json_encode($arr);
    exit;
}

$conn = getDB();

// --- 1) Role detection: ?detect=CODE ---
if (isset($_GET['detect'])) {
    $code = $_GET['detect'];

    $stmt = $conn->prepare("SELECT role FROM users WHERE code=? LIMIT 1");
    if ($stmt) {
        $stmt->bind_param("s", $code);
        $stmt->execute();
        $stmt->bind_result($role);
        if ($stmt->fetch()) {
            $stmt->close();
            respond(["success" => true, "role" => $role]);
        }
        $stmt->close();
    }

    $stmt2 = $conn->prepare("SELECT examCode FROM exams WHERE examCode=? LIMIT 1");
    if ($stmt2) {
        $stmt2->bind_param("s", $code);
        $stmt2->execute();
        $stmt2->bind_result($examCode);
        if ($stmt2->fetch()) {
            $stmt2->close();
            respond(["success" => true, "role" => "Exam"]);
        }
        $stmt2->close();
    }

    respond(["success" => false, "message" => "Code not found"]);
}

// --- 2) POST login (users table) ---
if (isset($_GET['table']) && $_GET['table'] === "users" && $_SERVER['REQUEST_METHOD'] === "POST") {
    $input = json_decode(file_get_contents("php://input"), true);
    $code = isset($input['code']) ? $input['code'] : "";

    if ($code === "") respond(["success" => false, "message" => "Missing code"]);

    $stmt = $conn->prepare("SELECT id, name, role, code, class_name, arm_name FROM users WHERE code=? LIMIT 1");
    if (!$stmt) respond(["success" => false, "message" => "Query prepare failed"]);
    $stmt->bind_param("s", $code);
    $stmt->execute();
    $res = $stmt->get_result();
    $user = $res->fetch_assoc();
    $stmt->close();

    if ($user) respond(["success" => true, "user" => $user]);
    respond(["success" => false, "message" => "User not found"]);
}

// --- 3) Fetch exams table ---
if (isset($_GET['table']) && $_GET['table'] === "exams") {
    $rows = [];
    $res = $conn->query("SELECT * FROM exams");
    while ($r = $res->fetch_assoc()) $rows[] = $r;
    respond(["success" => true, "data" => $rows]);
}

// --- 4) General table fetch ---
if (isset($_GET['table']) && $_SERVER['REQUEST_METHOD'] === "GET") {
    $table = $_GET['table'];
    $allowed = ['users','exams','classes','class_arms','teacher_exams','scheduled_exams','results','students'];
    if (!in_array($table, $allowed)) respond(["success" => false, "message" => "Table not allowed"]);

    $rows = [];
    $res = $conn->query("SELECT * FROM `$table`");
    while ($r = $res->fetch_assoc()) $rows[] = $r;
    respond(["success" => true, "data" => $rows]);
}

respond(["success" => false, "message" => "Invalid request"]);
?>
