import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../api/api.js";

function CustomerRentals() {
  const { email } = useParams();
  const navigate = useNavigate();

  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const customerEmail = email?.toLowerCase();

  useEffect(() => {
    const fetchCustomerRentals = async () => {
      try {
        const token = localStorage.getItem("renteaseToken");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await API.get("/orders/all", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const allOrders = response.data.orders || [];

        const customerOrders = allOrders.filter(
          (order) =>
            order.customer?.email?.toLowerCase() === customerEmail
        );

        setRentals(customerOrders);
      } catch (err) {
        console.error("Customer Rentals Error:", err);

        if (err.response?.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.removeItem("renteaseToken");
          navigate("/login");
        } else if (err.response?.status === 403) {
          setError("Access denied. Admin permission required.");
        } else {
          setError("Unable to load customer rental history.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerRentals();
  }, [customerEmail, navigate]);

  const customer = rentals[0]?.customer;

  if (loading) {
    return <h2 style={{ textAlign: "center", margin: "50px" }}>
      Loading customer rentals...
    </h2>;
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", margin: "50px" }}>
        <h2>{error}</h2>
        <Link to="/admin">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: "1100px",
      margin: "40px auto",
      padding: "20px"
    }}>

      <Link
        to="/admin"
        style={{
          display: "inline-block",
          marginBottom: "25px",
          color: "#16834a",
          textDecoration: "none",
          fontWeight: "bold"
        }}
      >
        ← Back to Admin Dashboard
      </Link>

      <h1 style={{ color: "#174b32" }}>
        Customer Rental History
      </h1>

      <div style={{
        background: "#f1f8f3",
        padding: "20px",
        borderRadius: "12px",
        marginBottom: "25px"
      }}>
        <h2>{customer?.name || "Customer"}</h2>
        <p>Email: {customerEmail}</p>
        {customer?.phone && <p>Phone: {customer.phone}</p>}
        <h3>Total Orders: {rentals.length}</h3>
      </div>

      {rentals.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "40px",
          background: "#f9f9f9",
          borderRadius: "10px"
        }}>
          <h2>No Rentals Found</h2>
          <p>This customer has not placed any rental orders yet.</p>
        </div>
      ) : (
        rentals.map((order) => (
          <div
            key={order._id}
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8e4",
              borderRadius: "12px",
              padding: "22px",
              marginBottom: "20px",
              boxShadow: "0 3px 12px rgba(0,0,0,0.05)"
            }}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "10px"
            }}>
              <h3>Order ID: {order._id}</h3>

              <strong style={{ color: "#16834a" }}>
                {order.status}
              </strong>
            </div>

            <p>
              Order Date:{" "}
              {new Date(order.createdAt).toLocaleDateString()}
            </p>

            <h3>Rented Products</h3>

            {order.products?.map((product, index) => (
              <div
                key={index}
                style={{
                  padding: "12px",
                  background: "#f8faf9",
                  borderRadius: "8px",
                  marginBottom: "10px"
                }}
              >
                <h4>{product.name}</h4>
                <p>Category: {product.category}</p>
                <p>Monthly Rent: ₹{product.price}</p>
                <p>Security Deposit: ₹{product.deposit}</p>
                <p>Rental Tenure: {product.tenure} months</p>
              </div>
            ))}

            <hr />

            <p>
              <strong>Total Rent:</strong> ₹{order.totalRent}
            </p>

            <p>
              <strong>Total Deposit:</strong> ₹{order.totalDeposit}
            </p>

            <h3>
              Total Amount: ₹{order.totalAmount}
            </h3>

            <p>
              <strong>Payment Method:</strong> {order.payment}
            </p>

            <p>
              <strong>Delivery Date:</strong>{" "}
              {new Date(order.deliveryDate).toLocaleDateString()}
            </p>

            <p>
              <strong>Delivery Address:</strong>{" "}
              {order.customer?.address}, {order.customer?.city} -{" "}
              {order.customer?.pincode}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default CustomerRentals;