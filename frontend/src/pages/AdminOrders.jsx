import React from "react";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import "../styles/AdminManageOrder.css";

export default function AdminOrders() {
  const { token, isLoggedIn } = useAuth();

  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchItem, setSearchItem] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!isLoggedIn || !token) {
        setError("Please login first.");
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/orders/admin`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "failed to fetch orders");
        }
        setOrders(data.orders);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token, isLoggedIn]);
  const updateOrderStatus = async (orderId, status) => {
    try {
      setUpdatingOrder(orderId);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/orders/${orderId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderStatus: status,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) => (order._id === orderId ? data.order : order)),
      );
      alert("Order status updated successfully! 🍕");
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdatingOrder(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus =
      statusFilter === "All" || order.orderStatus === statusFilter;
    const search = searchItem.toLowerCase().trim();

    const matchesSearch =
      order._id.toLowerCase().includes(search) ||
      order._id.slice(-8).toLowerCase().includes(search) ||
      (order.deliveryAddress?.fullname || "").toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });

  const orderPerPage = 10;
  const totalPages = Math.ceil(filteredOrders.length / orderPerPage);
  const startIndex = (currentPage - 1) * orderPerPage;

  const currentOrders = filteredOrders.slice(
    startIndex,
    startIndex + orderPerPage,
  );

  if (loading) {
    return <h2>Loading orders...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  return (
    <div className="admin-orders">
      <div className="admin-orders-heading">
        <h1>Manage Orders 📦</h1>
        <p>View and manage customer orders</p>
      </div>
      <div className="admin-order-controls">
        <div className="admin-order-filters">
          <label htmlFor="statusFilter">Filter by status: </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Orders</option>
            <option value="Placed">Placed</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Preparing">Preparing</option>
            <option value="Out_of_delivery">Out of delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <input
          type="text"
          className="admin-order-search"
          placeholder="Search by order ID or customer name..."
          value={searchItem}
          onChange={(e) => {
            setSearchItem(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>
      <div className="admin-orders-list">
        {filteredOrders.length === 0 ? (
          <p className="no-orders">No orders found.</p>
        ) : (
          currentOrders.map((order) => (
            <div className="admin-order-card" key={order._id}>
              <div className="admin-order-header">
                <div className="order-id">
                  <span>Order ID</span>
                  <h3>#{order._id.slice(-8)}</h3>
                </div>
                <p className="admin-order-date">
                  {new Date(order.createdAt).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>

                <select
                  className={`admin-order-status status-${order.orderStatus.toLowerCase()}`}
                  value={order.orderStatus}
                  disabled={updatingOrder === order._id}
                  onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                >
                  <option value="Placed">Placed</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Out_of_delivery">Out of delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="admin-delivery">
                <h4>Delivery Address</h4>

                <p>{order.deliveryAddress?.fullname}</p>

                <p>
                  {order.deliveryAddress?.address},{" "}
                  {order.deliveryAddress?.city}, {order.deliveryAddress?.state}{" "}
                  - {order.deliveryAddress?.pincode}
                </p>

                <p>Phone: {order.deliveryAddress?.phone}</p>
              </div>

              <div className="admin-orders-items">
                <h4>Items</h4>

                {order.items.map((item) => (
                  <div className="admin-order-item" key={item._id}>
                    <span>
                      {item.name} — {item.size} × {item.quantity}
                    </span>

                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}
              </div>

              <div className="admin-order-footer">
                <div>
                  <span>Payment</span>
                  <strong>
                    {order.paymentMethod === "Cash"
                      ? "Cash on Delivery"
                      : order.paymentMethod}
                  </strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong>{order.paymentStatus}</strong>
                </div>

                <div>
                  <span>Total</span>
                  <strong>₹{order.totalAmount}</strong>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {totalPages > 0 && (
        <div className="admin-pagination">
          <button
            onClick={() => setCurrentPage((page) => page - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
