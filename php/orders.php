<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? 'list';
$id = intval($_GET['id'] ?? 0);

switch ($action) {
    case 'place':
        $userId = requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);

        // Get cart items
        $stmt = $db->prepare("
            SELECT c.quantity, c.size, c.color,
                   p.id as product_id, p.name, p.price, p.sale_price, p.stock
            FROM cart c
            JOIN products p ON c.product_id = p.id
            WHERE c.user_id = ?
        ");
        $stmt->execute([$userId]);
        $cartItems = $stmt->fetchAll();

        if (empty($cartItems)) respond(['error' => 'Cart is empty'], 400);

        // Validate shipping info
        $required = ['name','email','phone','address','city','state','zip','country'];
        $shipping = [];
        foreach ($required as $field) {
            $val = sanitize($input[$field] ?? '');
            if (!$val) respond(['error' => "Shipping field '$field' is required"], 400);
            $shipping[$field] = $val;
        }

        if (!filter_var($shipping['email'], FILTER_VALIDATE_EMAIL)) {
            respond(['error' => 'Invalid email address'], 400);
        }

        // Calculate total
        $total = 0;
        foreach ($cartItems as $item) {
            $price = $item['sale_price'] ?? $item['price'];
            $total += $price * $item['quantity'];
        }

        // Create order
        $stmt = $db->prepare("
            INSERT INTO orders (user_id, total_amount, shipping_name, shipping_email, shipping_phone,
                shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country, notes)
            VALUES (?,?,?,?,?,?,?,?,?,?,?)
        ");
        $stmt->execute([
            $userId, $total,
            $shipping['name'], $shipping['email'], $shipping['phone'],
            $shipping['address'], $shipping['city'], $shipping['state'], $shipping['zip'], $shipping['country'],
            sanitize($input['notes'] ?? '')
        ]);
        $orderId = $db->lastInsertId();

        // Insert order items
        $stmt = $db->prepare("INSERT INTO order_items (order_id, product_id, quantity, price, size, color) VALUES (?,?,?,?,?,?)");
        foreach ($cartItems as $item) {
            $price = $item['sale_price'] ?? $item['price'];
            $stmt->execute([$orderId, $item['product_id'], $item['quantity'], $price, $item['size'], $item['color']]);
        }

        // Clear cart
        $stmt = $db->prepare("DELETE FROM cart WHERE user_id = ?");
        $stmt->execute([$userId]);

        respond(['success' => true, 'order_id' => $orderId, 'total' => $total, 'message' => 'Order placed successfully!']);
        break;

    case 'list':
        $userId = requireAuth();

        $stmt = $db->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        $orders = $stmt->fetchAll();

        respond(['success' => true, 'orders' => $orders]);
        break;

    case 'single':
        $userId = requireAuth();
        if (!$id) respond(['error' => 'Order ID required'], 400);

        $stmt = $db->prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?");
        $stmt->execute([$id, $userId]);
        $order = $stmt->fetch();

        if (!$order) respond(['error' => 'Order not found'], 404);

        $stmt = $db->prepare("
            SELECT oi.*, p.name, p.image
            FROM order_items oi
            LEFT JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        ");
        $stmt->execute([$id]);
        $order['items'] = $stmt->fetchAll();

        respond(['success' => true, 'order' => $order]);
        break;

    // Admin: list all orders
    case 'admin_list':
        requireAdmin();

        $stmt = $db->query("
            SELECT o.*, u.name as customer_name, u.email as customer_email
            FROM orders o
            JOIN users u ON o.user_id = u.id
            ORDER BY o.created_at DESC
        ");
        $orders = $stmt->fetchAll();

        respond(['success' => true, 'orders' => $orders]);
        break;

    case 'update_status':
        requireAdmin();

        $orderId = intval($input['order_id'] ?? 0);
        $status = sanitize($input['status'] ?? '');
        $validStatuses = ['pending','processing','shipped','delivered','cancelled'];

        if (!$orderId || !in_array($status, $validStatuses)) {
            respond(['error' => 'Invalid order ID or status'], 400);
        }

        $stmt = $db->prepare("UPDATE orders SET status = ? WHERE id = ?");
        $stmt->execute([$status, $orderId]);

        respond(['success' => true, 'message' => 'Order status updated.']);
        break;

    default:
        respond(['error' => 'Invalid action'], 400);
}
?>
