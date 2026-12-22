import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Spinner from "../loaders/Spinner";
import "../styles/ManageCategories.css";

export default function ManageCategories() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/categories`,
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch categories");
      }
      setCategories(data.categories || []);
    } catch (error) {
      setError(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (categoryId) => {
    const confirmed = window.confirm(
      "Are your sure you want to delete this category?",
    );
    if (!confirmed) return;

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/categories/${categoryId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete category.");
      }

      setCategories((prev) =>
        prev.filter((category) => category._id !== categoryId),
      );
    } catch (error) {
      setError(error.message || "Failed to delete category.");
    }
  };
  if (loading) {
    return <Spinner />;
  }
  if (error) {
    return <p role="alert">{error}</p>;
  }
  return (
    <section className="manage-categories">
      <div className="categories-heading">
        <div>
          <h1>Manage Categories</h1>
          <p>Manage the categories available in SliceDash.</p>
        </div>

        <button
          className="add-category-btn"
          onClick={() => navigate("/admin/categories/add")}
        >
          + Add Button
        </button>
      </div>
      {error && <p className="categories-error">{error}</p>}
      {categories.length === 0 ? (
        <p className="categories-message">No categories found.</p>
      ) : (
        <div className="categories-grid">
          {categories.map((category) => (
            <article className="category-card" key={category._id}>
              <img
                src={category.image}
                alt={category.name}
                className="category-image"
              />

              <div className="category-card-content">
                <h3>{category.name}</h3>

                <div className="category-actions">
                  <button
                    className="edit-category-btn"
                    onClick={() =>
                      navigate(`/admin/categories/edit/${category._id}`)
                    }
                  >
                    Edit
                  </button>

                  <button
                    className="delete-category-btn"
                    onClick={() => handleDelete(category._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
