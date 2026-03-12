// ThreadEscape - Single File AngularJS Application
'use strict';

angular.module('threadEscapeApp', ['ngRoute'])

// ===================== ROUTING =====================
.config(['$routeProvider', '$locationProvider', function($routeProvider) {
    $routeProvider
        .when('/', { templateUrl: 'views/home.html', controller: 'HomeCtrl' })
        .when('/shop', { templateUrl: 'views/shop.html', controller: 'ShopCtrl' })
        .when('/shop/:category', { templateUrl: 'views/shop.html', controller: 'ShopCtrl' })
        .when('/product/:id', { templateUrl: 'views/product.html', controller: 'ProductCtrl' })
        .when('/cart', { templateUrl: 'views/cart.html', controller: 'CartCtrl' })
        .when('/checkout', { templateUrl: 'views/checkout.html', controller: 'CheckoutCtrl' })
        .when('/order-success/:id', { templateUrl: 'views/order-success.html', controller: 'OrderSuccessCtrl' })
        .when('/login', { templateUrl: 'views/auth.html', controller: 'AuthCtrl' })
        .when('/register', { templateUrl: 'views/auth.html', controller: 'AuthCtrl' })
        .when('/account', { templateUrl: 'views/account.html', controller: 'AccountCtrl' })
        .when('/admin', { templateUrl: 'views/admin/dashboard.html', controller: 'AdminDashCtrl' })
        .when('/admin/products', { templateUrl: 'views/admin/products.html', controller: 'AdminProductsCtrl' })
        .when('/admin/orders', { templateUrl: 'views/admin/orders.html', controller: 'AdminOrdersCtrl' })
        .otherwise({ redirectTo: '/' });
}])

// ===================== API SERVICE =====================
.service('ApiService', ['$http', function($http) {
    const base = 'php/';

    this.get    = (endpoint, params) => $http.get(base + endpoint, { params });
    this.post   = (endpoint, data)   => $http.post(base + endpoint, data);
    this.put    = (endpoint, data)   => $http.put(base + endpoint, data);
    this.delete = (endpoint, params) => $http.delete(base + endpoint, { params });

    // Auth
    this.checkAuth = ()     => $http.get(base + 'auth.php?action=check');
    this.login     = (data) => $http.post(base + 'auth.php?action=login', data);
    this.register  = (data) => $http.post(base + 'auth.php?action=register', data);
    this.logout    = ()     => $http.get(base + 'auth.php?action=logout');

    // Products
    this.getProducts   = (params) => $http.get(base + 'products.php?action=list', { params });
    this.getProduct    = (id)     => $http.get(base + `products.php?action=single&id=${id}`);
    this.createProduct = (data)   => $http.post(base + 'products.php?action=create', data);
    this.updateProduct = (id, data) => $http.put(base + `products.php?action=update&id=${id}`, data);
    this.deleteProduct = (id)     => $http.delete(base + `products.php?action=delete&id=${id}`);

    // Categories
    this.getCategories = () => $http.get(base + 'categories.php');

    // Cart
    this.getCart       = ()       => $http.get(base + 'cart.php?action=get');
    this.addToCart     = (data)   => $http.post(base + 'cart.php?action=add', data);
    this.updateCart    = (data)   => $http.post(base + 'cart.php?action=update', data);
    this.removeFromCart = (cartId) => $http.post(base + 'cart.php?action=remove', { cart_id: cartId });
    this.clearCart     = ()       => $http.get(base + 'cart.php?action=clear');

    // Orders
    this.placeOrder        = (data) => $http.post(base + 'orders.php?action=place', data);
    this.getOrders         = ()     => $http.get(base + 'orders.php?action=list');
    this.getOrder          = (id)   => $http.get(base + `orders.php?action=single&id=${id}`);
    this.getAdminOrders    = ()     => $http.get(base + 'orders.php?action=admin_list');
    this.updateOrderStatus = (data) => $http.post(base + 'orders.php?action=update_status', data);

    // Newsletter
    this.subscribe = (data) => $http.post(base + 'newsletter.php', data);
}])

