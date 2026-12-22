const express = require("express");

const pizzaController = require("../controllers/pizzaController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const upload = require("../middleware/upload")

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  pizzaController.createPizza
);

router.get("/", pizzaController.getPizzas);

router.get("/:id", pizzaController.getPizza);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  pizzaController.updatePizza
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  pizzaController.deletePizza,
);

module.exports = router;
