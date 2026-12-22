import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Loader from "../loaders/Loader";
import { Link } from "react-router-dom";
import "../styles/ManagePizzas.css";

export default function ManagePizzas() {
  const { token } = useAuth();

  const [pizzas, setPizzas] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPizza = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/pizzas`,
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch pizzas");
      }
      setPizzas(data.pizzas || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchPizza();
  }, []);

  const handleDelete = async (pizzaId) => {
    const confDelete = window.confirm(
      "Are you sure you want to delete this pizza?",
    );
    if (!confDelete) {
      return;
    }
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/pizzas/${pizzaId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to delete pizza");
      }
      setPizzas((prev) => prev.filter((pizza) => pizza._id !== pizzaId));
      alert("Pizza deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleAvailable = async (pizza) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/pizzas/${pizza._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isAvailable: !pizza.isAvailable,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update availability...");
      }
      setPizzas((prev) =>
        prev.map((item) =>
          item._id === pizza._id
            ? {
                ...item,
                ...(data.pizza || {}),
                isAvailable: !pizza.isAvailable,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error("Availability update failed:", error);
      alert(error.message);
    }
  };
  const filteredPizzas = pizzas.filter((pizza) =>
    pizza.name.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="manage-pizza-section">
        <h1>Manage Pizzas 🍕</h1>
        <Loader />
      </div>
    );
  }
  if (error) {
    return (
      <div className="manage-pizza-section">
        <h1>Manage Pizzas 🍕</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="manage-pizza-section">
      <div className="manage-pizza-header">
        <div>
          <h1>Manage Pizzas 🍕</h1>
          <p>View and manage your pizza menu</p>
        </div>
        <Link to="/admin/pizzas/add" className="add-pizza-link">
          + Add Pizza
        </Link>
      </div>
      <div className="pizza-search">
        <input
          type="text"
          placeholder="Search Pizza..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {filteredPizzas.length === 0 ? (
        <div className="no-pizza">
          <p>No Pizza Found.</p>
        </div>
      ) : (
        <div className="manage-pizza-grid">
          {filteredPizzas.map((pizza) => (
            <div className="manage-pizza-card" key={pizza._id}>
              <img
                src={pizza.image}
                alt={pizza.name}
                className="manage-pizza-image"
              />

              <div className="manage-pizza-content">
                <div className="pizza-title-row">
                  <h3>{pizza.name}</h3>

                  <span
                    className={pizza.isAvailable ? "available" : "unavailable"}
                  >
                    {pizza.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
                <p className="pizza-category">
                  {pizza.category?.name || "No category"}
                </p>

                <p className="pizza-description">{pizza.description}</p>
                <div className="pizza-prices">
                  {pizza.size?.map((size) => (
                    <span key={size.name}>
                      {size.name}: ₹{size.price}
                    </span>
                  ))}
                </div>
                <div className="pizza-actions">
                  <Link
                    to={`/admin/pizzas/edit/${pizza._id}`}
                    className="edit-pizza-btn"
                  >
                    Edit
                  </Link>
                  <button
                    className="availability-btn"
                    onClick={() => handleAvailable(pizza)}
                  >
                    {pizza.isAvailable ? "Disable" : "Enable"}
                  </button>

                  <button
                    className="delete-pizza-btn"
                    onClick={() => handleDelete(pizza._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
