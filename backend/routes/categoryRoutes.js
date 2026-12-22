const express = require("express");

const categoryController = require("../controllers/categoryController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const upload = require("../middleware/upload");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  categoryController.createCategory
);

router.get("/", categoryController.getCategories);
router.get("/:id", categoryController.getCategory);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  categoryController.updateCategory,
);
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  categoryController.deleteCategory,
);

module.exports = router;
