const mongoose = require("mongoose");

const EquipmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  totalQuantity: { type: Number, default: 1 },
  availableQuantity: { type: Number, default: 1 },
  status: { type: String, default: "Opérationnel" },
});

module.exports = mongoose.model("Equipment", EquipmentSchema);