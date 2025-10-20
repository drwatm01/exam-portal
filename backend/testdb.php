<?php
require_once "db.php";
$conn = getDB();
echo "Connected OK to MySQL!";
$conn->close();
?>