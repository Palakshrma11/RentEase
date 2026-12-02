import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./AdminServiceAreas.css";

function AdminServiceAreas() {
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    city: "",
    state: "",
    pincode: "",
    deliveryCharge: 0
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("renteaseToken");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const fetchAreas = async () => {
    try {
      const response = await API.get("/service-areas/all", {
        headers
      });

      setAreas(response.data.serviceAreas || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load service areas."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await API.put(`/service-areas/${editingId}`, form, {
          headers
        });

        setMessage("Service area updated successfully!");
      } else {
        await API.post("/service-areas", form, {
          headers
        });

        setMessage("Service area added successfully!");
      }

      setForm({
        city: "",
        state: "",
        pincode: "",
        deliveryCharge: 0
      });

      setEditingId(null);
      fetchAreas();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong."
      );
    }
  };

  const handleEdit = (area) => {
    setForm({
      city: area.city,
      state: area.state,
      pincode: area.pincode,
      deliveryCharge: area.deliveryCharge
    });

    setEditingId(area._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service area?")) {
      return;
    }

    try {
      await API.delete(`/service-areas/${id}`, {
        headers
      });

      setMessage("Service area deleted successfully!");
      fetchAreas();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to delete service area."
      );
    }
  };

  const toggleStatus = async (area) => {
    try {
      await API.put(
        `/service-areas/${area._id}`,
        { isActive: !area.isActive },
        { headers }
      );

      setMessage("Service area status updated!");
      fetchAreas();

    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update status."
      );
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      city: "",
      state: "",
      pincode: "",
      deliveryCharge: 0
    });
  };

  return (
    <div className="service-area-page">

      <div className="service-area-header">
        <h1>Service Area Management</h1>
        <p>Manage RentEase delivery locations and charges.</p>
      </div>

      {message && (
        <div className="service-area-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <div className="service-area-form-card">
        <h2>{editingId ? "Update Service Area" : "Add New Service Area"}</h2>

        <form onSubmit={handleSubmit}>

          <div className="service-area-form-grid">

            <input
              type="text"
              name="city"
              placeholder="City"
              value={form.city}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="state"
              placeholder="State"
              value={form.state}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="pincode"
              placeholder="6-digit PIN Code"
              value={form.pincode}
              onChange={handleChange}
              pattern="[1-9][0-9]{5}"
              maxLength="6"
              required
            />

            <input
              type="number"
              name="deliveryCharge"
              placeholder="Delivery Charge"
              min="0"
              value={form.deliveryCharge}
              onChange={handleChange}
              required
            />

          </div>

          <div className="service-area-form-buttons">
            <button type="submit">
              {editingId ? "Update Area" : "Add Service Area"}
            </button>

            {editingId && (
              <button type="button" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      <div className="service-area-table-card">

        <h2>Available Service Areas ({areas.length})</h2>

        {loading ? (
          <p>Loading service areas...</p>
        ) : areas.length === 0 ? (
          <p>No service areas added yet.</p>
        ) : (

          <div className="service-area-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>City</th>
                  <th>State</th>
                  <th>PIN Code</th>
                  <th>Delivery Charge</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {areas.map((area) => (
                  <tr key={area._id}>
                    <td>{area.city}</td>
                    <td>{area.state}</td>
                    <td>{area.pincode}</td>
                    <td>₹{area.deliveryCharge}</td>

                    <td>
                      <span className={area.isActive ? "area-active" : "area-inactive"}>
                        {area.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="area-actions">
                      <button onClick={() => handleEdit(area)}>
                        Edit
                      </button>

                      <button onClick={() => toggleStatus(area)}>
                        {area.isActive ? "Disable" : "Enable"}
                      </button>

                      <button onClick={() => handleDelete(area._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}

      </div>

    </div>
  );
}

export default AdminServiceAreas;