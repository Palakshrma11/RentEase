import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./AdminDamage.css";

function AdminDamage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("renteaseToken");

  const [editData, setEditData] = useState({});

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchReports = async () => {
    try {
      setLoading(true);

      const response = await API.get("/damage/all", {
        headers
      });

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.reports || [];

      setReports(data);

      const initialData = {};

      data.forEach((report) => {
        initialData[report._id] = {
          status: report.status,
          repairCost: report.repairCost || 0,
          adminNotes: report.adminNotes || ""
        };
      });

      setEditData(initialData);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load damage reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleChange = (id, field, value) => {
    setEditData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  const updateReport = async (id) => {
    try {
      setMessage("");
      setError("");

      const data = editData[id];

      await API.patch(
        `/damage/${id}`,
        {
          status: data.status,
          repairCost: Number(data.repairCost),
          adminNotes: data.adminNotes
        },
        { headers }
      );

      setMessage("Damage report updated successfully!");

      await fetchReports();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update damage report."
      );
    }
  };

  if (loading) {
    return <h2>Loading damage reports...</h2>;
  }

  return (
    <div className="admin-damage-page">
      <h1>Damaged Product Management</h1>

      <p>View and manage customer damage reports.</p>

      {message && (
        <div className="damage-success">{message}</div>
      )}

      {error && (
        <div className="damage-error">{error}</div>
      )}

      <div className="damage-summary">
        <div>
          <h3>{reports.length}</h3>
          <p>Total Reports</p>
        </div>

        <div>
          <h3>
            {reports.filter((r) => r.status === "Reported").length}
          </h3>
          <p>New Reports</p>
        </div>

        <div>
          <h3>
            {reports.filter((r) => r.status === "Repairing").length}
          </h3>
          <p>Under Repair</p>
        </div>

        <div>
          <h3>
            {reports.filter((r) => r.status === "Repaired").length}
          </h3>
          <p>Repaired</p>
        </div>
      </div>

      <h2>Customer Damage Reports</h2>

      {reports.length === 0 ? (
        <p>No damage reports available.</p>
      ) : (
        <div className="admin-damage-list">
          {reports.map((report) => (
            <div className="admin-damage-card" key={report._id}>
              <div className="damage-card-heading">
                <h3>{report.productName}</h3>

                <span className={`damage-status ${report.status
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}>
                  {report.status}
                </span>
              </div>

              <div className="damage-details">
                <p>
                  <strong>Customer:</strong> {report.customer?.name}
                </p>

                <p>
                  <strong>Email:</strong> {report.customer?.email}
                </p>

                <p>
                  <strong>Phone:</strong> {report.customer?.phone}
                </p>

                <p>
                  <strong>Order ID:</strong> {report.orderId}
                </p>

                <p>
                  <strong>Product ID:</strong> {report.productId}
                </p>

                <p>
                  <strong>Damage Type:</strong> {report.damageType}
                </p>

                <p>
                  <strong>Description:</strong> {report.description}
                </p>

                <p>
                  <strong>Reported On:</strong>{" "}
                  {new Date(report.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="damage-admin-controls">
                <label>Update Status</label>

                <select
                  value={editData[report._id]?.status || report.status}
                  onChange={(e) =>
                    handleChange(report._id, "status", e.target.value)
                  }
                >
                  <option value="Reported">Reported</option>
                  <option value="Under Inspection">Under Inspection</option>
                  <option value="Repairing">Repairing</option>
                  <option value="Repaired">Repaired</option>
                  <option value="Unusable">Unusable</option>
                </select>

                <label>Repair Cost (₹)</label>

                <input
                  type="number"
                  min="0"
                  value={editData[report._id]?.repairCost ?? 0}
                  onChange={(e) =>
                    handleChange(report._id, "repairCost", e.target.value)
                  }
                />

                <label>Admin Notes</label>

                <textarea
                  rows="3"
                  value={editData[report._id]?.adminNotes || ""}
                  onChange={(e) =>
                    handleChange(report._id, "adminNotes", e.target.value)
                  }
                  placeholder="Enter repair details or admin remarks..."
                />

                <button onClick={() => updateReport(report._id)}>
                  Save Changes
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDamage;