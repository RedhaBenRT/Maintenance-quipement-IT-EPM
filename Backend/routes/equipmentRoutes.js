const express = require("express");
const router = express.Router();
const {
  getEquipments,
  createEquipment,
  updateEquipment,
  deleteEquipment
} = require("../controllers/equipmentController");

router.route("/")
  .get(getEquipments)
  .post(createEquipment);

router.route("/:id")
  .put(updateEquipment)
  .delete(deleteEquipment);

module.exports = router;