// ===================== AUTH SERVICE =====================
.service('AuthService', ['$rootScope', 'ApiService', function($rootScope, ApiService) {
    const self = this;
    this.user = null;

    this.checkAuth = function() {
        ApiService.checkAuth().then(res => {
            self.user = res.data.logged_in ? res.data.user : null;
            $rootScope.currentUser = self.user;
            $rootScope.$apply();
        }).catch(() => {});
    };

    this.isLoggedIn = () => !!self.user;
    this.isAdmin    = () => self.user && self.user.role === 'admin';

    this.login = function(email, password) {
        return ApiService.login({ email, password }).then(res => {
            self.user = res.data.user;
            $rootScope.currentUser = res.data.user;
            return res;
        });
    };

    this.register = function(data) {
        return ApiService.register(data).then(res => {
            self.user = res.data.user;
            $rootScope.currentUser = res.data.user;
            return res;
        });
    };

    this.logout = function() {
        return ApiService.logout().then(() => {
            self.user = null;
            $rootScope.currentUser = null;
        });
    };
}])

// ===================== CART SERVICE =====================
.service('CartService', ['$rootScope', 'ApiService', 'AuthService', function($rootScope, ApiService, AuthService) {
    const self = this;
    $rootScope.cartCount = 0;

    this.refreshCount = function() {
        if (!AuthService.isLoggedIn()) return;
        ApiService.getCart().then(res => {
            $rootScope.cartCount = res.data.count || 0;
            $rootScope.$apply();
        }).catch(() => {});
    };

    this.addToCart = function(productId, quantity, size, color) {
        return ApiService.addToCart({ product_id: productId, quantity, size, color }).then(res => {
            $rootScope.cartCount = res.data.cart_count || 0;
            return res;
        });
    };
}])

// ===================== TOAST SERVICE =====================
.service('Toast', ['$rootScope', '$timeout', function($rootScope, $timeout) {
    $rootScope.toasts = [];
    const self = this;

    this.show = function(message, type = 'info', duration = 3500) {
        const toast = { message, type, id: Date.now() };
        $rootScope.toasts.push(toast);
        $timeout(() => {
            const idx = $rootScope.toasts.findIndex(t => t.id === toast.id);
            if (idx > -1) $rootScope.toasts.splice(idx, 1);
        }, duration);
    };

    this.success = (msg) => self.show(msg, 'success');
    this.error   = (msg) => self.show(msg, 'error');
    this.warning = (msg) => self.show(msg, 'warning');

    this.dismiss = function(id) {
        const idx = $rootScope.toasts.findIndex(t => t.id === id);
        if (idx > -1) $rootScope.toasts.splice(idx, 1);
    };
}])

// ===================== FILTERS =====================
.filter('currency_ph', function() {
    return function(value) {
        if (!value) return '₱0.00';
        return '₱' + parseFloat(value).toLocaleString('en-PH', { minimumFractionDigits: 2 });
    };
})

.filter('discount_pct', function() {
    return function(original, sale) {
        if (!original || !sale) return '';
        return Math.round((1 - sale / original) * 100) + '% OFF';
    };
})

