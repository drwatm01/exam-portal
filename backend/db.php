<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

$host = "sql300.infinityfree.com";
$user = "if0_40207634";
$pass = "MMZqgC0QPN7Om"; // 🔒 Replace with your InfinityFree MySQL password
$dbname = "if0_40207634_exam_portal"; // or whatever your DB name is in cPanel

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
  die(json_encode(["success" => false, "message" => "DB connection failed: " . $conn->connect_error]));
}
?>