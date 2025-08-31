const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // In real app, hash before saving
  role: { type: String, enum: ["employee", "admin"], default: "employee" },
  department: { type: String },
  assignedEquipment: [{ type: mongoose.Schema.Types.ObjectId, ref: "Equipment" }],
});

module.exports = mongoose.model("User", UserSchema);