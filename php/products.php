<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? 'list';
$id = intval($_GET['id'] ?? 0);

switch ($action) {
    case 'list':
        $where = [];
        $params = [];

        if (!empty($_GET['category'])) {
            $where[] = "c.slug = ?";
            $params[] = sanitize($_GET['category']);
        }
        if (!empty($_GET['featured'])) {
            $where[] = "p.is_featured = 1";
        }
        if (!empty($_GET['trending'])) {
            $where[] = "p.is_trending = 1";
        }
        if (!empty($_GET['search'])) {
            $where[] = "p.name LIKE ?";
            $params[] = '%' . sanitize($_GET['search']) . '%';
        }

        $whereSQL = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $sort = match($_GET['sort'] ?? 'newest') {
            'price_asc' => 'p.price ASC',
            'price_desc' => 'p.price DESC',
            'name_asc' => 'p.name ASC',
            default => 'p.created_at DESC'
        };

        $limit = intval($_GET['limit'] ?? 100);
        $offset = intval($_GET['offset'] ?? 0);

        $stmt = $db->prepare("
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM products p
            JOIN categories c ON p.category_id = c.id
            $whereSQL
            ORDER BY $sort
            LIMIT ? OFFSET ?
        ");
        $params[] = $limit;
        $params[] = $offset;
        $stmt->execute($params);
        $products = $stmt->fetchAll();

        // Parse JSON fields
        foreach ($products as &$p) {
            $p['sizes'] = json_decode($p['sizes'], true) ?? [];
            $p['colors'] = json_decode($p['colors'], true) ?? [];
        }

        respond(['success' => true, 'products' => $products]);
        break;

    case 'single':
        if (!$id) respond(['error' => 'Product ID required'], 400);

        $stmt = $db->prepare("
            SELECT p.*, c.name as category_name, c.slug as category_slug
            FROM products p
            JOIN categories c ON p.category_id = c.id
            WHERE p.id = ?
        ");
        $stmt->execute([$id]);
        $product = $stmt->fetch();

        if (!$product) respond(['error' => 'Product not found'], 404);

        $product['sizes'] = json_decode($product['sizes'], true) ?? [];
        $product['colors'] = json_decode($product['colors'], true) ?? [];

        respond(['success' => true, 'product' => $product]);
        break;

    case 'create':
        requireAdmin();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);

        $name = sanitize($input['name'] ?? '');
        $categoryId = intval($input['category_id'] ?? 0);
        $price = floatval($input['price'] ?? 0);
        $description = sanitize($input['description'] ?? '');
        $salePrice = !empty($input['sale_price']) ? floatval($input['sale_price']) : null;
        $sizes = json_encode($input['sizes'] ?? []);
        $colors = json_encode($input['colors'] ?? []);
        $image = sanitize($input['image'] ?? '');
        $stock = intval($input['stock'] ?? 0);
        $isFeatured = intval($input['is_featured'] ?? 0);
        $isTrending = intval($input['is_trending'] ?? 0);

        if (!$name || !$categoryId || $price <= 0) {
            respond(['error' => 'Name, category, and price are required'], 400);
        }

        $slug = strtolower(preg_replace('/[^a-z0-9]+/', '-', $name)) . '-' . time();

        $stmt = $db->prepare("INSERT INTO products (category_id, name, slug, description, price, sale_price, sizes, colors, image, stock, is_featured, is_trending) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([$categoryId, $name, $slug, $description, $price, $salePrice, $sizes, $colors, $image, $stock, $isFeatured, $isTrending]);

        respond(['success' => true, 'id' => $db->lastInsertId(), 'message' => 'Product created.']);
        break;

    case 'update':
        requireAdmin();
        if ($method !== 'PUT' && $method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        if (!$id) respond(['error' => 'Product ID required'], 400);

        $fields = [];
        $params = [];
        $allowed = ['name','description','price','sale_price','stock','is_featured','is_trending','image','category_id'];

        foreach ($allowed as $field) {
            if (isset($input[$field])) {
                $fields[] = "$field = ?";
                $params[] = $field === 'name' || $field === 'description' || $field === 'image'
                    ? sanitize($input[$field])
                    : $input[$field];
            }
        }

        if (isset($input['sizes'])) { $fields[] = "sizes = ?"; $params[] = json_encode($input['sizes']); }
        if (isset($input['colors'])) { $fields[] = "colors = ?"; $params[] = json_encode($input['colors']); }

        if (empty($fields)) respond(['error' => 'No fields to update'], 400);

        $params[] = $id;
        $stmt = $db->prepare("UPDATE products SET " . implode(', ', $fields) . " WHERE id = ?");
        $stmt->execute($params);

        respond(['success' => true, 'message' => 'Product updated.']);
        break;

    case 'delete':
        requireAdmin();
        if ($method !== 'DELETE' && $method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        if (!$id) respond(['error' => 'Product ID required'], 400);

        $stmt = $db->prepare("DELETE FROM products WHERE id = ?");
        $stmt->execute([$id]);

        respond(['success' => true, 'message' => 'Product deleted.']);
        break;

    default:
        respond(['error' => 'Invalid action'], 400);
}
?>
