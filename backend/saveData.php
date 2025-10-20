<?php
// backend/saveData.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");


require_once "db.php";
$conn = getDB();

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['table'])) {
    echo json_encode(["success" => false, "message" => "Missing table or data"]);
    exit;
}

$table = $conn->real_escape_string($input['table']);

if ($table === 'students') {
    $name = $conn->real_escape_string($input['name']);
    $class = $conn->real_escape_string($input['class']);
    $arm = $conn->real_escape_string($input['arm']);
    $examCode = $conn->real_escape_string($input['examCode']);

    $sql = "INSERT INTO users (name, role, code, class_name, arm_name, created_at)
            VALUES ('$name', 'student', '$examCode', '$class', '$arm', NOW())";

    if ($conn->query($sql)) {
        $id = $conn->insert_id;
        echo json_encode(["success" => true, "user" => [
            "id" => $id, "name" => $name, "role" => "student",
            "code" => $examCode, "class_name" => $class, "arm_name" => $arm
        ]]);
    } else {
        echo json_encode(["success" => false, "message" => $conn->error]);
    }
    exit;
}

echo json_encode(["success" => false, "message" => "Unsupported table"]);
$conn->close();
?>