// ===================== MAIN APP CONTROLLER =====================
.controller('AppCtrl', ['$scope', '$rootScope', '$location', '$timeout', 'AuthService', 'CartService', 'Toast', 'ApiService',
function($scope, $rootScope, $location, $timeout, AuthService, CartService, Toast, ApiService) {

    $rootScope.loading = true;
    AuthService.checkAuth();
    $timeout(() => { $rootScope.loading = false; }, 600);

    $scope.navigate = (path) => $location.path(path);

    $scope.logout = function() {
        AuthService.logout().then(() => {
            $rootScope.cartCount = 0;
            Toast.success('Logged out successfully.');
            $location.path('/');
        });
    };

    $scope.isActive = function(path) {
        return $location.path() === path || $location.path().startsWith(path + '/');
    };

    $scope.isAdminPage = () => $location.path().startsWith('/admin');

    $scope.$watch(() => AuthService.isLoggedIn(), (val) => {
        if (val) CartService.refreshCount();
    });

    // Expose Toast.dismiss to templates (Toast is a service, not on $scope)
    $scope.dismissToast = (id) => Toast.dismiss(id);

    // Footer newsletter subscribe
    $scope.footerEmail      = '';
    $scope.footerSubscribed = false;
    $scope.subscribeFooter  = function() {
        if (!$scope.footerEmail) return;
        ApiService.subscribe({ email: $scope.footerEmail }).then(res => {
            Toast.success(res.data.message || 'Subscribed!');
            $scope.footerEmail      = '';
            $scope.footerSubscribed = true;
        }).catch(() => Toast.error('Subscription failed. Try again.'));
    };

    $rootScope.formatPrice = (price) =>
        '₱' + parseFloat(price).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}])

// ===================== HOME CONTROLLER =====================
.controller('HomeCtrl', ['$scope', 'ApiService', 'CartService', 'Toast', '$location',
function($scope, ApiService, CartService, Toast, $location) {
    $scope.featuredProducts  = [];
    $scope.trendingProducts  = [];
    $scope.categories        = [];
    $scope.newsletter        = { email: '' };
    $scope.newsletterSuccess = false;

    ApiService.getCategories().then(res => { $scope.categories = res.data.categories || []; });
    ApiService.getProducts({ featured: 1, limit: 4 }).then(res => { $scope.featuredProducts = res.data.products || []; });
    ApiService.getProducts({ trending: 1, limit: 4 }).then(res => { $scope.trendingProducts = res.data.products || []; });

    $scope.quickAddToCart = function(product) {
        CartService.addToCart(product.id, 1, '', '')
            .then(() => Toast.success(`${product.name} added to cart!`))
            .catch(() => Toast.error('Please login to add to cart.'));
    };

    $scope.subscribeNewsletter = function() {
        if (!$scope.newsletter.email) return;
        ApiService.subscribe({ email: $scope.newsletter.email }).then(res => {
            Toast.success(res.data.message || 'Subscribed!');
            $scope.newsletter.email = '';
            $scope.newsletterSuccess = true;
        }).catch(() => Toast.error('Subscription failed. Try again.'));
    };

    $scope.shopCategory = (slug) => $location.path('/shop/' + slug);
}])

// ===================== SHOP CONTROLLER =====================
.controller('ShopCtrl', ['$scope', '$routeParams', '$location', 'ApiService', 'CartService', 'Toast',
function($scope, $routeParams, $location, ApiService, CartService, Toast) {
    $scope.products        = [];
    $scope.categories      = [];
    $scope.loading         = true;
    $scope.activeCategory  = $routeParams.category || 'all';
    $scope.sortBy          = 'newest';
    $scope.searchQuery     = '';

    ApiService.getCategories().then(res => { $scope.categories = res.data.categories || []; });

    $scope.loadProducts = function() {
        $scope.loading = true;
        const params = { sort: $scope.sortBy };
        if ($scope.activeCategory !== 'all') params.category = $scope.activeCategory;
        if ($scope.searchQuery) params.search = $scope.searchQuery;

        ApiService.getProducts(params).then(res => {
            $scope.products = res.data.products || [];
            $scope.loading = false;
        }).catch(() => { $scope.loading = false; });
    };

    $scope.filterByCategory = function(slug) {
        $scope.activeCategory = slug;
        $scope.loadProducts();
        $location.path(slug !== 'all' ? '/shop/' + slug : '/shop');
    };

    $scope.goToProduct = function(id) {
        $location.path('/product/' + id);
    };

    $scope.quickAddToCart = function(product) {
        CartService.addToCart(product.id, 1, '', '')
            .then(() => Toast.success(`${product.name} added to cart!`))
            .catch(() => Toast.error('Please login to add to cart.'));
    };

    $scope.loadProducts();
}])

