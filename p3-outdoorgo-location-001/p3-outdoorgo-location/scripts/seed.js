require('dotenv').config();
const mongoose = require('mongoose');
const Equipment = require('../models/Equipment');
const User = require('../models/User');

// Données des équipements
const equipmentData = [
  {
    name: "Tente 4 places",
    category: "tentes",
    price: 35,
    image: "https://images.unsplash.com/photo-1504851149312-7a075b496cc7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Tente spacieuse pour 4 personnes, idéale pour les familles et les groupes.",
    features: ["4 places", "Imperméable", "Facile à monter"],
    rating: 4.5,
    ratingCount: 42,
    availability: "high",
    badge: "popular",
    stock: 8
  },
  {
    name: "VTT tout-suspendu",
    category: "velos",
    price: 55,
    image: "https://images.unsplash.com/photo-1571068316344-75bc76f77890?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "VTT performant pour les sentiers techniques et les descentes.",
    features: ["Suspension complète", "Freins à disque", "Cadre aluminium"],
    rating: 4.8,
    ratingCount: 28,
    availability: "medium",
    badge: "popular",
    stock: 3
  },
  {
    name: "Sac de couchage -5°C",
    category: "sacs",
    price: 17,
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Confortable jusqu'à -5°C, idéal pour le camping d'automne.",
    features: ["-5°C", "Isolation synthétique", "1.8kg"],
    rating: 4.2,
    ratingCount: 35,
    availability: "high",
    badge: null,
    stock: 12
  },
  {
    name: "Pack ski adulte",
    category: "ski",
    price: 48,
    image: "https://images.unsplash.com/photo-1551524165-23c6e47ff0c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Skis, bâtons et chaussures inclus. Taille unique ajustable.",
    features: ["Skis + bâtons", "Chaussures incluses", "Taille ajustable"],
    rating: 4.6,
    ratingCount: 19,
    availability: "low",
    badge: "new",
    stock: 2
  },
  {
    name: "Sac à dos 60L",
    category: "sacs-dos",
    price: 21,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Sac à dos spacieux avec système de ventilation dorsal.",
    features: ["60 litres", "Ventilation dorsale", "Multiple poches"],
    rating: 4.4,
    ratingCount: 31,
    availability: "high",
    badge: null,
    stock: 15
  },
  {
    name: "Réchaud de camping",
    category: "cuisine",
    price: 11,
    image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Léger et compact, parfait pour les randonnées.",
    features: ["Compact", "Léger", "Rapide"],
    rating: 4.0,
    ratingCount: 22,
    availability: "high",
    badge: null,
    stock: 10
  },
  {
    name: "Tente 2 places",
    category: "tentes",
    price: 25,
    image: "https://images.unsplash.com/photo-1504851149312-7a075b496cc7?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Tente légère et compacte pour 2 personnes.",
    features: ["2 places", "Ultra-léger", "Montage rapide"],
    rating: 4.3,
    ratingCount: 27,
    availability: "high",
    badge: null,
    stock: 6
  },
  {
    name: "Kayak simple",
    category: "autres",
    price: 48,
    image: "https://images.unsplash.com/photo-1541625602330-2277a4c46182?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Kayak monoplace stable, idéal pour les débutants.",
    features: ["Monoplace", "Stable", "Pagaie incluse"],
    rating: 4.7,
    ratingCount: 15,
    availability: "medium",
    badge: "new",
    stock: 4
  },
  {
    name: "Sac de couchage 0°C",
    category: "sacs",
    price: 14,
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Sac de couchage compact pour températures douces.",
    features: ["0°C", "Compact", "1.2kg"],
    rating: 3.9,
    ratingCount: 18,
    availability: "high",
    badge: null,
    stock: 9
  },
  {
    name: "Vélo de route",
    category: "velos",
    price: 41,
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Vélo de route léger pour les longues distances.",
    features: ["Cadre carbone", "Ultra-léger", "Pneus haute pression"],
    rating: 4.5,
    ratingCount: 24,
    availability: "low",
    badge: null,
    stock: 1
  },
  {
    name: "Réfrigérateur portable",
    category: "cuisine",
    price: 28,
    image: "https://images.unsplash.com/photo-1578645510447-e4b6cdf10102?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Gardez vos aliments au frais pendant vos aventures.",
    features: ["Portable", "Énergie solaire", "30L"],
    rating: 4.1,
    ratingCount: 12,
    availability: "medium",
    badge: null,
    stock: 5
  },
  {
    name: "Tente familiale 6 places",
    category: "tentes",
    price: 48,
    image: "https://images.unsplash.com/photo-1571868095968-2b1f8b1a4d4d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    description: "Tente spacieuse pour famille ou groupe de 6 personnes.",
    features: ["6 places", "2 chambres", "Grand espace vie"],
    rating: 4.6,
    ratingCount: 33,
    availability: "high",
    badge: "popular",
    stock: 7
  }
];

// Données utilisateur de test
const userData = [
  {
    firstName: "Admin",
    lastName: "OutdoorGo",
    email: "admin@outdoorgo.ca",
    password: "admin123",
    phone: "+1 (514) 123-4567",
    address: "123 Adventure Street",
    city: "Montréal",
    zipcode: "H3A 1A1",
    country: "Canada"
  },
  {
    firstName: "Marie",
    lastName: "Lafontaine",
    email: "marie@exemple.com",
    password: "password123",
    phone: "+1 (514) 987-6543",
    address: "456 Nature Road",
    city: "Québec",
    zipcode: "G1R 2B2",
    country: "Canada"
  }
];

async function seedDatabase() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/p3-outdoorgo-location');
    console.log('✅ Connecté à MongoDB');

    // Nettoyer les collections existantes
    await Equipment.deleteMany({});
    await User.deleteMany({});
    console.log('✅ Collections nettoyées');

    // Insérer les équipements
    const equipment = await Equipment.insertMany(equipmentData);
    console.log(`✅ ${equipment.length} équipements insérés`);

    // Insérer les utilisateurs
    const users = await User.insertMany(userData);
    console.log(`✅ ${users.length} utilisateurs insérés`);

    console.log('\n🎉 Base de données initialisée avec succès!');
    console.log('📧 Comptes de test créés:');
    console.log('   - admin@outdoorgo.ca / admin123');
    console.log('   - marie@exemple.com / password123');
    
    process.exit(0);

  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    process.exit(1);
  }
}

seedDatabase();