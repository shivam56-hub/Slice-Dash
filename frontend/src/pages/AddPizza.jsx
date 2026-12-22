import React, { useEffect, useState } from "react";
import "../styles/AddPizza.css";
import { useNavigate } from "react-router-dom";

export default function AddPizza() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    smallPrice: "",
    mediumPrice: "",
    largePrice: "",
    isVeg: true,
    isAvailable: true,
  });
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/categories`,
        );
        const data = await response.json();

        if (response.ok) {
          setCategories(data.categories);
        }
      } catch (error) {
        console.error("Failed to fetch categories: ", error);
      }
    };
    fetchCategories();
  }, []);
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      setImagePreview("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value ="";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be 5 MB or less.");
      e.target.value ="";
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));

    console.log("Selected image:", file.name);
  };
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      alert("Please select a pizza image.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const formDataToSend = new FormData();

      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("category", formData.category);
      formDataToSend.append("image", imageFile);

      formDataToSend.append(
        "size",
        JSON.stringify([
          { name: "Small", price: Number(formData.smallPrice) },
          { name: "Medium", price: Number(formData.mediumPrice) },
          { name: "Large", price: Number(formData.largePrice) },
        ]),
      );

      formDataToSend.append("isVeg", String(formData.isVeg));
      formDataToSend.append("isAvailable", String(formData.isAvailable));

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/pizzas`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add pizza");
      }

      alert("Pizza added successfully! 🍕");
      navigate("/admin/pizzas");
    } catch (error) {
      console.error("Add pizza error:", error);
      alert(error.message);
    }
  };

  return (
    <div className="addPizza-section">
      <div className="addPizza">
        <h1>Add New Pizza 🍕</h1>
      </div>
      <form onSubmit={handleSubmit} className="addPizza-form">
        <div>
          <label>Pizza Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter the pizz name"
            required
          />
        </div>
        <div>
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter Pizza Description"
            required
          />
        </div>
        <div>
          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pizzaImage">Pizza Image</label>
          <input
            id="pizzaImage"
            type="file"
            name="image"
            accept="image/*"
            onChange={handleImageChange}
            required
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="pizza preview"
              style={{
                width: "180px",
                height: "130px",
                objectFit: "cover",
                marginTop: "12px",
                borderRadius: "8px",
              }}
            />
          )}
        </div>
        <div className="price-section">
          <div>
            <label>Small Price</label>
            <input
              type="number"
              name="smallPrice"
              value={formData.smallPrice}
              onChange={handleChange}
              placeholder="99"
              min="0"
              required
            />
          </div>
          <div>
            <label>Medium Price</label>
            <input
              type="number"
              name="mediumPrice"
              value={formData.mediumPrice}
              onChange={handleChange}
              placeholder="249"
              min="0"
              required
            />
          </div>
          <div>
            <label>Large Price</label>
            <input
              type="number"
              name="largePrice"
              value={formData.largePrice}
              onChange={handleChange}
              placeholder="349"
              min="0"
              required
            />
          </div>
        </div>
        <div className="checkboxes-section">
          <div className="addPizza-checkboxes">
            <label className="addPizza-checkbox">
              <input
                type="checkbox"
                name="isVeg"
                checked={formData.isVeg}
                onChange={handleChange}
              />
              <span>Vegetarian</span>
            </label>
            {/* </div> */}
            {/* <div className="addPizza-checkboxes"> */}
            <label className="addPizza-checkbox">
              <input
                type="checkbox"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
              />
              <span>Available</span>
            </label>
          </div>
        </div>
        <button type="submit" className="addPizza-btn">
          Add Pizza
        </button>
      </form>
    </div>
  );
}
