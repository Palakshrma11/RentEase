import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./AdminDisputes.css";

function AdminDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editData, setEditData] = useState({});

  const token = localStorage.getItem("renteaseToken");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  // FETCH ALL DISPUTES

  const fetchDisputes = async () => {
    try {
      setLoading(true);

      const response = await API.get("/disputes/all", { headers });

      const data = response.data.disputes || [];

      setDisputes(data);

      const initialData = {};

      data.forEach((dispute) => {
        initialData[dispute._id] = {
          status: dispute.status,
          adminResponse: dispute.adminResponse || "",
          resolutionNotes: dispute.resolutionNotes || ""
        };
      });

      setEditData(initialData);
      setError("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load disputes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, []);

  // HANDLE INPUT CHANGES

  const handleChange = (id, field, value) => {
    setEditData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  // UPDATE DISPUTE

  const updateDispute = async (id) => {
    setError("");
    setMessage("");

    try {
      await API.patch(
        `/disputes/${id}`,
        editData[id],
        { headers }
      );

      setMessage("Dispute updated successfully!");

      await fetchDisputes();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update dispute."
      );
    }
  };

  if (loading) {
    return <h2 className="admin-dispute-loading">Loading disputes...</h2>;
  }

  return (
    <div className="admin-dispute-page">

      <h1>Dispute Management</h1>

      <p>Review customer complaints and manage their resolutions.</p>

      {message && (
        <div className="admin-dispute-success">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-dispute-error">
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="admin-dispute-summary">

        <div>
          <h3>{disputes.length}</h3>
          <p>Total Disputes</p>
        </div>

        <div>
          <h3>
            {disputes.filter(d => d.status === "Open").length}
          </h3>
          <p>Open</p>
        </div>

        <div>
          <h3>
            {disputes.filter(
              d => ["Under Review", "In Progress"].includes(d.status)
            ).length}
          </h3>
          <p>In Progress</p>
        </div>

        <div>
          <h3>
            {disputes.filter(d => d.status === "Resolved").length}
          </h3>
          <p>Resolved</p>
        </div>

      </div>

      {/* ALL DISPUTES */}

      <h2>All Customer Disputes</h2>

      {disputes.length === 0 ? (

        <p className="admin-no-disputes">
          No customer disputes found.
        </p>

      ) : (

        disputes.map((dispute) => {

          const data = editData[dispute._id] || {};

          return (

            <div className="admin-dispute-card" key={dispute._id}>

              <div className="admin-dispute-card-header">

                <h3>{dispute.subject}</h3>

                <span className={`admin-dispute-status ${
                  dispute.status.toLowerCase().replace(/\s+/g, "-")
                }`}>
                  {dispute.status}
                </span>

              </div>

              <div className="admin-dispute-details">

                <p>
                  <strong>Customer:</strong> {dispute.customer?.name}
                </p>

                <p>
                  <strong>Email:</strong> {dispute.customer?.email}
                </p>

                <p>
                  <strong>Phone:</strong> {dispute.customer?.phone}
                </p>

                <p>
                  <strong>Order ID:</strong>{" "}
                  {dispute.orderId?._id || dispute.orderId}
                </p>

                <p>
                  <strong>Category:</strong> {dispute.disputeType}
                </p>

                <p>
                  <strong>Description:</strong> {dispute.description}
                </p>

                <p>
                  <strong>Submitted:</strong>{" "}
                  {new Date(dispute.createdAt).toLocaleDateString()}
                </p>

              </div>

              {/* ADMIN UPDATE FORM */}

              <div className="admin-dispute-edit">

                <label>Update Status</label>

                <select
                  value={data.status || "Open"}
                  onChange={(e) =>
                    handleChange(dispute._id, "status", e.target.value)
                  }
                >
                  <option>Open</option>
                  <option>Under Review</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Rejected</option>
                </select>

                <label>Admin Response</label>

                <textarea
                  rows="3"
                  value={data.adminResponse || ""}
                  onChange={(e) =>
                    handleChange(
                      dispute._id,
                      "adminResponse",
                      e.target.value
                    )
                  }
                  placeholder="Enter your response to the customer"
                />

                <label>Resolution Notes</label>

                <textarea
                  rows="3"
                  value={data.resolutionNotes || ""}
                  onChange={(e) =>
                    handleChange(
                      dispute._id,
                      "resolutionNotes",
                      e.target.value
                    )
                  }
                  placeholder="Enter resolution details"
                />

                <button
                  type="button"
                  onClick={() => updateDispute(dispute._id)}
                >
                  Save Changes
                </button>

              </div>

            </div>

          );

        })

      )}

    </div>
  );
}

export default AdminDisputes;
