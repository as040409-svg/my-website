// URL de base de l'API
const API_BASE = '/api';

// Gestionnaire d'authentification
class AuthService {
    constructor() {
        this.token = localStorage.getItem('authToken');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
    }

    // Sauvegarder les informations d'authentification
    setAuth(token, user) {
        this.token = token;
        this.user = user;
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(user));
    }

    // Supprimer l'authentification
    clearAuth() {
        this.token = null;
        this.user = null;
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
    }

    // Vérifier si l'utilisateur est connecté
    isLoggedIn() {
        return !!this.token && !!this.user;
    }

    // Headers pour les requêtes authentifiées
    getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json'
        };
    }

    // Requête API générique
    async apiCall(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: this.getAuthHeaders(),
                ...options
            });

            if (response.status === 401) {
                this.clearAuth();
                window.location.href = '/compte.html';
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('Erreur API:', error);
            return null;
        }
    }
}

// Instance globale du service d'authentification
const authService = new AuthService();

// Service pour les équipements
class EquipmentService {
    // Obtenir tous les équipements avec filtres
    async getEquipment(filters = {}) {
        const params = new URLSearchParams();
        
        if (filters.category) params.append('category', filters.category);
        if (filters.minPrice) params.append('minPrice', filters.minPrice);
        if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
        if (filters.search) params.append('search', filters.search);
        if (filters.sort) params.append('sort', filters.sort);

        const response = await fetch(`${API_BASE}/equipment?${params}`);
        return await response.json();
    }

    // Obtenir un équipement par ID
    async getEquipmentById(id) {
        const response = await fetch(`${API_BASE}/equipment/${id}`);
        return await response.json();
    }
}

// Service pour le panier
class CartService {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart') || '[]');
    }

    // Ajouter au panier (local)
    addToCart(item) {
        const existingItem = this.cart.find(cartItem => 
            cartItem.equipmentId === item.equipmentId &&
            cartItem.startDate === item.startDate &&
            cartItem.endDate === item.endDate
        );

        if (existingItem) {
            existingItem.quantity += item.quantity;
        } else {
            this.cart.push(item);
        }

        this.saveCart();
    }

    // Retirer du panier
    removeFromCart(index) {
        this.cart.splice(index, 1);
        this.saveCart();
    }

    // Mettre à jour la quantité
    updateQuantity(index, quantity) {
        if (quantity < 1) {
            this.removeFromCart(index);
        } else {
            this.cart[index].quantity = quantity;
            this.saveCart();
        }
    }

    // Sauvegarder le panier
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    // Vider le panier
    clearCart() {
        this.cart = [];
        this.saveCart();
    }

    // Obtenir le panier
    getCart() {
        return this.cart;
    }

    // Calculer le total du panier
    calculateTotal() {
        return this.cart.reduce((total, item) => {
            const startDate = new Date(item.startDate);
            const endDate = new Date(item.endDate);
            const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
            return total + (item.price * item.quantity * days);
        }, 0);
    }
}