// ===================== PRODUCT CONTROLLER =====================
.controller('ProductCtrl', ['$scope', '$routeParams', '$location', 'ApiService', 'CartService', 'Toast',
function($scope, $routeParams, $location, ApiService, CartService, Toast) {
    $scope.product       = null;
    $scope.selectedSize  = '';
    $scope.selectedColor = '';
    $scope.quantity      = 1;
    $scope.loading       = true;

    ApiService.getProduct($routeParams.id).then(res => {
        $scope.product = res.data.product;
        if ($scope.product.sizes?.length)  $scope.selectedSize  = $scope.product.sizes[0];
        if ($scope.product.colors?.length) $scope.selectedColor = $scope.product.colors[0];
        $scope.loading = false;
    }).catch(() => { $scope.loading = false; $location.path('/shop'); });

    $scope.selectSize  = (size)  => { $scope.selectedSize  = size; };
    $scope.selectColor = (color) => { $scope.selectedColor = color; };
    $scope.incrementQty = () => { if ($scope.quantity < 10) $scope.quantity++; };
    $scope.decrementQty = () => { if ($scope.quantity > 1)  $scope.quantity--; };

    $scope.addToCart = function() {
        CartService.addToCart($scope.product.id, $scope.quantity, $scope.selectedSize, $scope.selectedColor)
            .then(() => Toast.success(`${$scope.product.name} added to cart!`))
            .catch(() => Toast.error('Please login to add to cart.'));
    };

    $scope.effectivePrice = (p) => p?.sale_price || p?.price || 0;

    $scope.getColorStyle = function(color) {
        const map = {
            'White': '#FFFFFF', 'Black': '#1A1A1A', 'Gray': '#8A8A8A', 'Charcoal': '#4A4A4A',
            'Navy': '#1C2B5A', 'Red': '#C04A4A', 'Maroon': '#8B3A3A', 'Cream': '#F5EDD8',
            'Sand': '#D4B896', 'Beige': '#E8D5B7', 'Olive': '#5A6A3A', 'Khaki': '#C6B87A',
            'Dusty Rose': '#C98B8B', 'Faded Red': '#B06060', 'Washed Black': '#3A3A3A',
            'Washed Maroon': '#8B4A4A', 'Washed Olive': '#6A7A4A', 'Pale Green': '#A8C5A8',
            'Light Blue': '#A8C5E8', 'White/Navy': '#F0F4FA'
        };
        return { 'background-color': map[color] || '#CCCCCC' };
    };
}])

// ===================== CART CONTROLLER =====================
.controller('CartCtrl', ['$scope', '$location', 'ApiService', 'CartService', 'Toast',
function($scope, $location, ApiService, CartService, Toast) {
    $scope.cartItems = [];
    $scope.subtotal  = 0;
    $scope.shipping  = 99;
    $scope.loading   = true;

    $scope.loadCart = function() {
        ApiService.getCart().then(res => {
            $scope.cartItems = res.data.items || [];
            $scope.subtotal  = res.data.subtotal || 0;
            $scope.loading   = false;
        }).catch(() => { $scope.loading = false; $location.path('/login'); });
    };

    $scope.updateQty = function(item, delta) {
        const newQty = item.quantity + delta;
        if (newQty < 1) { $scope.removeItem(item); return; }
        ApiService.updateCart({ cart_id: item.id, quantity: newQty }).then(() => $scope.loadCart());
    };

    $scope.removeItem = function(item) {
        ApiService.removeFromCart(item.id).then(() => {
            Toast.success('Item removed from cart.');
            $scope.loadCart();
            CartService.refreshCount();
        });
    };

    $scope.getTotal = () => $scope.subtotal + ($scope.subtotal > 0 ? $scope.shipping : 0);

    $scope.loadCart();
}])

