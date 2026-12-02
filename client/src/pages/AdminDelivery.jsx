import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./AdminDelivery.css";

function AdminDelivery() {
  const [deliveries, setDeliveries] = useState([]);
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editData, setEditData] = useState({});

  const token = localStorage.getItem("renteaseToken");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchDeliveries = async () => {
    try {
      setLoading(true);

      const response = await API.get("/delivery/all", { headers });

      const data = response.data.deliveries || [];

      setDeliveries(data);

      const initialData = {};

      data.forEach((delivery) => {
        initialData[delivery._id] = {
          deliveryDate: delivery.deliveryDate
            ? delivery.deliveryDate.substring(0, 10)
            : "",
          deliveryStatus: delivery.deliveryStatus,
          trackingNumber: delivery.trackingNumber || "",
          pickupDate: delivery.pickupDate
            ? delivery.pickupDate.substring(0, 10)
            : "",
          pickupStatus: delivery.pickupStatus,
          assignedStaff: delivery.assignedStaff || "",
          adminNotes: delivery.adminNotes || ""
        };
      });

      setEditData(initialData);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load delivery records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const createDelivery = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      await API.post(
        `/delivery/${orderId.trim()}`,
        {},
        { headers }
      );

      setMessage("Delivery record created successfully!");
      setOrderId("");

      fetchDeliveries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create delivery record."
      );
    }
  };

  const handleChange = (id, field, value) => {
    setEditData((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value
      }
    }));
  };

  const updateDelivery = async (id) => {
    setError("");
    setMessage("");

    try {
      await API.patch(
        `/delivery/${id}`,
        editData[id],
        { headers }
      );

      setMessage("Delivery information updated successfully!");

      await fetchDeliveries();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update delivery."
      );
    }
  };

  if (loading) {
    return <h2>Loading delivery records...</h2>;
  }

  return (
    <div className="admin-delivery-page">
      <h1>Delivery & Pickup Management</h1>

      <p>Manage customer deliveries and product pickups.</p>

      {message && <div className="delivery-success">{message}</div>}
      {error && <div className="delivery-error">{error}</div>}

      <div className="delivery-create-section">
        <h2>Create Delivery Record</h2>

        <form onSubmit={createDelivery}>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter customer Order ID"
            required
          />

          <button type="submit">
            Create Delivery
          </button>
        </form>
      </div>

      <div className="delivery-summary">
        <div>
          <h3>{deliveries.length}</h3>
          <p>Total Deliveries</p>
        </div>

        <div>
          <h3>
            {deliveries.filter(
              (d) => d.deliveryStatus === "Pending"
            ).length}
          </h3>
          <p>Pending</p>
        </div>

        <div>
          <h3>
            {deliveries.filter(
              (d) => d.deliveryStatus === "Delivered"
            ).length}
          </h3>
          <p>Delivered</p>
        </div>

        <div>
          <h3>
            {deliveries.filter(
              (d) => d.pickupStatus === "Picked Up"
            ).length}
          </h3>
          <p>Picked Up</p>
        </div>
      </div>

      <h2>All Delivery Records</h2>

      {deliveries.length === 0 ? (
        <p>No delivery records found.</p>
      ) : (
        deliveries.map((delivery) => {
          const data = editData[delivery._id] || {};

          return (
            <div className="admin-delivery-card" key={delivery._id}>
              <h3>{delivery.customer?.name}</h3>

              <p><strong>Email:</strong> {delivery.customer?.email}</p>
              <p><strong>Phone:</strong> {delivery.customer?.phone}</p>
              <p><strong>Order ID:</strong> {delivery.orderId}</p>
              <p><strong>Address:</strong> {delivery.deliveryAddress}</p>

              <div className="delivery-edit-form">
                <label>Delivery Date</label>
                <input
                  type="date"
                  value={data.deliveryDate || ""}
                  onChange={(e) =>
                    handleChange(delivery._id, "deliveryDate", e.target.value)
                  }
                />

                <label>Delivery Status</label>
                <select
                  value={data.deliveryStatus || "Pending"}
                  onChange={(e) =>
                    handleChange(delivery._id, "deliveryStatus", e.target.value)
                  }
                >
                  <option>Pending</option>
                  <option>Scheduled</option>
                  <option>Dispatched</option>
                  <option>Out for Delivery</option>
                  <option>Delivered</option>
                  <option>Failed</option>
                  <option>Cancelled</option>
                </select>

                <label>Tracking Number</label>
                <input
                  type="text"
                  value={data.trackingNumber || ""}
                  onChange={(e) =>
                    handleChange(delivery._id, "trackingNumber", e.target.value)
                  }
                  placeholder="Enter tracking number"
                />

                <label>Pickup Date</label>
                <input
                  type="date"
                  value={data.pickupDate || ""}
                  onChange={(e) =>
                    handleChange(delivery._id, "pickupDate", e.target.value)
                  }
                />

                <label>Pickup Status</label>
                <select
                  value={data.pickupStatus || "Not Scheduled"}
                  onChange={(e) =>
                    handleChange(delivery._id, "pickupStatus", e.target.value)
                  }
                >
                  <option>Not Scheduled</option>
                  <option>Scheduled</option>
                  <option>Pickup Assigned</option>
                  <option>Picked Up</option>
                  <option>Failed</option>
                  <option>Cancelled</option>
                </select>

                <label>Assigned Staff</label>
                <input
                  type="text"
                  value={data.assignedStaff || ""}
                  onChange={(e) =>
                    handleChange(delivery._id, "assignedStaff", e.target.value)
                  }
                  placeholder="Enter staff name"
                />

                <label>Admin Notes</label>
                <textarea
                  rows="3"
                  value={data.adminNotes || ""}
                  onChange={(e) =>
                    handleChange(delivery._id, "adminNotes", e.target.value)
                  }
                  placeholder="Enter delivery or pickup notes"
                />

                <button
                  type="button"
                  onClick={() => updateDelivery(delivery._id)}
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

export default AdminDelivery;