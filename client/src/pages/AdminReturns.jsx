import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api.js";
import "./AdminReturns.css";

function AdminReturns() {
  const navigate = useNavigate();

  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  // FETCH RETURN REQUESTS
  const fetchReturns = async () => {
    try {
      setError("");

      const token = localStorage.getItem("renteaseToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await API.get("/orders/all", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const orders = response.data.orders || [];
      const returnRequests = [];

      orders.forEach((order) => {
        (order.products || []).forEach((product) => {
          if (
            ["Requested", "Approved", "Rejected", "Returned"].includes(
              product.returnStatus
            )
          ) {
            returnRequests.push({
              ...product,
              orderId: order._id,
              customer: order.customer
            });
          }
        });
      });

      setReturns(returnRequests);

    } catch (err) {
      console.error("Admin Returns Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load return requests."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  // UPDATE RETURN STATUS
  const updateReturn = async (item, data) => {
    const itemId = `${item.orderId}-${item._id}`;

    try {
      setUpdatingId(itemId);

      const token = localStorage.getItem("renteaseToken");

      await API.patch(
        `/orders/${item.orderId}/products/${item._id}/return-management`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Return updated successfully!");

      await fetchReturns();

    } catch (err) {
      console.error("Update Return Error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to update return request."
      );

    } finally {
      setUpdatingId("");
    }
  };

  if (loading) {
    return (
      <div className="admin-returns-page">
        <h2 className="returns-loading">
          Loading return requests...
        </h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-returns-page">
        <h2>{error}</h2>
        <button onClick={fetchReturns}>Try Again</button>
        <br /><br />
        <Link to="/admin">Back to Dashboard</Link>
      </div>
    );
  }

  const requestedCount = returns.filter(
    (item) => item.returnStatus === "Requested"
  ).length;

  const approvedCount = returns.filter(
    (item) => item.returnStatus === "Approved"
  ).length;

  const returnedCount = returns.filter(
    (item) => item.returnStatus === "Returned"
  ).length;

  return (
    <div className="admin-returns-page">

      {/* HEADER */}
      <div className="returns-header">
        <div>
          <h1>Manage Customer Returns</h1>
          <p>View and manage customer product return requests.</p>
        </div>

        <Link to="/admin" className="returns-back-btn">
          ← Back to Dashboard
        </Link>
      </div>

      {/* SUMMARY */}
      <div className="returns-summary">

        <div className="return-stat-card">
          <h3>Total Requests</h3>
          <h2>{returns.length}</h2>
        </div>

        <div className="return-stat-card">
          <h3>Pending Requests</h3>
          <h2>{requestedCount}</h2>
        </div>

        <div className="return-stat-card">
          <h3>Approved Returns</h3>
          <h2>{approvedCount}</h2>
        </div>

        <div className="return-stat-card">
          <h3>Completed Returns</h3>
          <h2>{returnedCount}</h2>
        </div>

      </div>

      {/* RETURN REQUESTS */}
      <div className="returns-section">

        <h2>Customer Return Requests</h2>

        {returns.length === 0 ? (

          <div className="returns-empty">
            <h3>No Return Requests Found</h3>
            <p>Customer return requests will appear here.</p>
          </div>

        ) : (

          returns.map((item) => {
            const itemId = `${item.orderId}-${item._id}`;
            const isUpdating = updatingId === itemId;

            return (
              <div className="return-card" key={itemId}>

                <div className="return-card-header">
                  <h3>{item.name}</h3>

                  <span
                    className={`return-status status-${item.returnStatus.toLowerCase()}`}
                  >
                    {item.returnStatus}
                  </span>
                </div>

                <div className="return-details">

                  {/* CUSTOMER */}
                  <div className="return-detail-box">
                    <h4>Customer Details</h4>

                    <p>
                      <strong>Name:</strong>{" "}
                      {item.customer?.name || "N/A"}
                    </p>

                    <p>
                      <strong>Email:</strong>{" "}
                      {item.customer?.email || "N/A"}
                    </p>

                    <p>
                      <strong>Phone:</strong>{" "}
                      {item.customer?.phone || "N/A"}
                    </p>
                  </div>

                  {/* PRODUCT */}
                  <div className="return-detail-box">
                    <h4>Product Details</h4>

                    <p>
                      <strong>Product:</strong> {item.name}
                    </p>

                    <p>
                      <strong>Monthly Rent:</strong> ₹{item.price}
                    </p>

                    <p>
                      <strong>Security Deposit:</strong> ₹{item.deposit}
                    </p>

                    <p>
                      <strong>Tenure:</strong> {item.tenure} months
                    </p>
                  </div>

                  {/* RETURN */}
                  <div className="return-detail-box">
                    <h4>Return Details</h4>

                    <p>
                      <strong>Order ID:</strong> {item.orderId}
                    </p>

                    <p>
                      <strong>Requested:</strong>{" "}
                      {item.returnRequestedAt
                        ? new Date(
                            item.returnRequestedAt
                          ).toLocaleDateString("en-IN")
                        : "N/A"}
                    </p>

                    <p>
                      <strong>Returned:</strong>{" "}
                      {item.returnedAt
                        ? new Date(
                            item.returnedAt
                          ).toLocaleDateString("en-IN")
                        : "Not returned"}
                    </p>
                  </div>

                  {/* REFUND */}
                  <div className="return-detail-box">
                    <h4>Deposit Refund</h4>

                    <p>
                      <strong>Status:</strong>{" "}
                      <span className="refund-status">
                        {item.depositRefundStatus || "Pending"}
                      </span>
                    </p>

                    <p>
                      <strong>Refund Amount:</strong>{" "}
                      ₹{item.depositRefundAmount || 0}
                    </p>
                  </div>

                </div>

                {/* ADMIN ACTIONS */}
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginTop: "22px"
                  }}
                >

                  {/* APPROVE AND REJECT */}
                  {item.returnStatus === "Requested" && (
                    <>
                      <button
                        disabled={isUpdating}
                        onClick={() =>
                          updateReturn(item, {
                            returnStatus: "Approved"
                          })
                        }
                        style={buttonStyle("#16834a", isUpdating)}
                      >
                        ✓ Approve Return
                      </button>

                      <button
                        disabled={isUpdating}
                        onClick={() => {
                          if (window.confirm("Reject this return request?")) {
                            updateReturn(item, {
                              returnStatus: "Rejected"
                            });
                          }
                        }}
                        style={buttonStyle("#c0392b", isUpdating)}
                      >
                        ✕ Reject Return
                      </button>
                    </>
                  )}

                  {/* MARK AS RETURNED */}
                  {item.returnStatus === "Approved" && (
                    <button
                      disabled={isUpdating}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Confirm that the product has been collected?"
                          )
                        ) {
                          updateReturn(item, {
                            returnStatus: "Returned"
                          });
                        }
                      }}
                      style={buttonStyle("#245c9c", isUpdating)}
                    >
                      ✓ Mark as Returned
                    </button>
                  )}

                  {/* REFUND */}
                  {item.returnStatus === "Returned" &&
                    item.depositRefundStatus !== "Refunded" &&
                    item.depositRefundStatus !== "Not Applicable" && (
                      <button
                        disabled={isUpdating}
                        onClick={() => {
                          const amount = window.prompt(
                            `Enter refund amount (maximum ₹${item.deposit}):`,
                            item.deposit
                          );

                          if (amount === null) return;

                          const refundAmount = Number(amount);

                          if (
                            !Number.isFinite(refundAmount) ||
                            refundAmount < 0 ||
                            refundAmount > Number(item.deposit || 0)
                          ) {
                            alert("Please enter a valid refund amount.");
                            return;
                          }

                          const refundStatus =
                            refundAmount === Number(item.deposit || 0)
                              ? "Refunded"
                              : refundAmount === 0
                                ? "Not Applicable"
                                : "Partially Refunded";

                          updateReturn(item, {
                            depositRefundAmount: refundAmount,
                            depositRefundStatus: refundStatus
                          });
                        }}
                        style={buttonStyle("#e67e22", isUpdating)}
                      >
                        💰 Update Deposit Refund
                      </button>
                    )}

                  {isUpdating && <p>Updating...</p>}

                </div>

              </div>
            );
          })

        )}

      </div>
    </div>
  );
}

const buttonStyle = (backgroundColor, disabled) => ({
  backgroundColor,
  color: "white",
  padding: "11px 18px",
  border: "none",
  borderRadius: "6px",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.6 : 1,
  fontWeight: "bold"
});

export default AdminReturns;