import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./Dispute.css";

function Dispute() {
  const [orders, setOrders] = useState([]);
  const [disputes, setDisputes] = useState([]);

  const [orderId, setOrderId] = useState("");
  const [disputeType, setDisputeType] = useState("Payment Issue");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("renteaseToken");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  // FETCH CUSTOMER ORDERS AND DISPUTES

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [orderResponse, disputeResponse] = await Promise.all([
        API.get("/orders/my-orders", { headers }),
        API.get("/disputes/my-disputes", { headers })
      ]);

      setOrders(orderResponse.data.orders || []);
      setDisputes(disputeResponse.data.disputes || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your orders and disputes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // SUBMIT DISPUTE

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!orderId) {
      setError("Please select an order.");
      return;
    }

    if (!subject.trim() || !description.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setSubmitting(true);

      await API.post(
        `/disputes/${orderId}`,
        {
          disputeType,
          subject: subject.trim(),
          description: description.trim()
        },
        { headers }
      );

      setMessage("Your dispute has been submitted successfully!");

      setOrderId("");
      setDisputeType("Payment Issue");
      setSubject("");
      setDescription("");

      await fetchData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your dispute."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // LOADING

  if (loading) {
    return (
      <div className="dispute-loading">
        <h2>Loading your disputes...</h2>
      </div>
    );
  }

  return (
    <div className="dispute-page">

      <div className="dispute-header">
        <h1>Customer Dispute Center</h1>
        <p>
          Raise a complaint and track the progress of your dispute.
        </p>
      </div>

      {message && (
        <div className="dispute-success">
          {message}
        </div>
      )}

      {error && (
        <div className="dispute-error">
          {error}
        </div>
      )}

      {/* DISPUTE FORM */}

      <div className="dispute-form-card">

        <h2>Raise a New Dispute</h2>

        <form onSubmit={handleSubmit}>

          <label>Select Order</label>

          <select
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            required
          >
            <option value="">Choose your order</option>

            {orders.map((order) => (
              <option key={order._id} value={order._id}>
                Order #{order._id} - ₹{order.totalAmount}
              </option>
            ))}
          </select>

          <label>Dispute Category</label>

          <select
            value={disputeType}
            onChange={(e) => setDisputeType(e.target.value)}
            required
          >
            <option>Payment Issue</option>
            <option>Delivery Issue</option>
            <option>Product Quality</option>
            <option>Security Deposit</option>
            <option>Refund Issue</option>
            <option>Rental Issue</option>
            <option>Other</option>
          </select>

          <label>Subject</label>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter dispute subject"
            maxLength={150}
            required
          />

          <label>Describe Your Problem</label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain your issue in detail..."
            rows="5"
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Dispute"}
          </button>

        </form>
      </div>

      {/* CUSTOMER DISPUTE HISTORY */}

      <div className="my-disputes-section">

        <h2>My Disputes</h2>

        {disputes.length === 0 ? (
          <p className="no-disputes">
            You have not submitted any disputes yet.
          </p>
        ) : (

          disputes.map((dispute) => (

            <div className="dispute-card" key={dispute._id}>

              <div className="dispute-card-header">
                <h3>{dispute.subject}</h3>

                <span className={`dispute-status ${dispute.status
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}>
                  {dispute.status}
                </span>
              </div>

              <p>
                <strong>Category:</strong> {dispute.disputeType}
              </p>

              <p>
                <strong>Order ID:</strong> {dispute.orderId?._id || dispute.orderId}
              </p>

              <p>
                <strong>Description:</strong> {dispute.description}
              </p>

              <p>
                <strong>Submitted:</strong>{" "}
                {new Date(dispute.createdAt).toLocaleDateString()}
              </p>

              {dispute.adminResponse && (
                <div className="admin-dispute-response">
                  <strong>Admin Response:</strong>
                  <p>{dispute.adminResponse}</p>
                </div>
              )}

              {dispute.resolutionNotes && (
                <div className="admin-dispute-response">
                  <strong>Resolution Notes:</strong>
                  <p>{dispute.resolutionNotes}</p>
                </div>
              )}

            </div>

          ))

        )}

      </div>

    </div>
  );
}

export default Dispute;