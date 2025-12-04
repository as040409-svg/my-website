const express = require('express');
const Booking = require('../models/Booking');
const Equipment = require('../models/Equipment');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

// Créer une réservation
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items, deliveryOption } = req.body;
    
    // Calculer le total
    let total = 0;
    const bookingItems = [];
    
    for (const item of items) {
      const equipment = await Equipment.findById(item.equipmentId);
      if (!equipment) {
        return res.status(404).json({ message: `Équipement ${item.equipmentId} non trouvé` });
      }
      
      const startDate = new Date(item.startDate);
      const endDate = new Date(item.endDate);
      const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      
      const itemTotal = equipment.price * item.quantity * days;
      total += itemTotal;
      
      bookingItems.push({
        equipment: equipment._id,
        quantity: item.quantity,
        startDate,
        endDate,
        price: equipment.price
      });
    }
    
    // Ajouter frais de livraison
    const deliveryCost = deliveryOption === 'home' ? 20 : 0;
    total += deliveryCost;
    
    // Ajouter frais d'équipement et assurance
    total += 40;
    
    const booking = new Booking({
      user: req.user._id,
      items: bookingItems,
      total,
      deliveryOption,
      deliveryCost
    });
    
    await booking.save();
    await booking.populate('items.equipment');
    
    res.status(201).json(booking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Obtenir les réservations de l'utilisateur
router.get('/my-bookings', authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('items.equipment')
      .sort({ createdAt: -1 });
    
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;