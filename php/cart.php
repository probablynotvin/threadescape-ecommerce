<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? 'get';

switch ($action) {
    case 'get':
        $userId = requireAuth();

        $stmt = $db->prepare("
            SELECT c.id, c.quantity, c.size, c.color,
                   p.id as product_id, p.name, p.image, p.price, p.sale_price, p.stock
            FROM cart c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = ?
        ");
        $stmt->execute([$userId]);
        $items = $stmt->fetchAll();

        $subtotal = 0;
        foreach ($items as &$item) {
            $effectivePrice = $item['sale_price'] ?? $item['price'];
            $item['effective_price'] = $effectivePrice;
            $item['line_total'] = $effectivePrice * $item['quantity'];
            $subtotal += $item['line_total'];
        }

        respond(['success' => true, 'items' => $items, 'subtotal' => $subtotal, 'count' => count($items)]);
        break;

    case 'add':
        $userId = requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);

        $productId = intval($input['product_id'] ?? 0);
        $quantity = intval($input['quantity'] ?? 1);
        $size = sanitize($input['size'] ?? '');
        $color = sanitize($input['color'] ?? '');

        if (!$productId || $quantity < 1) respond(['error' => 'Invalid product or quantity'], 400);

        // Check product exists
        $stmt = $db->prepare("SELECT id, stock FROM products WHERE id = ?");
        $stmt->execute([$productId]);
        $product = $stmt->fetch();
        if (!$product) respond(['error' => 'Product not found'], 404);

        // Check if already in cart (same product, size, color)
        $stmt = $db->prepare("SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?");
        $stmt->execute([$userId, $productId, $size, $color]);
        $existing = $stmt->fetch();

        if ($existing) {
            $newQty = $existing['quantity'] + $quantity;
            $stmt = $db->prepare("UPDATE cart SET quantity = ? WHERE id = ?");
            $stmt->execute([$newQty, $existing['id']]);
        } else {
            $stmt = $db->prepare("INSERT INTO cart (user_id, product_id, quantity, size, color) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$userId, $productId, $quantity, $size, $color]);
        }

        // Return new count
        $stmt = $db->prepare("SELECT COUNT(*) as count FROM cart WHERE user_id = ?");
        $stmt->execute([$userId]);
        $count = $stmt->fetch()['count'];

        respond(['success' => true, 'message' => 'Added to cart.', 'cart_count' => $count]);
        break;

    case 'update':
        $userId = requireAuth();
        if ($method !== 'PUT' && $method !== 'POST') respond(['error' => 'Method not allowed'], 405);

        $cartId = intval($input['cart_id'] ?? 0);
        $quantity = intval($input['quantity'] ?? 1);

        if (!$cartId) respond(['error' => 'Cart item ID required'], 400);

        if ($quantity < 1) {
            $stmt = $db->prepare("DELETE FROM cart WHERE id = ? AND user_id = ?");
            $stmt->execute([$cartId, $userId]);
        } else {
            $stmt = $db->prepare("UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?");
            $stmt->execute([$quantity, $cartId, $userId]);
        }

        respond(['success' => true, 'message' => 'Cart updated.']);
        break;

    case 'remove':
        $userId = requireAuth();

        $cartId = intval($input['cart_id'] ?? $_GET['cart_id'] ?? 0);
        if (!$cartId) respond(['error' => 'Cart item ID required'], 400);

        $stmt = $db->prepare("DELETE FROM cart WHERE id = ? AND user_id = ?");
        $stmt->execute([$cartId, $userId]);

        respond(['success' => true, 'message' => 'Item removed.']);
        break;

    case 'clear':
        $userId = requireAuth();
        $stmt = $db->prepare("DELETE FROM cart WHERE user_id = ?");
        $stmt->execute([$userId]);
        respond(['success' => true, 'message' => 'Cart cleared.']);
        break;

    default:
        respond(['error' => 'Invalid action'], 400);
}
?>
