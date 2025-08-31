const mongoose = require("mongoose");

const RequestSchema = new mongoose.Schema({
  equipmentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Equipment", 
    required: true 
  },
  description: { 
    type: String
  },
  status: {
    type: String,
    enum: ["New Request", "En Réparation", "Réparé", "Irréparable"],
    default: "New Request"
  },
  date: { 
    type: Date, 
    default: Date.now 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", // Reference to User model instead of name
    required: true
  },
}, {
  timestamps: true // Adds createdAt & updatedAt
});

module.exports = mongoose.model("Request", RequestSchema);