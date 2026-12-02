import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./Maintenance.css";

function Maintenance() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    orderId: "",
    productId: "",
    issueType: "Repair",
    description: ""
  });

  const token = localStorage.getItem("renteaseToken");

  const fetchRequests = async () => {
    try {
      const response = await API.get("/maintenance/my-requests", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setRequests(response.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load maintenance requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.orderId || !form.productId) {
      alert("Please enter your Order ID and Product ID.");
      return;
    }

    try {
      await API.post(
        `/maintenance/${form.orderId}/products/${form.productId}`,
        {
          issueType: form.issueType,
          description: form.description
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Maintenance request submitted successfully!");

      setForm({
        orderId: "",
        productId: "",
        issueType: "Repair",
        description: ""
      });

      setError("");
      fetchRequests();
    } catch (error) {
  console.log("STATUS:", error.response?.status);
  console.log("BACKEND MESSAGE:", error.response?.data);
  console.log("REQUEST URL:", error.config?.url);

  alert(
    error.response?.data?.message ||
    "Unable to submit maintenance request."
  );
}
  };

  const statusClass = (status) => {
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <div className="maintenance-page">
      <div className="maintenance-header">
        <h1>Maintenance Support</h1>
        <p>Report issues with your rented furniture and appliances.</p>
      </div>

      <div className="maintenance-container">
        <section className="maintenance-form-card">
          <h2>Submit a Maintenance Request</h2>

          <form onSubmit={handleSubmit}>
            <label>Order ID</label>
            <input
              type="text"
              name="orderId"
              value={form.orderId}
              onChange={handleChange}
              placeholder="Enter your order ID"
              required
            />

            <label>Product ID</label>
            <input
              type="text"
              name="productId"
              value={form.productId}
              onChange={handleChange}
              placeholder="Enter your product ID"
              required
            />

            <label>Issue Type</label>
            <select
              name="issueType"
              value={form.issueType}
              onChange={handleChange}
            >
              <option value="Repair">Repair</option>
              <option value="Damage">Damage</option>
              <option value="Malfunction">Malfunction</option>
              <option value="Replacement">Replacement</option>
              <option value="Other">Other</option>
            </select>

            <label>Describe Your Problem</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Explain the issue you are facing..."
              rows="5"
              required
            />

            <button type="submit">
              Submit Request
            </button>
          </form>
        </section>

        <section className="maintenance-history">
          <h2>My Maintenance Requests</h2>

          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length === 0 ? (
            <p>No maintenance requests found.</p>
          ) : (
            requests.map((request) => (
              <div className="maintenance-request-card" key={request._id}>
                <h3>{request.productName}</h3>

                <p>
                  <strong>Issue:</strong> {request.issueType}
                </p>

                <p>
                  <strong>Description:</strong> {request.description}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(request.createdAt).toLocaleDateString()}
                </p>

                <span className={`maintenance-status ${statusClass(request.status)}`}>
                  {request.status}
                </span>

                {request.adminNotes && (
                  <p>
                    <strong>Admin Notes:</strong> {request.adminNotes}
                  </p>
                )}
              </div>
            ))
          )}

          {error && <p className="maintenance-error">{error}</p>}
        </section>
      </div>
    </div>
  );
}

export default Maintenance;