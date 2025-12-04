const Equipment = require('../models/Equipment');

// Obtenir tous les équipements
exports.getAllEquipment = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sort } = req.query;
    
    let filter = {};
    
    // Filtres
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Tri
    let sortOption = {};
    switch(sort) {
      case 'price-asc':
        sortOption = { price: 1 };
        break;
      case 'price-desc':
        sortOption = { price: -1 };
        break;
      case 'name':
        sortOption = { name: 1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      default:
        sortOption = { ratingCount: -1 }; // Popularité par défaut
    }

    const equipment = await Equipment.find(filter).sort(sortOption);
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir un équipement par ID
exports.getEquipmentById = async (req, res) => {
  try {
    const equipment = await Equipment.findById(req.params.id);
    if (!equipment) {
      return res.status(404).json({ message: 'Équipement non trouvé.' });
    }
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Ajouter un équipement (admin)
exports.createEquipment = async (req, res) => {
  try {
    const equipment = new Equipment(req.body);
    await equipment.save();
    res.status(201).json(equipment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};