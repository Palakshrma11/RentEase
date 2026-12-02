import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./CustomerDelivery.css";

function CustomerDelivery() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const token = localStorage.getItem("renteaseToken");

      const response = await API.get("/delivery/my-deliveries", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setDeliveries(response.data.deliveries || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your delivery details."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h2>Loading delivery details...</h2>;
  }

  return (
    <div className="customer-delivery">
      <h1>My Delivery Tracking</h1>
      <p>Track your product delivery and pickup details.</p>

      {error && <p>{error}</p>}

      {deliveries.length === 0 && !error ? (
        <p>No delivery records found yet.</p>
      ) : (
        deliveries.map((delivery) => (
          <div className="customer-delivery-card" key={delivery._id}>
            <h2>Delivery Information</h2>

            <p>
              <strong>Order ID:</strong> {delivery.orderId}
            </p>

            <p>
              <strong>Delivery Address:</strong>{" "}
              {delivery.deliveryAddress}
            </p>

            <p>
              <strong>Delivery Date:</strong>{" "}
              {delivery.deliveryDate
                ? new Date(delivery.deliveryDate).toLocaleDateString()
                : "Not scheduled"}
            </p>

            <p>
              <strong>Delivery Status:</strong>{" "}
              {delivery.deliveryStatus}
            </p>

            <p>
              <strong>Tracking Number:</strong>{" "}
              {delivery.trackingNumber || "Not available"}
            </p>

            <hr />

            <h2>Pickup Information</h2>

            <p>
              <strong>Pickup Date:</strong>{" "}
              {delivery.pickupDate
                ? new Date(delivery.pickupDate).toLocaleDateString()
                : "Not scheduled"}
            </p>

            <p>
              <strong>Pickup Status:</strong>{" "}
              {delivery.pickupStatus}
            </p>

            <p>
              <strong>Assigned Staff:</strong>{" "}
              {delivery.assignedStaff || "Not assigned"}
            </p>

            {delivery.adminNotes && (
              <p>
                <strong>Additional Information:</strong>{" "}
                {delivery.adminNotes}
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default CustomerDelivery;