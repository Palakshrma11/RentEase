import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./DamageReport.css";

function DamageReport() {
  const [form, setForm] = useState({
    orderId: "",
    productId: "",
    damageType: "Physical Damage",
    description: ""
  });

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("renteaseToken");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchReports = async () => {
    try {
      const response = await API.get("/damage/my-reports", {
        headers
      });

      setReports(
        Array.isArray(response.data)
          ? response.data
          : response.data.reports || []
      );
    } catch (err) {
      console.error("Fetch damage reports:", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      await API.post(
        `/damage/${form.orderId}/products/${form.productId}`,
        {
          damageType: form.damageType,
          description: form.description
        },
        { headers }
      );

      setMessage("Damage report submitted successfully!");

      setForm({
        orderId: "",
        productId: "",
        damageType: "Physical Damage",
        description: ""
      });

      fetchReports();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit damage report."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="damage-report-page">
      <h2>Report Damaged Product</h2>

      <p>
        Report any damage to your rented furniture or appliances.
      </p>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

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
          placeholder="Enter product ID"
          required
        />

        <label>Damage Type</label>
        <select
          name="damageType"
          value={form.damageType}
          onChange={handleChange}
        >
          <option>Physical Damage</option>
          <option>Electrical Damage</option>
          <option>Water Damage</option>
          <option>Broken Parts</option>
          <option>Other</option>
        </select>

        <label>Damage Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the damage..."
          rows="5"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Damage Report"}
        </button>
      </form>

      <h2>My Damage Reports</h2>

      {reports.length === 0 ? (
        <p>No damage reports found.</p>
      ) : (
        reports.map((report) => (
          <div className="damage-report-card" key={report._id}>
            <h3>{report.productName}</h3>
            <p><strong>Damage:</strong> {report.damageType}</p>
            <p><strong>Description:</strong> {report.description}</p>
            <p><strong>Status:</strong> {report.status}</p>
            <p><strong>Repair Cost:</strong> ₹{report.repairCost || 0}</p>
            {report.adminNotes && (
              <p><strong>Admin Notes:</strong> {report.adminNotes}</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default DamageReport;