import React, { useEffect, useState } from "react";
import API from "../api/api.js";
import "./AdminReports.css";

function AdminReports() {
  const [summary, setSummary] = useState({});
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("renteaseToken");

      const response = await API.get("/orders/reports", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setSummary(response.data.summary || {});
      setMonthlyRevenue(response.data.monthlyRevenue || []);
      setTopProducts(response.data.topProducts || []);

    } catch (err) {
      console.error("Reports Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load reports. Please check your admin login."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const formatCurrency = (amount = 0) => {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const monthNames = [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
  ];

  const maxRevenue = Math.max(
    ...monthlyRevenue.map((item) => item.revenue || 0),
    1
  );

  if (loading) {
    return (
      <div className="admin-reports-page">
        <h2>Loading Reports...</h2>
      </div>
    );
  }

  return (
    <div className="admin-reports-page">

      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Monitor your RentEase business performance.</p>
        </div>

        <button onClick={fetchReports}>
          Refresh Reports
        </button>
      </div>

      {error && (
        <div className="reports-error">
          {error}
        </div>
      )}

      {!error && (
        <>
          {/* SUMMARY CARDS */}

          <div className="reports-summary-grid">

            <div className="report-card">
              <h3>Total Revenue</h3>
              <h2>{formatCurrency(summary.totalRevenue)}</h2>
              <p>Value of non-cancelled orders</p>
            </div>

            <div className="report-card">
              <h3>Rental Income</h3>
              <h2>{formatCurrency(summary.totalRent)}</h2>
              <p>Total rental charges</p>
            </div>

            <div className="report-card">
              <h3>Security Deposits</h3>
              <h2>{formatCurrency(summary.totalDeposits)}</h2>
              <p>Deposits on non-cancelled orders</p>
            </div>

            <div className="report-card">
              <h3>Total Orders</h3>
              <h2>{summary.totalOrders || 0}</h2>
              <p>All customer orders</p>
            </div>

            <div className="report-card">
              <h3>Total Customers</h3>
              <h2>{summary.totalCustomers || 0}</h2>
              <p>Registered customers</p>
            </div>

            <div className="report-card">
              <h3>Active Rentals</h3>
              <h2>{summary.activeRentals || 0}</h2>
              <p>Currently active orders</p>
            </div>

            <div className="report-card">
              <h3>Returned Orders</h3>
              <h2>{summary.returnedOrders || 0}</h2>
              <p>Completed returns</p>
            </div>

            <div className="report-card">
              <h3>Cancelled Orders</h3>
              <h2>{summary.cancelledOrders || 0}</h2>
              <p>Cancelled orders</p>
            </div>

          </div>

          {/* MONTHLY REVENUE */}

          <section className="reports-section">
            <h2>Monthly Revenue</h2>

            {monthlyRevenue.length === 0 ? (
              <p>No monthly revenue data available.</p>
            ) : (
              <div className="revenue-chart">

                {monthlyRevenue.map((item) => (
                  <div
                    className="revenue-bar-item"
                    key={item._id}
                  >
                    <span className="revenue-value">
                      {formatCurrency(item.revenue)}
                    </span>

                    <div className="revenue-bar-container">
                      <div
                        className="revenue-bar"
                        style={{
                          height: `${Math.max(
                            (item.revenue / maxRevenue) * 100,
                            3
                          )}%`
                        }}
                      />
                    </div>

                    <span className="revenue-month">
                      {monthNames[item._id - 1]}
                    </span>

                    <small>{item.orders} Orders</small>
                  </div>
                ))}

              </div>
            )}
          </section>

          {/* TOP RENTED PRODUCTS */}

          <section className="reports-section">
            <h2>Top 5 Rented Products</h2>

            {topProducts.length === 0 ? (
              <p>No product rental data available.</p>
            ) : (
              <div className="reports-table-wrapper">
                <table className="reports-table">

                  <thead>
                    <tr>
                      <th>Product Name</th>
                      <th>Total Rentals</th>
                      <th>Rental Revenue</th>
                    </tr>
                  </thead>

                  <tbody>
                    {topProducts.map((product, index) => (
                      <tr key={index}>
                        <td>{product._id}</td>
                        <td>{product.totalRentals}</td>
                        <td>{formatCurrency(product.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}
          </section>

          {/* REFUND INFORMATION */}

          <section className="reports-section">
            <h2>Returns & Refunds</h2>

            <div className="refund-summary-grid">

              <div className="refund-card">
                <h3>Total Refund Amount</h3>
                <h2>
                  {formatCurrency(summary.totalRefundAmount)}
                </h2>
              </div>

              <div className="refund-card">
                <h3>Pending Refunds</h3>
                <h2>{summary.pendingRefunds || 0}</h2>
              </div>

            </div>
          </section>

        </>
      )}

    </div>
  );
}

export default AdminReports;