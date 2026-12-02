import React, { useState } from "react";
import API from "../api/api.js";

function CheckServiceArea() {
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkAvailability = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await API.get(
        `/service-areas/check/${pincode}`
      );

      setResult({
        available: true,
        message: response.data.message,
        city: response.data.serviceArea.city,
        state: response.data.serviceArea.state,
        charge: response.data.serviceArea.deliveryCharge
      });

    } catch (error) {
      setResult({
        available: false,
        message:
          error.response?.data?.message ||
          "Unable to check availability. Please try again."
      });

    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      minHeight: "75vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "40px 20px",
      background: "#f5f8f5",
      boxSizing: "border-box"
    },
    card: {
      width: "100%",
      maxWidth: "550px",
      padding: "40px 30px",
      background: "#ffffff",
      borderRadius: "18px",
      textAlign: "center",
      boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
      boxSizing: "border-box"
    },
    icon: {
      fontSize: "48px",
      marginBottom: "15px"
    },
    heading: {
      color: "#174b35",
      fontSize: "30px",
      fontWeight: "800",
      marginBottom: "12px"
    },
    description: {
      color: "#777",
      fontSize: "15px",
      lineHeight: "1.7",
      marginBottom: "28px"
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "15px"
    },
    input: {
      width: "100%",
      padding: "15px",
      border: "1px solid #d9e1db",
      borderRadius: "9px",
      fontSize: "16px",
      outline: "none",
      boxSizing: "border-box",
      textAlign: "center",
      letterSpacing: "2px"
    },
    button: {
      width: "100%",
      padding: "15px",
      background: "#174b35",
      color: "white",
      border: "none",
      borderRadius: "9px",
      fontSize: "16px",
      fontWeight: "700",
      cursor: loading ? "not-allowed" : "pointer",
      opacity: loading ? 0.7 : 1
    },
    result: {
      marginTop: "25px",
      padding: "20px",
      borderRadius: "10px",
      textAlign: "left",
      lineHeight: "1.6"
    }
  };

  return (
    <div style={styles.page}>

      <div style={styles.card}>

        <div style={styles.icon}>📍</div>

        <h1 style={styles.heading}>
          Check Delivery Availability
        </h1>

        <p style={styles.description}>
          Enter your PIN code to check whether RentEase
          delivers to your location.
        </p>

        <form onSubmit={checkAvailability} style={styles.form}>

          <input
            type="text"
            placeholder="Enter 6-digit PIN Code"
            value={pincode}
            onChange={(e) => {
              setPincode(
                e.target.value.replace(/\D/g, "").slice(0, 6)
              );
              setResult(null);
            }}
            pattern="[1-9][0-9]{5}"
            maxLength="6"
            required
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading}
            style={styles.button}
          >
            {loading ? "Checking..." : "Check Availability"}
          </button>

        </form>

        {result && (
          <div
            style={{
              ...styles.result,
              background: result.available ? "#e8f6ed" : "#fff0f0",
              border: result.available
                ? "1px solid #a8dfb9"
                : "1px solid #f0b8b8",
              color: result.available ? "#17643a" : "#b52e2e"
            }}
          >

            <h3>
              {result.available
                ? "✓ Delivery Available!"
                : "✕ Not Available"}
            </h3>

            <p>{result.message}</p>

            {result.available && (
              <>
                <p><strong>City:</strong> {result.city}</p>
                <p><strong>State:</strong> {result.state}</p>
                <p><strong>Delivery Charge:</strong> ₹{result.charge}</p>
              </>
            )}

          </div>
        )}

      </div>

    </div>
  );
}

export default CheckServiceArea;