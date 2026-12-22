import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/AddCategory.css";

export default function AddCategory() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //   const API_URL = import.meta.env.VITE_API_URL;

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select  a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Please enter a category name.");
      return;
    }
    if (!imageFile) {
      setError("Please select a category image.");
      return;
    }
    if (!token) {
      setError("Please login as an admin.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("image", imageFile);

    console.log("Image file:", imageFile);
    console.log("FormData entries:", [...formData.entries()]);

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/categories`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create category.");
      }
      navigate("/admin/categories");
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="add-category-page">
      <form className="add-category-form" onSubmit={handleSubmit}>
        <h1>Add Category</h1>
        <p>Create a new category for SliceDash.</p>

        {error && <p className="category-form-error">{error}</p>}

        <label htmlFor="categoryName">Category Name</label>
        <input
          id="categoryName"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Veg Pizza"
          required
        />

        <label htmlFor="categoryImage">Category Image</label>
        <input
          id="categoryImage"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          required
        />

        {imagePreview && (
          <img
            src={imagePreview}
            alt="Category preview"
            className="category-image-preview"
          />
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Category"}
        </button>

        <button
          type="button"
          className="category-cancel-btn"
          onClick={() => navigate("/admin/categories")}
        >
          Cancel
        </button>
      </form>
    </section>
  );
}
