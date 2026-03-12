<?php
require_once 'config.php';

$db = getDB();
$input = json_decode(file_get_contents('php://input'), true) ?? [];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(['error' => 'Method not allowed'], 405);

$email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
if (!$email) respond(['error' => 'Valid email required'], 400);

$stmt = $db->prepare("SELECT id FROM newsletter WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    respond(['success' => true, 'message' => 'You are already subscribed!']);
}

$stmt = $db->prepare("INSERT INTO newsletter (email) VALUES (?)");
$stmt->execute([$email]);

respond(['success' => true, 'message' => 'Thank you for subscribing!']);
?>
