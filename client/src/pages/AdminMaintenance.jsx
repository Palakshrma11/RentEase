import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import { Link } from "react-router-dom";
import "./AdminMaintenance.css";

function AdminMaintenance() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [notes, setNotes] = useState({});

  const token = localStorage.getItem("renteaseToken");

  const fetchRequests = async () => {
    try {
      const response = await API.get("/maintenance/all", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setRequests(response.data.requests || []);
      setError("");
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

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      await API.patch(
        `/maintenance/${id}/status`,
        {
          status,
          adminNotes: notes[id] || ""
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Maintenance request updated successfully!");

      await fetchRequests();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update maintenance request."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  const requestedCount = requests.filter(
    (r) => r.status === "Requested"
  ).length;

  const progressCount = requests.filter(
    (r) => r.status === "In Progress"
  ).length;

  const resolvedCount = requests.filter(
    (r) => r.status === "Resolved"
  ).length;

  return (
    <div className="admin-maintenance-page">

      <div className="admin-maintenance-header">
        <div>
          <h1>Maintenance Management</h1>
          <p>Manage customer repair and maintenance requests.</p>
        </div>

        <Link to="/admin" className="maintenance-back-btn">
          Back to Dashboard
        </Link>
      </div>

      <div className="admin-maintenance-stats">

        <div className="maintenance-stat-card">
          <h3>Total Requests</h3>
          <h2>{requests.length}</h2>
        </div>

        <div className="maintenance-stat-card">
          <h3>Requested</h3>
          <h2>{requestedCount}</h2>
        </div>

        <div className="maintenance-stat-card">
          <h3>In Progress</h3>
          <h2>{progressCount}</h2>
        </div>

        <div className="maintenance-stat-card">
          <h3>Resolved</h3>
          <h2>{resolvedCount}</h2>
        </div>

      </div>

      <div className="admin-maintenance-content">

        <h2>Customer Maintenance Requests</h2>

        {loading ? (
          <p>Loading maintenance requests...</p>
        ) : error ? (
          <p className="maintenance-error">{error}</p>
        ) : requests.length === 0 ? (
          <div className="admin-maintenance-empty">
            <h3>No Maintenance Requests</h3>
            <p>Customer requests will appear here.</p>
          </div>
        ) : (

          <div className="admin-maintenance-grid">

            {requests.map((request) => (

              <div className="admin-maintenance-card" key={request._id}>

                <div className="admin-maintenance-card-header">
                  <h3>{request.productName}</h3>

                  <span className={`admin-maintenance-status ${getStatusClass(request.status)}`}>
                    {request.status}
                  </span>
                </div>

                <div className="admin-maintenance-details">

                  <p>
                    <strong>Customer:</strong> {request.customer?.name}
                  </p>

                  <p>
                    <strong>Email:</strong> {request.customer?.email}
                  </p>

                  <p>
                    <strong>Phone:</strong> {request.customer?.phone}
                  </p>

                  <p>
                    <strong>Issue Type:</strong> {request.issueType}
                  </p>

                  <p>
                    <strong>Description:</strong> {request.description}
                  </p>

                  <p>
                    <strong>Submitted:</strong>{" "}
                    {new Date(request.createdAt).toLocaleDateString()}
                  </p>

                </div>

                <label>Admin Notes</label>

                <textarea
                  value={
                    notes[request._id] ??
                    request.adminNotes ??
                    ""
                  }
                  onChange={(e) =>
                    setNotes({
                      ...notes,
                      [request._id]: e.target.value
                    })
                  }
                  placeholder="Write maintenance update..."
                  rows="3"
                />

                <div className="admin-maintenance-actions">

                  {request.status === "Requested" && (
                    <>
                      <button
                        disabled={updatingId === request._id}
                        onClick={() =>
                          updateStatus(request._id, "In Progress")
                        }
                      >
                        Start Work
                      </button>

                      <button
                        className="maintenance-reject-btn"
                        disabled={updatingId === request._id}
                        onClick={() =>
                          updateStatus(request._id, "Rejected")
                        }
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {request.status === "In Progress" && (
                    <button
                      disabled={updatingId === request._id}
                      onClick={() =>
                        updateStatus(request._id, "Resolved")
                      }
                    >
                      Mark as Resolved
                    </button>
                  )}

                  {request.status === "Resolved" && (
                    <p className="maintenance-completed">
                      Request completed successfully.
                    </p>
                  )}

                  {request.status === "Rejected" && (
                    <p className="maintenance-rejected">
                      This request was rejected.
                    </p>
                  )}

                </div>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default AdminMaintenance;