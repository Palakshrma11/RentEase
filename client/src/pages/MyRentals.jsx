import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/api.js";

function MyRentals() {
  const user = JSON.parse(
    localStorage.getItem("renteaseCurrentUser") || "null"
  );

  const [myOrders, setMyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requesting, setRequesting] = useState("");

  const fetchMyOrders = async () => {
    try {
      const token = localStorage.getItem("renteaseToken");

      if (!token || !user) {
        setLoading(false);
        return;
      }

      const response = await API.get("/orders/my-orders", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setMyOrders(response.data.orders || []);

    } catch (err) {
      console.error("My Rentals Error:", err);
      setError(
        err.response?.data?.message || "Unable to load your rentals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  // REQUEST RETURN
  const handleReturnRequest = async (orderId, productId) => {
    if (!window.confirm("Are you sure you want to request a return?")) {
      return;
    }

    try {
      const token = localStorage.getItem("renteaseToken");

      setRequesting(productId);
      setError("");
      setSuccess("");

      const response = await API.post(
        `/orders/${orderId}/products/${productId}/return`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMyOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );

      setSuccess("Return request submitted successfully!");

    } catch (err) {
      console.error("Return Request Error:", err);
      setError(
        err.response?.data?.message || "Unable to submit return request."
      );
    } finally {
      setRequesting("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not started";
    return new Date(date).toLocaleDateString("en-IN");
  };

  if (!user) {
    return (
      <div className="rentals-page">
        <h2>Please login to view your rentals.</h2>
        <Link to="/login">Login Now</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rentals-page">
        <h2>Loading your rentals...</h2>
      </div>
    );
  }

  return (
    <div className="rentals-page">
      <h1>My Rentals</h1>
      <p>Track your furniture and appliance rentals.</p>

      {success && <p style={{ color: "green" }}>{success}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {myOrders.length === 0 ? (
        <div className="empty-rentals">
          <h2>No Rentals Found!</h2>
          <p>You haven't placed any rental orders yet.</p>
          <Link to="/products">Explore Products</Link>
        </div>
      ) : (
        myOrders.map((order) => (
          <div className="rental-card" key={order._id}>
            <h2>Order #{order._id}</h2>

            <p>
              <strong>Order Date:</strong> {formatDate(order.createdAt)}
            </p>

            <p>
              <strong>Delivery Date:</strong> {formatDate(order.deliveryDate)}
            </p>

            <p>
              <strong>Order Status:</strong> {order.status}
            </p>

            <h3>Rented Products</h3>

            {(order.products || []).map((item, index) => {
              const returnStatus = item.returnStatus || "Not Requested";
              const productId = item._id;

              const canRequestReturn =
                Boolean(item.rentalStartDate) &&
                returnStatus === "Not Requested" &&
                Boolean(productId);

              return (
                <div className="rental-product" key={productId || index}>
                  {item.image && (
                    <img src={item.image} alt={item.name} />
                  )}

                  <div>
                    <h4>{item.name}</h4>

                    <p>Monthly Rent: ₹{item.price}</p>
                    <p>Duration: {item.tenure} Months</p>
                    <p>Security Deposit: ₹{item.deposit}</p>

                    <p>
                      <strong>Rental Start Date:</strong>{" "}
                      {formatDate(item.rentalStartDate)}
                    </p>

                    <p>
                      <strong>Rental End Date:</strong>{" "}
                      {formatDate(item.rentalEndDate)}
                    </p>

                    <p>
                      <strong>Return Status:</strong> {returnStatus}
                    </p>

                    <p>
                      <strong>Deposit Refund Status:</strong>{" "}
                      {item.depositRefundStatus || "Pending"}
                    </p>

                    <p>
                      <strong>Refund Amount:</strong>{" "}
                      ₹{item.depositRefundAmount || 0}
                    </p>

                    {canRequestReturn && (
                      <button
                        onClick={() =>
                          handleReturnRequest(order._id, productId)
                        }
                        disabled={requesting === productId}
                        style={{
                          backgroundColor: "#e67e22",
                          color: "white",
                          padding: "12px 20px",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          marginTop: "12px"
                        }}
                      >
                        {requesting === productId
                          ? "Submitting..."
                          : "Request Return"}
                      </button>
                    )}

                    {returnStatus === "Requested" && (
                      <p style={{ color: "#e67e22" }}>
                        Your return request is awaiting admin approval.
                      </p>
                    )}

                    {returnStatus === "Approved" && (
                      <p style={{ color: "green" }}>
                        Your return request has been approved.
                      </p>
                    )}

                    {returnStatus === "Rejected" && (
                      <p style={{ color: "red" }}>
                        Your return request has been rejected.
                      </p>
                    )}

                    {returnStatus === "Returned" && (
                      <p style={{ color: "green" }}>
                        Product successfully returned!
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            <p>Total Rent: ₹{order.totalRent}</p>
            <p>Security Deposit: ₹{order.totalDeposit}</p>

            <h3 className="rental-total">
              Total Amount: ₹{order.totalAmount}
            </h3>
          </div>
        ))
      )}
    </div>
  );
}

export default MyRentals;