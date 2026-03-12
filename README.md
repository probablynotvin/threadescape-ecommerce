# 🧵 ThreadEscape — eCommerce Clothing Store

A full-stack eCommerce web application for an online clothing store built with PHP, AngularJS, Bootstrap 5, and MySQL.

**Theme:** Pastel Maroon (`#8B3A3A` primary, `#F8F4F4` background)
**Stack:** PHP 7.4+, AngularJS 1.8, Bootstrap 5.3, MySQL 8+

---

## 📁 Project Structure

```
threadescape/
├── index.html               # Main SPA shell
├── .htaccess                # Apache URL rewriting
├── database.sql             # DB schema + seed data
├── css/
│   └── style.css            # Full custom stylesheet
├── js/
│   └── app.js               # AngularJS app (all controllers, services, routes)
├── php/
│   ├── config.php           # DB connection + helpers
│   ├── auth.php             # Login / Register / Logout / Check
│   ├── products.php         # CRUD for products
│   ├── categories.php       # List categories
│   ├── cart.php             # Cart operations
│   ├── orders.php           # Place + manage orders
│   └── newsletter.php       # Email subscription
└── views/
    ├── home.html            # Hero, categories, featured, trending, newsletter
    ├── shop.html            # Product listing + filters + sort
    ├── product.html         # Product detail page
    ├── cart.html            # Cart with quantity controls
    ├── checkout.html        # Shipping form + order summary
    ├── order-success.html   # Post-order confirmation
    ├── auth.html            # Login + Register (tabbed)
    ├── account.html         # User orders / profile
    └── admin/
        ├── dashboard.html   # Stats + recent orders
        ├── products.html    # Manage products (CRUD)
        └── orders.html      # View/update order statuses
```

---

## ⚙️ Setup Instructions

### 1. Requirements
- PHP 7.4+ with PDO & PDO_MySQL
- MySQL 8.0+
- Apache with `mod_rewrite` enabled

### 2. Database Setup
```bash
mysql -u root -p < database.sql
```
Or paste `database.sql` into phpMyAdmin.

### 3. Configure Database
Edit `php/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'your_mysql_user');
define('DB_PASS', 'your_mysql_password');
define('DB_NAME', 'threadescape');
```

### 4. Place Files
Copy the `threadescape/` folder into your web root:
- **XAMPP:** `C:/xampp/htdocs/threadescape/`
- **WAMP:** `C:/wamp/www/threadescape/`
- **Linux:** `/var/www/html/threadescape/`

### 5. Enable mod_rewrite (Apache)
```apache
# In httpd.conf or VirtualHost:
AllowOverride All
```

### 6. Access the App
- **Store:** `http://localhost/threadescape/`
- **Admin:** `http://localhost/threadescape/#/admin`

---

## 🔐 Default Credentials

| Role  | Email                        | Password   |
|-------|------------------------------|------------|
| Admin | admin@threadescape.com       | password   |

> Admin password in DB is bcrypt-hashed. The hash in the seed file corresponds to "password". Change it after setup!

---

## 🗃️ Database Tables

| Table         | Description                          |
|---------------|--------------------------------------|
| `users`       | Customers and admins                 |
| `categories`  | Tees, Hoodies, Pants, Shorts         |
| `products`    | All product data with JSON sizes/colors |
| `cart`        | Active cart items per user           |
| `orders`      | Order records with shipping info     |
| `order_items` | Individual products per order        |
| `newsletter`  | Email subscriber list                |

---

## 🌐 Pages & Features

### Customer-Facing
- **Home** — Hero banner, category grid, featured products, trending section, promo banner, newsletter signup, trust badges, footer
- **Shop** — Product grid, sidebar filters (category, search, sort), quick-add to cart
- **Product Detail** — Image, description, size selector, color swatches, quantity picker, add to cart
- **Cart** — Item list with quantity controls, remove items, subtotal + shipping + total
- **Checkout** — Shipping form with validation, order summary sidebar, COD payment
- **Order Success** — Confirmation with order details
- **Login/Register** — Tabbed auth form with validation
- **My Account** — Order history

### Admin Panel
- **Dashboard** — Stats cards (products, orders, revenue), recent orders table
- **Products** — Full CRUD: create, view, edit, delete products with inline form
- **Orders** — View all orders, update status (pending → processing → shipped → delivered → cancelled)

---

## 🔒 Security Features
- Passwords hashed with `PASSWORD_BCRYPT`
- PDO prepared statements (prevents SQL injection)
- Input sanitization with `htmlspecialchars`
- Session-based authentication
- Role-based access (customer / admin)
- Email validation with `FILTER_VALIDATE_EMAIL`

---

## 🎨 Color Palette

| Variable     | Hex       | Usage              |
|--------------|-----------|--------------------|
| `--primary`  | `#8B3A3A` | Buttons, accents   |
| `--secondary`| `#A45C5C` | Hover states       |
| `--accent`   | `#C98B8B` | Highlights, badges |
| `--bg`       | `#F8F4F4` | Page background    |
| `--text`     | `#2C2C2C` | Body text          |

---

## 📦 Seed Data Included
- 4 categories (Tees, Hoodies, Pants, Shorts)
- 13 products with realistic names, descriptions, prices
- 1 admin user

---

*ThreadEscape — Wear Your Escape.*
