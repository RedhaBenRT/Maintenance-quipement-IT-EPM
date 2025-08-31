const Equipment = require("../models/Equipment");

// Get all equipment
exports.getEquipments = async (req, res) => {
  try {
    const equipments = await Equipment.find();
    res.json(equipments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create new equipment
exports.createEquipment = async (req, res) => {
  try {
    const newEq = await Equipment.create(req.body);
    res.status(201).json(newEq);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Update equipment
exports.updateEquipment = async (req, res) => {
  try {
    const updatedEq = await Equipment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedEq) return res.status(404).json({ message: "Équipement introuvable" });
    res.json(updatedEq);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete equipment
exports.deleteEquipment = async (req, res) => {
  try {
    const deletedEq = await Equipment.findByIdAndDelete(req.params.id);
    if (!deletedEq) return res.status(404).json({ message: "Équipement introuvable" });
    res.json({ message: "Équipement supprimé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};