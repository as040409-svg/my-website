const express = require('express');
const router = express.Router();
const Equipment = require('../models/Equipment'); // Assurez-vous que ce modèle existe

// GET /api/equipment — récupérer tous les équipements
router.get('/', async (req, res) => {
  try {
    const equipment = await Equipment.find();
    res.json(equipment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la récupération du catalogue' });
  }
});

// GET /api/equipment/:id — récupérer un équipement par ID
router.get('/:id', async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) return res.status(404).json({ message: 'Équipement non trouvé' });
    res.json(equipment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// POST /api/equipment — créer un nouvel équipement (admin seulement)
router.post('/', async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.body;
    if (!name || !price) return res.status(400).json({ message: 'Nom et prix requis' });
    const equipment = new Equipment({ name, description, price, quantity, category });
    await equipment.save();
    res.status(201).json(equipment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la création' });
  }
});

// PUT /api/equipment/:id — mettre à jour un équipement (admin seulement)
router.put('/:id', async (req, res) => {
  try {
    const { name, description, price, quantity, category } = req.body;
    const equipment = await Equipment.findByIdAndUpdate(
      req.params.id,
      { name, description, price, quantity, category },
      { new: true, runValidators: true }
    );
    if (!equipment) return res.status(404).json({ message: 'Équipement non trouvé' });
    res.json(equipment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la mise à jour' });
  }
});

// DELETE /api/equipment/:id — supprimer un équipement (admin seulement)
router.delete('/:id', async (req, res) => {
  try {
    const equipment = await Equipment.findByIdAndDelete(req.params.id);
    if (!equipment) return res.status(404).json({ message: 'Équipement non trouvé' });
    res.json({ message: 'Équipement supprimé' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la suppression' });
  }
});

module.exports = router;
