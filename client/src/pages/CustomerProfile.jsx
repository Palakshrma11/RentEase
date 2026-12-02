import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../api/api.js";

function CustomerProfile() {
  const { email } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCustomerProfile = async () => {
      try {
        const token = localStorage.getItem("renteaseToken");

        if (!token) {
          navigate("/login");
          return;
        }

        const config = {
          headers: {
            Authorization: `Bearer ${token}`
          }
        };

        const [usersResponse, ordersResponse] = await Promise.all([
          API.get("/auth/users", config),
          API.get("/orders/all", config)
        ]);

        const customerEmail = decodeURIComponent(email).toLowerCase();

        const selectedCustomer = (usersResponse.data.users || []).find(
          (user) => user.email?.toLowerCase() === customerEmail
        );

        if (!selectedCustomer) {
          setError("Customer not found.");
          return;
        }

        setCustomer(selectedCustomer);

        const customerOrders = (ordersResponse.data.orders || []).filter(
          (order) =>
            order.customer?.email?.toLowerCase() === customerEmail
        );

        setOrders(customerOrders);

      } catch (err) {
        console.error("Customer Profile Error:", err);

        if (err.response?.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.removeItem("renteaseToken");
          navigate("/login");
        } else if (err.response?.status === 403) {
          setError("Admin permission required.");
        } else {
          setError("Unable to load customer profile.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerProfile();
  }, [email, navigate]);

  const totalSpending = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  const activeRentals = orders.filter(
    (order) => order.status === "Rental Active"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  if (loading) {
    return <h2 style={{ textAlign: "center", margin: "50px" }}>
      Loading Customer Profile...
    </h2>;
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>{error}</h2>
        <Link to="/admin">Back to Dashboard</Link>
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div style={{
      maxWidth: "1100px",
      margin: "40px auto",
      padding: "20px"
    }}>

      <Link
        to="/admin"
        style={{
          color: "#16834a",
          textDecoration: "none",
          fontWeight: "bold"
        }}
      >
        ← Back to Admin Dashboard
      </Link>

      <h1 style={{ color: "#174b32", marginTop: "25px" }}>
        Customer Profile
      </h1>

      {/* CUSTOMER INFORMATION */}
      <div style={{
        background: "#f1f8f3",
        padding: "25px",
        borderRadius: "12px",
        marginTop: "20px"
      }}>

        <h2>{customer.name}</h2>

        <p><strong>Email:</strong> {customer.email}</p>

        <p><strong>Phone:</strong> {customer.phone}</p>

        <p>
          <strong>Registration Date:</strong>{" "}
          {customer.createdAt
            ? new Date(customer.createdAt).toLocaleDateString("en-IN")
            : "N/A"}
        </p>

      </div>

      {/* CUSTOMER STATISTICS */}
      <h2 style={{ marginTop: "30px" }}>
        Customer Statistics
      </h2>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "15px"
      }}>

        <div style={cardStyle}>
          <h3>Total Orders</h3>
          <h2>{orders.length}</h2>
        </div>

        <div style={cardStyle}>
          <h3>Total Spending</h3>
          <h2>₹{totalSpending.toLocaleString("en-IN")}</h2>
        </div>

        <div style={cardStyle}>
          <h3>Active Rentals</h3>
          <h2>{activeRentals}</h2>
        </div>

        <div style={cardStyle}>
          <h3>Cancelled Orders</h3>
          <h2>{cancelledOrders}</h2>
        </div>

      </div>

      {/* RENTAL HISTORY */}
      <h2 style={{ marginTop: "35px" }}>
        Complete Rental History
      </h2>

      {orders.length === 0 ? (

        <p>This customer has not placed any orders yet.</p>

      ) : (

        orders.map((order) => (

          <div
            key={order._id}
            style={{
              border: "1px solid #e2e8e4",
              borderRadius: "12px",
              padding: "20px",
              marginTop: "20px",
              background: "#ffffff"
            }}
          >

            <h3>
              Order #{order._id.slice(-6).toUpperCase()}
            </h3>

            <p>
              <strong>Order Date:</strong>{" "}
              {new Date(order.createdAt).toLocaleDateString("en-IN")}
            </p>

            <p>
              <strong>Status:</strong> {order.status}
            </p>

            <h4>Products</h4>

            {order.products?.map((product, index) => (

              <div
                key={index}
                style={{
                  background: "#f8faf9",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "10px"
                }}
              >
                <strong>{product.name}</strong>
                <p>Monthly Rent: ₹{product.price}</p>
                <p>Security Deposit: ₹{product.deposit}</p>
                <p>Tenure: {product.tenure} months</p>
              </div>

            ))}

            <h3>
              Total Amount: ₹{order.totalAmount}
            </h3>

            <p>
              <strong>Payment:</strong> {order.payment}
            </p>

          </div>

        ))

      )}

    </div>
  );
}

const cardStyle = {
  background: "#f1f8f3",
  padding: "20px",
  borderRadius: "12px",
  textAlign: "center",
  marginTop: "15px"
};

export default CustomerProfile;