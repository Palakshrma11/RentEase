import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api.js";

function AdminOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const statuses = [
  "Order Placed",
  "Confirmed",
  "Out for Delivery",
  "Delivered",
  "Rental Active",
  "Cancelled"
];

  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("renteaseToken");

      if (!token) {
        alert("Please login first.");
        navigate("/login");
        return;
      }

      const response = await API.get("/orders/all", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setOrders(response.data.orders || []);

    } catch (error) {
      console.error("Fetch Orders Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        navigate("/login");
      } else if (error.response?.status === 403) {
        alert("Admin permission required.");
        navigate("/");
      } else {
        alert("Unable to load customer orders.");
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem("renteaseToken");

      await API.put(
        `/orders/${orderId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Order status updated successfully!");

      fetchOrders();

    } catch (error) {
      console.error("Update Status Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update order status."
      );
    }
  };

  if (loading) {
    return <h2>Loading customer orders...</h2>;
  }

  return (
    <div className="admin-orders">

      <h1>Customer Orders Management</h1>

      <p>Manage all customer rental orders.</p>

      <h2>Total Orders: {orders.length}</h2>

      {orders.length === 0 ? (
        <p>No customer orders found.</p>
      ) : (

        <div className="admin-orders-list">

          {orders.map((order) => (

            <div className="admin-order-card" key={order._id}>

              <h2>
                Order #{order._id.slice(-6).toUpperCase()}
              </h2>

              <p>
                <strong>Order Date:</strong>{" "}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>

              <hr />

              <h3>Customer Details</h3>

              <p>Name: {order.customer?.name}</p>
              <p>Email: {order.customer?.email}</p>
              <p>Phone: {order.customer?.phone}</p>

              <p>
                Address: {order.customer?.address},{" "}
                {order.customer?.city} - {order.customer?.pincode}
              </p>

              <hr />

              <h3>Rented Products</h3>

              {order.products?.map((product, index) => (

                <div key={index} className="admin-order-product">

                  {product.image && (
                    <img
                      src={product.image}
                      alt={product.name}
                      width="100"
                    />
                  )}

                  <h4>{product.name}</h4>

                  <p>Category: {product.category}</p>

                  <p>Monthly Rent: ₹{product.price}</p>

                  <p>Tenure: {product.tenure} Months</p>

                  <p>Security Deposit: ₹{product.deposit}</p>

                </div>

              ))}

              <hr />

              <h3>Payment Details</h3>

              <p>Total Rent: ₹{order.totalRent}</p>

              <p>Security Deposit: ₹{order.totalDeposit}</p>

              <h3>Total Amount: ₹{order.totalAmount}</h3>

              <p>Payment Method: {order.payment}</p>

              <p>
                Delivery Date:{" "}
                {new Date(order.deliveryDate).toLocaleDateString()}
              </p>

              <hr />

              <h3>Order Status</h3>

              <select
                value={order.status}
                onChange={(e) =>
                  updateStatus(order._id, e.target.value)
                }
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default AdminOrders;