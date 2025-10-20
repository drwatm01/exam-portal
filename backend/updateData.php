<?php
// backend/updateData.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once "db.php";
$conn = getDB();

$input = json_decode(file_get_contents("php://input"), true);
$table = isset($input['table']) ? $input['table'] : '';
$id = isset($input['id']) ? intval($input['id']) : 0;
$data = isset($input['data']) ? $input['data'] : [];

if (!$table || !$id || empty($data)) {
    echo json_encode(["error" => "Missing parameters"]);
    exit;
}

$updates = [];
foreach ($data as $key => $value) {
    $keySafe = $conn->real_escape_string($key);
    $valSafe = $conn->real_escape_string($value);
    $updates[] = "`$keySafe`='$valSafe'";
}
$sql = "UPDATE `$table` SET " . implode(",", $updates) . " WHERE id=$id";
if ($conn->query($sql)) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["error" => $conn->error]);
}
$conn->close();
?>
