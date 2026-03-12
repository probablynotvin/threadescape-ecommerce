-- ThreadEscape Database Schema
-- Run this file to set up the database

CREATE DATABASE IF NOT EXISTS threadescape CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE threadescape;

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    sale_price DECIMAL(10,2) DEFAULT NULL,
    sizes JSON,
    colors JSON,
    image VARCHAR(255),
    stock INT DEFAULT 0,
    is_featured TINYINT(1) DEFAULT 0,
    is_trending TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip VARCHAR(20),
    country VARCHAR(100) DEFAULT 'Philippines',
    role ENUM('customer','admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Cart Table
CREATE TABLE IF NOT EXISTS cart (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    size VARCHAR(10),
    color VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
    shipping_name VARCHAR(150),
    shipping_email VARCHAR(150),
    shipping_phone VARCHAR(20),
    shipping_address TEXT,
    shipping_city VARCHAR(100),
    shipping_state VARCHAR(100),
    shipping_zip VARCHAR(20),
    shipping_country VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    size VARCHAR(10),
    color VARCHAR(50),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);

-- Newsletter Subscribers
CREATE TABLE IF NOT EXISTS newsletter (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================
-- SEED DATA
-- =====================

INSERT INTO categories (name, slug, description, image) VALUES
('Tees', 'tees', 'Classic and graphic tees for everyday wear', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'),
('Hoodies', 'hoodies', 'Cozy hoodies for cool weather', 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=400'),
('Pants', 'pants', 'Comfortable pants for any occasion', 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e7a?w=400'),
('Shorts', 'shorts', 'Casual shorts for warm days', 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=400');

INSERT INTO products (category_id, name, slug, description, price, sale_price, sizes, colors, image, stock, is_featured, is_trending) VALUES
(1, 'Classic White Tee', 'classic-white-tee', 'A timeless essential, our Classic White Tee is crafted from 100% premium cotton. Soft, breathable, and built to last.', 599.00, NULL, '["XS","S","M","L","XL","XXL"]', '["White","Black","Gray"]', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600', 50, 1, 0),
(1, 'Vintage Fade Graphic Tee', 'vintage-fade-graphic-tee', 'Distressed vintage print on a relaxed-fit tee. Worn-in softness from day one.', 799.00, 649.00, '["S","M","L","XL"]', '["Washed Black","Sand","Faded Red"]', 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600', 35, 1, 1),
(1, 'Oversized Drop Shoulder Tee', 'oversized-drop-shoulder-tee', 'The perfect oversized silhouette. Drop shoulder design for that effortless streetwear look.', 699.00, NULL, '["S","M","L","XL","XXL"]', '["Black","Cream","Dusty Rose"]', 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600', 42, 0, 1),
(1, 'Striped Pocket Tee', 'striped-pocket-tee', 'Clean horizontal stripes with a chest pocket detail. A modern take on a classic.', 649.00, NULL, '["XS","S","M","L","XL"]', '["Navy/White","Black/White","Maroon/White"]', 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600', 28, 0, 0),
(2, 'Essential Pullover Hoodie', 'essential-pullover-hoodie', 'Our signature heavyweight hoodie. Thick fleece lining, kangaroo pocket, and adjustable drawcord.', 1499.00, NULL, '["XS","S","M","L","XL","XXL"]', '["Charcoal","Black","Maroon","Cream"]', 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600', 30, 1, 1),
(2, 'Zip-Up Tech Hoodie', 'zip-up-tech-hoodie', 'Sleek zip-up hoodie with side pockets and a modern athletic cut. Lightweight yet warm.', 1699.00, 1399.00, '["S","M","L","XL","XXL"]', '["Black","Gray","Navy"]', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', 22, 1, 0),
(2, 'Vintage Wash Hoodie', 'vintage-wash-hoodie', 'Pre-washed for an authentic worn look. Garment-dyed for rich, unique color tones.', 1599.00, NULL, '["S","M","L","XL"]', '["Washed Maroon","Washed Olive","Washed Black"]', 'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=600', 18, 0, 1),
(3, 'Relaxed Chino Pants', 'relaxed-chino-pants', 'Tailored yet relaxed. These chinos feature a mid-rise fit and tapered leg in stretch-cotton fabric.', 1299.00, NULL, '["28","30","32","34","36"]', '["Beige","Olive","Black","Navy"]', 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e7a?w=600', 25, 1, 0),
(3, 'Cargo Track Pants', 'cargo-track-pants', 'Utility-inspired track pants with zip ankles and side cargo pockets. Function meets style.', 1199.00, 999.00, '["S","M","L","XL","XXL"]', '["Black","Charcoal","Olive"]', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600', 20, 0, 1),
(3, 'Slim Fit Joggers', 'slim-fit-joggers', 'Tapered joggers in a premium French terry fabric. Ribbed cuffs and elastic waistband.', 999.00, NULL, '["XS","S","M","L","XL"]', '["Black","Gray","Maroon","Navy"]', 'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=600', 38, 1, 1),
(4, 'Woven Cargo Shorts', 'woven-cargo-shorts', 'Multi-pocket cargo shorts in a durable ripstop fabric. Adjustable waist, relaxed fit.', 899.00, NULL, '["S","M","L","XL","XXL"]', '["Khaki","Black","Olive","Navy"]', 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=600', 32, 1, 0),
(4, 'French Terry Sweat Shorts', 'french-terry-sweat-shorts', 'Premium French terry shorts with an elastic waistband and drawcord. Ultimate comfort.', 799.00, 649.00, '["XS","S","M","L","XL"]', '["Gray","Black","Maroon","Cream"]', 'https://images.unsplash.com/photo-1562886877-082e9b4a7d9f?w=600', 45, 0, 1),
(4, 'Linen Blend Shorts', 'linen-blend-shorts', 'Breathable linen-cotton blend. Perfect for warm days. Side pockets and button closure.', 849.00, NULL, '["S","M","L","XL"]', '["White","Sand","Light Blue","Pale Green"]', 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=600', 27, 0, 0);

-- Admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('ThreadEscape Admin', 'admin@threadescape.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