// ===================== CHECKOUT CONTROLLER =====================
.controller('CheckoutCtrl', ['$scope', '$location', 'ApiService', 'AuthService', 'CartService', 'Toast',
function($scope, $location, ApiService, AuthService, CartService, Toast) {
    if (!AuthService.isLoggedIn()) { $location.path('/login'); return; }

    $scope.cartItems = [];
    $scope.subtotal  = 0;
    $scope.shipping  = 99;
    $scope.placing   = false;

    $scope.form = {
        name: AuthService.user?.name || '', email: AuthService.user?.email || '',
        phone: '', address: '', city: '', state: '', zip: '',
        country: 'Philippines', notes: ''
    };

    ApiService.getCart().then(res => {
        $scope.cartItems = res.data.items || [];
        $scope.subtotal  = res.data.subtotal || 0;
        if (!$scope.cartItems.length) $location.path('/cart');
    }).catch(() => $location.path('/login'));

    $scope.getTotal = () => $scope.subtotal + $scope.shipping;

    $scope.placeOrder = function() {
        $scope.placing = true;
        ApiService.placeOrder({ ...$scope.form }).then(res => {
            CartService.refreshCount();
            $location.path('/order-success/' + res.data.order_id);
        }).catch(err => {
            Toast.error(err.data?.error || 'Order failed. Please try again.');
            $scope.placing = false;
        });
    };
}])

// ===================== ORDER SUCCESS CONTROLLER =====================
.controller('OrderSuccessCtrl', ['$scope', '$routeParams', 'ApiService',
function($scope, $routeParams, ApiService) {
    $scope.order   = null;
    $scope.orderId = $routeParams.id;
    ApiService.getOrder($routeParams.id).then(res => { $scope.order = res.data.order; }).catch(() => {});
}])

// ===================== AUTH CONTROLLER =====================
.controller('AuthCtrl', ['$scope', '$location', 'AuthService', 'CartService', 'Toast',
function($scope, $location, AuthService, CartService, Toast) {
    $scope.isLogin  = $location.path() === '/login';
    $scope.loading  = false;
    $scope.form     = { name: '', email: '', password: '', phone: '' };
    $scope.errors   = {};

    $scope.toggleMode = function() {
        $scope.isLogin = !$scope.isLogin;
        $scope.errors  = {};
    };

    $scope.submit = function() {
        $scope.errors  = {};
        $scope.loading = true;

        if ($scope.isLogin) {
            AuthService.login($scope.form.email, $scope.form.password).then(() => {
                CartService.refreshCount();
                Toast.success('Welcome back!');
                $location.path('/');
            }).catch(err => {
                $scope.errors.general = err.data?.error || 'Login failed.';
                $scope.loading = false;
            });
        } else {
            if (!$scope.form.name || $scope.form.name.length < 2) {
                $scope.errors.name = 'Name is required.';
                $scope.loading = false;
                return;
            }
            AuthService.register($scope.form).then(() => {
                CartService.refreshCount();
                Toast.success('Account created successfully!');
                $location.path('/');
            }).catch(err => {
                $scope.errors.general = err.data?.error || 'Registration failed.';
                $scope.loading = false;
            });
        }
    };
}])

// ===================== ACCOUNT CONTROLLER =====================
.controller('AccountCtrl', ['$scope', '$location', 'AuthService', 'ApiService',
function($scope, $location, AuthService, ApiService) {
    if (!AuthService.isLoggedIn()) { $location.path('/login'); return; }
    $scope.user   = AuthService.user;
    $scope.orders = [];
    ApiService.getOrders().then(res => { $scope.orders = res.data.orders || []; }).catch(() => {});
}])

