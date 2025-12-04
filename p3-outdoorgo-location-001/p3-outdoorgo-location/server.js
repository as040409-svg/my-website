require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Connexion à MongoDB - CORRIGEZ LE NOM DE LA BASE
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/p3-outdoorgo-location', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connecté à MongoDB: p3-outdoorgo-location'))
.catch(err => console.error('❌ Erreur MongoDB:', err));

// Safely require optional route modules to avoid crash si introuvable
let authRoutes = null;
let equipmentRoutes = null;
let reservationRoutes = null;
let userRoutes = null;

try {
  authRoutes = require(path.join(__dirname, 'routes', 'auth'));
} catch (err) {
  console.warn('routes/auth missing — auth routes disabled');
}
try {
  equipmentRoutes = require(path.join(__dirname, 'routes', 'equipment'));
} catch (err) {
  console.warn('routes/equipment missing — equipment API disabled');
}
try {
  reservationRoutes = require(path.join(__dirname, 'routes', 'reservations'));
} catch (err) {
  console.warn('routes/reservations missing — reservations API disabled');
}
try {
  userRoutes = require(path.join(__dirname, 'routes', 'users'));
} catch (err) {
  console.warn('routes/users missing — users API disabled');
}

// Utilisation des routes
if (authRoutes) {
  app.use('/api/auth', authRoutes);
} else {
  console.log("Les routes d'authentification ne sont pas disponibles.");
}
if (equipmentRoutes) {
  app.use('/api/equipment', equipmentRoutes);
} else {
  // optional: maintien du démarrage sans routes équipement
}
if (reservationRoutes) {
  app.use('/api/reservations', reservationRoutes);
}
if (userRoutes) {
  app.use('/api/users', userRoutes);
}

// Routes pour servir les pages HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/catalogue.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'catalogue.html'));
});

app.get('/panier.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'panier.html'));
});

app.get('/compte.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'compte.html'));
});

// Route API de test
app.get('/api/test', (req, res) => {
  res.json({ message: 'API OutdoorGo fonctionne!', timestamp: new Date() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});