// Service pour les réservations
class BookingService {
    // Créer une réservation
    async createBooking(bookingData) {
        return await authService.apiCall(`${API_BASE}/bookings`, {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    // Obtenir les réservations de l'utilisateur
    async getUserBookings() {
        return await authService.apiCall(`${API_BASE}/bookings/my-bookings`);
    }
}

// Service pour l'authentification
class UserService {
    // Inscription
    async register(userData) {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return await response.json();
    }

    // Connexion
    async login(credentials) {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        return await response.json();
    }

    // Obtenir le profil
    async getProfile() {
        return await authService.apiCall(`${API_BASE}/auth/profile`);
    }

    // Mettre à jour le profil
    async updateProfile(profileData) {
        return await authService.apiCall(`${API_BASE}/auth/profile`, {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }
}

// Instances des services
const equipmentService = new EquipmentService();
const cartService = new CartService();
const bookingService = new BookingService();
const userService = new UserService();

// Utilitaires
const utils = {
    // Formater une date
    formatDate(date) {
        return new Date(date).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Calculer la durée en jours
    calculateDuration(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffTime = Math.abs(end - start);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    // Générer des étoiles pour la notation
    generateStars(rating) {
        let stars = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 1; i <= 5; i++) {
            if (i <= fullStars) {
                stars += '<i class="fas fa-star"></i>';
            } else if (i === fullStars + 1 && hasHalfStar) {
                stars += '<i class="fas fa-star-half-alt"></i>';
            } else {
                stars += '<i class="far fa-star"></i>';
            }
        }
        
        return stars;
    },

    // Afficher un message
    showMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.innerHTML = `
            <div class="message-content">
                <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Styles pour les messages
        if (!document.querySelector('#message-styles')) {
            const styles = document.createElement('style');
            styles.id = 'message-styles';
            styles.textContent = `
                .message {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 8px;
                    color: white;
                    z-index: 10000;
                    max-width: 400px;
                    animation: slideIn 0.3s ease;
                }
                .message-success { background: #2e7d32; }
                .message-error { background: #f44336; }
                .message-info { background: #2196f3; }
                .message-content {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(messageDiv);

        // Supprimer après 5 secondes
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
};

// Gestionnaire de navigation
class NavigationManager {
    constructor() {
        this.currentPage = window.location.pathname.split('/').pop();
        this.initNavigation();
    }

    initNavigation() {
        // Mettre en surbrillance le lien actif
        const currentPath = window.location.pathname;
        document.querySelectorAll('nav a').forEach(link => {
            if (link.getAttribute('href') === currentPath.split('/').pop()) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Gérer la déconnexion
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                authService.clearAuth();
                utils.showMessage('Déconnexion réussie', 'success');
                setTimeout(() => {
                    window.location.href = '/';
                }, 1000);
            });
        }
    }

    // Vérifier l'authentification pour les pages protégées
    checkAuth() {
        if (!authService.isLoggedIn() && this.currentPage === 'compte.html') {
            return; // La page compte gère elle-même l'authentification
        }

        if (!authService.isLoggedIn() && this.currentPage === 'panier.html') {
            utils.showMessage('Veuillez vous connecter pour accéder au panier', 'error');
            setTimeout(() => {
                window.location.href = '/compte.html';
            }, 2000);
            return false;
        }

        return true;
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    // Initialiser le gestionnaire de navigation
    const navigationManager = new NavigationManager();

    // Vérifier l'authentification
    if (!navigationManager.checkAuth()) {
        return;
    }

    // Initialiser la page actuelle
    const currentPage = window.location.pathname.split('/').pop();
    
    switch(currentPage) {
        case 'catalogue.html':
            initCataloguePage();
            break;
        case 'panier.html':
            initPanierPage();
            break;
        case 'compte.html':
            initComptePage();
            break;
        case 'index.html':
            initHomePage();
            break;
    }
});

// Initialisation de la page catalogue
async function initCataloguePage() {
    const productGrid = document.getElementById('product-grid');
    const searchInput = document.getElementById('search-input');
    const searchButton = document.getElementById('search-button');
    const sortSelect = document.getElementById('sort-select');
    const applyFiltersBtn = document.getElementById('apply-filters');
    const resetFiltersBtn = document.getElementById('reset-filters');

    if (!productGrid) return;

    let equipment = [];

    // Charger les équipements
    async function loadEquipment(filters = {}) {
        try {
            equipment = await equipmentService.getEquipment(filters);
            renderEquipment(equipment);
        } catch (error) {
            console.error('Erreur chargement équipements:', error);
            utils.showMessage('Erreur lors du chargement des équipements', 'error');
        }
    }

    // Rendre les équipements
    function renderEquipment(equipmentList) {
        productGrid.innerHTML = '';

        if (equipmentList.length === 0) {
            productGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                    <i class="fas fa-search" style="font-size: 3rem; color: #e0e0e0; margin-bottom: 20px;"></i>
                    <h3 style="color: #666; margin-bottom: 10px;">Aucun équipement trouvé</h3>
                    <p style="color: #999;">Essayez de modifier vos critères de recherche ou de filtrage</p>
                </div>
            `;
            return;
        }

        equipmentList.forEach(equip => {
            const productElement = createProductElement(equip);
            productGrid.appendChild(productElement);
        });
    }

    // Créer un élément produit
    function createProductElement(equip) {
        const productDiv = document.createElement('div');
        productDiv.className = 'product-card';
        
        const starsHTML = utils.generateStars(equip.rating);
        const badgeHTML = equip.badge ? 
            `<div class="product-badge ${equip.badge}">${equip.badge === 'popular' ? 'Populaire' : 'Nouveau'}</div>` : '';

        productDiv.innerHTML = `
            ${badgeHTML}
            <div class="product-image">
                <img src="${equip.image}" alt="${equip.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Image+Non+Disponible'">
                <div class="product-actions">
                    <div class="action-btn" title="Ajouter aux favoris" onclick="addToFavorites('${equip._id}')">
                        <i class="far fa-heart"></i>
                    </div>
                </div>
            </div>
            <div class="product-info">
                <div class="product-category">${getCategoryName(equip.category)}</div>
                <h3 class="product-name">${equip.name}</h3>
                <p class="product-description">${equip.description}</p>
                
                <div class="product-features">
                    ${equip.features.map(feature => `<span class="product-feature">${feature}</span>`).join('')}
                </div>
                
                <div class="product-price">
                    <div>
                        <span class="price">${equip.price}$CAD</span>
                        <span class="price-period">/ jour</span>
                    </div>
                    <div class="product-rating">
                        <div class="rating-stars">${starsHTML}</div>
                        <div class="rating-count">(${equip.ratingCount})</div>
                    </div>
                </div>
                
                <div class="product-availability">
                    <span class="availability-dot ${equip.availability}"></span>
                    <span>${getAvailabilityText(equip.availability)}</span>
                </div>
                
                <button class="btn-add-to-cart" onclick="addToCartFromCatalogue('${equip._id}')">
                    <i class="fas fa-cart-plus"></i>
                    Ajouter au panier
                </button>
            </div>
        `;

        return productDiv;
    }

    // Événements
    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }

    if (searchInput) {
        searchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            loadEquipment({ sort: this.value });
        });
    }

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', applyFilters);
    }

    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetFilters);
    }

    function performSearch() {
        const searchTerm = searchInput.value.trim();
        loadEquipment({ search: searchTerm });
    }

    function applyFilters() {
        const filters = {
            category: getSelectedCategories(),
            minPrice: document.getElementById('price-min')?.value,
            maxPrice: document.getElementById('price-max')?.value,
            sort: sortSelect.value
        };
        loadEquipment(filters);
    }

    function resetFilters() {
        // Réinitialiser les filtres UI
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
        if (document.getElementById('price-min')) document.getElementById('price-min').value = '';
        if (document.getElementById('price-max')) document.getElementById('price-max').value = '';
        if (searchInput) searchInput.value = '';
        if (sortSelect) sortSelect.value = 'popularity';
        
        loadEquipment();
    }

    function getSelectedCategories() {
        const checkboxes = document.querySelectorAll('input[type="checkbox"][value]:checked');
        return Array.from(checkboxes).map(cb => cb.value).join(',');
    }

    function getCategoryName(category) {
        const categories = {
            'tentes': 'Tentes',
            'sacs': 'Sacs de couchage',
            'sacs-dos': 'Sacs à dos',
            'cuisine': 'Cuisine',
            'velos': 'Vélos',
            'ski': 'Ski & Snowboard',
            'autres': 'Autres'
        };
        return categories[category] || 'Autres';
    }

    function getAvailabilityText(availability) {
        switch(availability) {
            case 'high': return 'En stock';
            case 'medium': return 'Stock limité';
            case 'low': return 'Bientôt disponible';
            default: return 'En stock';
        }
    }

    // Chargement initial
    loadEquipment();
}

// Initialisation de la page panier
function initPanierPage() {
    // Votre code existant pour le panier peut rester similaire
    // mais utilisez maintenant cartService au lieu de localStorage direct
    updateCartDisplay();
}

// Initialisation de la page compte
function initComptePage() {
    // Votre code existant pour le compte
    // Mais utilisez maintenant userService pour les appels API
}

// Initialisation de la page d'accueil
function initHomePage() {
    // Charger les produits populaires pour la section "Produits populaires"
    loadPopularProducts();
}

async function loadPopularProducts() {
    try {
        const popularProducts = await equipmentService.getEquipment({ sort: 'rating' });
        const productsGrid = document.querySelector('.products-grid');
        
        if (productsGrid && popularProducts.length > 0) {
            // Afficher les 3 premiers produits populaires
            const topProducts = popularProducts.slice(0, 3);
            // Mettre à jour le DOM avec ces produits
        }
    } catch (error) {
        console.error('Erreur chargement produits populaires:', error);
    }
}

// Fonctions globales accessibles depuis le HTML
window.addToCartFromCatalogue = async function(equipmentId) {
    if (!authService.isLoggedIn()) {
        utils.showMessage('Veuillez vous connecter pour ajouter au panier', 'error');
        setTimeout(() => {
            window.location.href = '/compte.html';
        }, 2000);
        return;
    }

    try {
        const equipment = await equipmentService.getEquipmentById(equipmentId);
        
        // Dates par défaut (aujourd'hui + 5 jours pour début, + 3 jours de location)
        const startDate = new Date();
        startDate.setDate(startDate.getDate() + 5);
        
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 3);

        const cartItem = {
            equipmentId: equipment._id,
            name: equipment.name,
            price: equipment.price,
            image: equipment.image,
            category: equipment.category,
            features: equipment.features,
            quantity: 1,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0]
        };

        cartService.addToCart(cartItem);
        utils.showMessage(`"${equipment.name}" ajouté au panier!`, 'success');
        
        // Mettre à jour le compteur du panier dans la navigation
        updateCartCounter();
        
    } catch (error) {
        console.error('Erreur ajout au panier:', error);
        utils.showMessage('Erreur lors de l\'ajout au panier', 'error');
    }
};

window.addToFavorites = async function(equipmentId) {
    if (!authService.isLoggedIn()) {
        utils.showMessage('Veuillez vous connecter pour ajouter aux favoris', 'error');
        return;
    }

    try {
        // Implémentez la logique pour ajouter aux favoris
        utils.showMessage('Ajouté aux favoris!', 'success');
    } catch (error) {
        utils.showMessage('Erreur lors de l\'ajout aux favoris', 'error');
    }
};

// Mettre à jour le compteur du panier dans la navigation
function updateCartCounter() {
    const cart = cartService.getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // Mettre à jour tous les compteurs de panier dans la page
    document.querySelectorAll('.cart-count').forEach(element => {
        element.textContent = totalItems;
    });
}

// Exposer les services globalement pour le débogage
window.authService = authService;
window.equipmentService = equipmentService;
window.cartService = cartService;
window.bookingService = bookingService;
window.userService = userService;
window.utils = utils;