<?php
require_once 'config.php';

$db = getDB();
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'register':
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);

        $name = sanitize($input['name'] ?? '');
        $email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $input['password'] ?? '';
        $phone = sanitize($input['phone'] ?? '');

        if (!$name || !$email || strlen($password) < 6) {
            respond(['error' => 'Invalid input. Name, valid email, and password (min 6 chars) required.'], 400);
        }

        // Check existing
        $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            respond(['error' => 'Email already registered.'], 409);
        }

        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $db->prepare("INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)");
        $stmt->execute([$name, $email, $hashedPassword, $phone]);
        $userId = $db->lastInsertId();

        $_SESSION['user_id'] = $userId;
        $_SESSION['name'] = $name;
        $_SESSION['email'] = $email;
        $_SESSION['role'] = 'customer';

        respond(['success' => true, 'user' => ['id' => $userId, 'name' => $name, 'email' => $email, 'role' => 'customer']]);
        break;

    case 'login':
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);

        $email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $input['password'] ?? '';

        if (!$email || !$password) {
            respond(['error' => 'Email and password required.'], 400);
        }

        $stmt = $db->prepare("SELECT id, name, email, password, role FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            respond(['error' => 'Invalid email or password.'], 401);
        }

        $_SESSION['user_id'] = $user['id'];
        $_SESSION['name'] = $user['name'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['role'] = $user['role'];

        respond(['success' => true, 'user' => [
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role']
        ]]);
        break;

    case 'logout':
        session_destroy();
        respond(['success' => true, 'message' => 'Logged out successfully.']);
        break;

    case 'check':
        if (isset($_SESSION['user_id'])) {
            respond(['logged_in' => true, 'user' => [
                'id' => $_SESSION['user_id'],
                'name' => $_SESSION['name'],
                'email' => $_SESSION['email'],
                'role' => $_SESSION['role']
            ]]);
        } else {
            respond(['logged_in' => false]);
        }
        break;

    default:
        respond(['error' => 'Invalid action'], 400);
}
?>
