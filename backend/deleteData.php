<?php
// backend/deleteData.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once "db.php";
$conn = getDB();

$input = json_decode(file_get_contents("php://input"), true);
$table = isset($input['table']) ? $input['table'] : '';
$id = isset($input['id']) ? intval($input['id']) : 0;

if (!$table || !$id) {
    echo json_encode(["error" => "Missing parameters"]);
    exit;
}

$tableSafe = $conn->real_escape_string($table);
$sql = "DELETE FROM `$tableSafe` WHERE id=$id";
if ($conn->query($sql)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["error" => $conn->error]);
}

$conn->close();
?>