// ===================== ADMIN DASHBOARD =====================
.controller('AdminDashCtrl', ['$scope', '$location', 'AuthService', 'ApiService',
function($scope, $location, AuthService, ApiService) {
    if (!AuthService.isAdmin()) { $location.path('/'); return; }
    $scope.stats        = { products: 0, orders: 0, users: 0, revenue: 0 };
    $scope.recentOrders = [];

    ApiService.getProducts({}).then(res => { $scope.stats.products = (res.data.products || []).length; });
    ApiService.getAdminOrders().then(res => {
        const orders = res.data.orders || [];
        $scope.stats.orders  = orders.length;
        $scope.stats.revenue = orders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0);
        $scope.recentOrders  = orders.slice(0, 5);
    }).catch(() => {});
}])

// ===================== ADMIN PRODUCTS =====================
.controller('AdminProductsCtrl', ['$scope', '$location', 'AuthService', 'ApiService', 'Toast',
function($scope, $location, AuthService, ApiService, Toast) {
    if (!AuthService.isAdmin()) { $location.path('/'); return; }

    $scope.products     = [];
    $scope.categories   = [];
    $scope.editMode     = false;
    $scope.showForm     = false;
    $scope.loading      = true;
    $scope.form         = {};
    $scope.sizesInput   = '';
    $scope.colorsInput  = '';

    $scope.loadProducts = function() {
        $scope.loading = true;
        ApiService.getProducts({}).then(res => {
            $scope.products = res.data.products || [];
            $scope.loading  = false;
        });
    };

    ApiService.getCategories().then(res => { $scope.categories = res.data.categories || []; });
    $scope.loadProducts();

    $scope.openCreate = function() {
        $scope.form        = { sizes: [], colors: [], is_featured: 0, is_trending: 0, stock: 0 };
        $scope.sizesInput  = '';
        $scope.colorsInput = '';
        $scope.editMode    = false;
        $scope.showForm    = true;
    };

    $scope.openEdit = function(product) {
        $scope.form        = { ...product };
        $scope.sizesInput  = (product.sizes  || []).join(', ');
        $scope.colorsInput = (product.colors || []).join(', ');
        $scope.editMode    = true;
        $scope.showForm    = true;
    };

    $scope.cancelForm = function() { $scope.showForm = false; $scope.form = {}; };

    $scope.parseSizes  = () => { $scope.form.sizes  = $scope.sizesInput.split(',').map(s => s.trim()).filter(Boolean); };
    $scope.parseColors = () => { $scope.form.colors = $scope.colorsInput.split(',').map(s => s.trim()).filter(Boolean); };

    $scope.saveProduct = function() {
        const action = $scope.editMode
            ? ApiService.updateProduct($scope.form.id, $scope.form)
            : ApiService.createProduct($scope.form);

        action.then(() => {
            Toast.success($scope.editMode ? 'Product updated!' : 'Product created!');
            $scope.loadProducts();
            $scope.cancelForm();
        }).catch(() => Toast.error($scope.editMode ? 'Update failed.' : 'Create failed.'));
    };

    $scope.deleteProduct = function(product) {
        if (!confirm(`Delete "${product.name}"?`)) return;
        ApiService.deleteProduct(product.id).then(() => {
            Toast.success('Product deleted.');
            $scope.loadProducts();
        }).catch(() => Toast.error('Delete failed.'));
    };
}])

// ===================== ADMIN ORDERS =====================
.controller('AdminOrdersCtrl', ['$scope', '$location', 'AuthService', 'ApiService', 'Toast',
function($scope, $location, AuthService, ApiService, Toast) {
    if (!AuthService.isAdmin()) { $location.path('/'); return; }

    $scope.orders   = [];
    $scope.loading  = true;
    $scope.statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    ApiService.getAdminOrders().then(res => {
        $scope.orders  = res.data.orders || [];
        $scope.loading = false;
    }).catch(() => { $scope.loading = false; });

    $scope.updateStatus = function(order) {
        ApiService.updateOrderStatus({ order_id: order.id, status: order.status })
            .then(() => Toast.success('Order status updated!'))
            .catch(() => Toast.error('Update failed.'));
    };
}]);