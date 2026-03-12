<?php
require_once 'config.php';

$db = getDB();

$stmt = $db->query("SELECT c.*, COUNT(p.id) as product_count FROM categories c LEFT JOIN products p ON c.id = p.category_id GROUP BY c.id ORDER BY c.name");
$categories = $stmt->fetchAll();

respond(['success' => true, 'categories' => $categories]);
?>
