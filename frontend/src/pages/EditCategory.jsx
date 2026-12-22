import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../loaders/Spinner";
import "../styles/EditCategory.css";

export default function EditCategory() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategory = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/categories/${id}`,
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch category.");
        }
        setName(data.category.name || "");
        setImagePreview(data.category.image || "");
      } catch (error) {
        setError(error.message || "Failed to load category.");
      } finally {
        setLoading(false);
      }
    };
    fetchCategory();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim) {
      setError("Category name is required.");
      return;
    }
    if (!token) {
      setError("Please log in as an admin.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());

    if (imageFile) {
      formData.append("image", imageFile);
    }
    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/categories/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update category.");
      }
      alert("Category updated successfully!🍕");
      navigate("/admin/categories");
    } catch (error) {
      setError(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return <Spinner />;
  }

  return (
    <section className="add-category-page">
      <form className="add-category-form" onSubmit={handleSubmit}>
        <h1>Edit Category</h1>
        <p>Update the category name or image.</p>
        {error && <p className="category-form-error"> {error}</p>}

        <label htmlFor="categoryName">Category Name</label>
        <input
          id="CategoryName"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <label htmlFor="categoryImage">Category Image</label>
        <input
          id="CategoryImage"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        {imagePreview && (
          <img
            src={imagePreview}
            alt="Category Preview"
            className="category-image-preview"
          />
        )}
        <p>Choose a new image only if you want to replace the current one.</p>
        <div className="category-form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Updating..." : "Update Category"}
          </button>
          <button
            type="button"
            className="category-cancel-btn"
            onClick={() => navigate("/admin/categories")}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
