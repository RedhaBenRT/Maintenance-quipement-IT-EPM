const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Get all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Login user
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Email ou mot de passe incorrect" });
    }

    res.json({
      success: true,
      user: {
        _id: user._id, // ✅ Added: So frontend can send ID when creating request
        name: user.name,
        email: user.email,
        role: user.role,
        assignedEquipment: user.assignedEquipment
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

// Create new user
exports.createUser = async (req, res) => {
    if (!req.body.email || !req.body.password || !req.body.name) {
  return res.status(400).json({ message: "Veuillez remplir tous les champs obligatoires." });
}
  try {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);
    req.body.password = hashedPassword;

    // Save user
    const newUser = await User.create(req.body);
    res.status(201).json(newUser);

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};