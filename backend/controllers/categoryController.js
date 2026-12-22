const Category = require("../models/Category");
const uploadToCloudinary = require("../utils/uploadToCloudinary");
const Pizza = require("../models/Pizza");

// Create Category
const createCategory = async (req, res) => {
  try {
    console.log("Uploaded file:", req.file);
    console.log("Request body:", req.body);
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a category image.",
      });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer);

    const category = await Category.create({
      name: name.trim(),
      image: uploadResult.secure_url,
    });

    return res.status(201).json({
      success: true,
      message: "Category Created successfully.",
      category,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// Get All the Category
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// Get Single Category
const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }
    return res.status(200).json({
      success: true,
      category,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// Update Category
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }
    const { name } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty.",
        });
      }

      category.name = name.trim();
    }
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      category.image = upload.secure_url;
    }
    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// Delete Category

const deleteCategory = async (req, res) => {
try{
  const { id } = req.params;
  const pizzaExists = await Pizza.exists({ category: id});

  if(pizzaExists){
    return res.status(400).json({
      success: false,
      message:
      "Cannot delete this category because pizzas are using it. Reassign or remove first."
    });
  }
    const category = await Category.findByIdAndDelete(id);

    if(!category){
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Category deleted successfully."
    });
  }catch(error){
    return res(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};
