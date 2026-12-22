import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../loaders/Spinner";
import "../styles/EditPizza.css";

export default function EditPizza() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [categories, setCategories] = useState([]);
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
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pizzaResponse, categoryResponse] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL}/api/pizzas/${id}`),
          fetch(`${import.meta.env.VITE_API_URL}/api/categories`),
        ]);
        const pizzaData = await pizzaResponse.json();
        const categoryData = await categoryResponse.json();

        if (!pizzaResponse.ok) {
          throw new Error(pizzaData.message || "Failed to fetch pizza");
        }
        if (!categoryResponse.ok) {
          throw new Error(categoryData.message || "Failed to fetch category");
        }
        const pizza = pizzaData.pizza;
        setCategories(categoryData.categories || []);

        setFormData({
          name: pizza.name || "",
          description: pizza.description || "",
          category: pizza.category?._id || pizza.category || "",
          image: pizza.image || "",
          smallPrice:
            pizza.size?.find((item) => item.name === "Small")?.price || "",
          mediumPrice:
            pizza.size?.find((item) => item.name === "Medium")?.price || "",
          largePrice:
            pizza.size?.find((item) => item.name === "Large")?.price || "",
          isVeg: pizza.isVeg ?? true,
          isAvailable: pizza.isAvailable ?? true,
        });
      } catch (error) {
        console.error("Edit pizza fetch error: ", error);
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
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

    try {
      const formDataToSend = new FormData();

      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("category", formData.category);

      if (imageFile) {
        formDataToSend.append("image", imageFile);
      }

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
        `${import.meta.env.VITE_API_URL}/api/pizzas/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update pizza");
      }

      alert("Pizza updated successfully! 🍕");
      navigate("/admin/pizzas");
    } catch (error) {
      console.error("Update pizza error:", error);
      alert(error.message);
    }
  };
  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="editPizza-section">
      <h1 className="editPizza">Edit Pizza 🍕</h1>

      <form className="editPizza-form" onSubmit={handleSubmit}>
        <div>
          <label>Pizza Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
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
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Pizza preview"
              style={{
                width: "180px",
                height: "130px",
                objectFit: "cover",
                marginTop: "12px",
                borderRadius: "8px",
              }}
            />
          )}
          <p>Choose a new image only if you want to replace the current one.</p>
        </div>

        <div className="price-section">
          <div>
            <label>Small Price</label>
            <input
              type="number"
              name="smallPrice"
              value={formData.smallPrice}
              onChange={handleChange}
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
              min="0"
              required
            />
          </div>
        </div>

        <div className="editPizza-checkboxes">
          <label className="editPizza-checkbox">
            <input
              type="checkbox"
              name="isVeg"
              checked={formData.isVeg}
              onChange={handleChange}
            />
            <span>Vegetarian</span>
          </label>

          <label className="editPizza-checkbox">
            <input
              type="checkbox"
              name="isAvailable"
              checked={formData.isAvailable}
              onChange={handleChange}
            />
            <span>Available</span>
          </label>
        </div>

        <button type="submit" className="editPizza-btn">
          Update Pizza
        </button>
      </form>
    </div>
  );
}
