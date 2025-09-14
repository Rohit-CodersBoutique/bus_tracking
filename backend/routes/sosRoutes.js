const express = require("express");
const router = express.Router();
const sosController = require("../controllers/sosController");

router.post("/alert", sosController.createAlert);
router.get("/history", sosController.getHistory);
router.get("/contacts", sosController.getContacts);

module.exports = router;
