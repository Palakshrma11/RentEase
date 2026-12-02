import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api.js";

function AdminDashboard() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [loading, setLoading] = useState(true);

  const statuses = [
    "Order Placed",
    "Confirmed",
    "Out for Delivery",
    "Delivered",
    "Rental Active",
    "Returned",
    "Cancelled"
  ];

  // FETCH DASHBOARD DATA
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("renteaseToken");

      if (!token) {
        alert("Please login first.");
        navigate("/login");
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const [ordersResponse, usersResponse] = await Promise.all([
        API.get("/orders/all", config),
        API.get("/auth/users", config)
      ]);

      setOrders(ordersResponse.data.orders || []);
      setCustomers(usersResponse.data.users || []);

    } catch (error) {
      console.error("Dashboard Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        navigate("/login");
      } else if (error.response?.status === 403) {
        alert("Admin permission required.");
        navigate("/");
      } else {
        alert("Unable to load dashboard data.");
      }

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // TOTAL REVENUE
  const totalRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  // CUSTOMER RENTAL STATISTICS
  const getCustomerStats = (customerEmail) => {
    const customerOrders = orders.filter(
      (order) =>
        order.customer?.email?.toLowerCase() ===
        customerEmail?.toLowerCase()
    );

    const totalSpending = customerOrders
      .filter((order) => order.status !== "Cancelled")
      .reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
      );

    const activeRentals = customerOrders.filter(
      (order) => order.status === "Rental Active"
    ).length;

    return {
      totalOrders: customerOrders.length,
      totalSpending,
      activeRentals
    };
  };

  // SEARCH AND FILTER CUSTOMERS
  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      customer.name?.toLowerCase().includes(search) ||
      customer.email?.toLowerCase().includes(search) ||
      customer.phone?.toString().includes(search);

    const matchesFilter =
      filterType === "All" || customer.role === filterType;

    return matchesSearch && matchesFilter;
  });

  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem("renteaseToken");

      if (!token) {
        alert("Please login again.");
        navigate("/login");
        return;
      }

      await API.put(
        `/orders/${orderId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Order status updated successfully!");

      await fetchDashboardData();

    } catch (error) {
      console.error("Update Status Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update order status."
      );
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="admin-page">
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="admin-page">

      {/* DASHBOARD HEADER */}
      <h1>Admin Dashboard</h1>

      <p className="admin-subtitle">
        Welcome to RentEase Administration Panel.
      </p>

      {/* ADMIN NAVIGATION */}
      <div className="admin-actions">

        <Link
          to="/admin/products"
          className="manage-products-btn"
        >
          📦 Manage Products
        </Link>

        <Link
          to="/admin/orders"
          className="manage-orders-btn"
          style={{
            display: "inline-block",
            backgroundColor: "#7289e4",
            color: "white",
            padding: "12px 22px",
            borderRadius: "6px",
            textDecoration: "none",
            fontWeight: "bold"
          }}
        >
          🛒 Manage Customer Orders
        </Link>

        <Link
          to="/admin/returns"
          style={{
            display: "inline-block",
            backgroundColor: "#e67e22",
            color: "white",
            padding: "12px 22px",
            borderRadius: "6px",
            textDecoration: "none",
            fontWeight: "bold"
          }}
        >
          📦 Manage Returns
        </Link>

      </div>

      {/* DASHBOARD STATISTICS */}
      <div className="admin-stats">

        <div className="stat-card">
          <h3>Total Customers</h3>
          <h1>{customers.length}</h1>
        </div>

        <div className="stat-card">
          <h3>Total Orders</h3>
          <h1>{orders.length}</h1>
        </div>

        <div className="stat-card">
          <h3>Total Revenue</h3>
          <h1>₹{totalRevenue.toLocaleString("en-IN")}</h1>
        </div>

        <div className="stat-card">
          <h3>Admin Panel</h3>
          <h1>Active</h1>
        </div>

      </div>

      {/* REGISTERED CUSTOMERS */}
      <div className="admin-section">

        <h2>Registered Customers</h2>

        <p>
          Total Registered Customers: {customers.length}
        </p>

        {/* CUSTOMER SEARCH AND FILTER */}
        <div className="customer-search">

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Customers</option>
            <option value="customer">Customers</option>
          </select>

        </div>

        {/* CUSTOMER TABLE */}
        {filteredCustomers.length === 0 ? (

          <p>No matching customers found.</p>

        ) : (

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Registration Date</th>
                  <th>Total Orders</th>
                  <th>Total Spending</th>
                  <th>Active Rentals</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredCustomers.map((customer) => {

                  const stats = getCustomerStats(customer.email);

                  return (
                    <tr key={customer._id}>

                      <td>{customer.name}</td>

                      <td>{customer.email}</td>

                      <td>{customer.phone}</td>

                      <td>
                        {customer.createdAt
                          ? new Date(
                              customer.createdAt
                            ).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>

                      <td>
                        {stats.totalOrders}
                      </td>

                      <td>
                        ₹{stats.totalSpending.toLocaleString("en-IN")}
                      </td>

                      <td>
                        <span
                          style={{
                            backgroundColor: "#e3f5e9",
                            color: "#16834a",
                            padding: "5px 10px",
                            borderRadius: "15px",
                            fontWeight: "bold"
                          }}
                        >
                          {stats.activeRentals}
                        </span>
                      </td>

                      <td>

                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap"
                          }}
                        >

                          <Link
                            to={`/admin/customer/${encodeURIComponent(
                              customer.email
                            )}/profile`}
                            style={{
                              backgroundColor: "#245c9c",
                              color: "#ffffff",
                              padding: "8px 12px",
                              borderRadius: "6px",
                              textDecoration: "none",
                              fontSize: "13px",
                              fontWeight: "600",
                              whiteSpace: "nowrap"
                            }}
                          >
                            View Profile
                          </Link>

                          <Link
                            to={`/admin/customer/${encodeURIComponent(
                              customer.email
                            )}/rentals`}
                            style={{
                              backgroundColor: "#16834a",
                              color: "#ffffff",
                              padding: "8px 12px",
                              borderRadius: "6px",
                              textDecoration: "none",
                              fontSize: "13px",
                              fontWeight: "600",
                              whiteSpace: "nowrap"
                            }}
                          >
                            View Rentals
                          </Link>

                        </div>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* RECENT RENTAL ORDERS */}
      <div className="admin-section">

        <h2>Recent Rental Orders</h2>

        {orders.length === 0 ? (

          <p>No rental orders available.</p>

        ) : (

          <div className="admin-orders">

            {orders.slice(0, 5).map((order) => (

              <div
                className="admin-order-card"
                key={order._id}
              >

                <div>

                  <h3>
                    Order #{order._id.slice(-6).toUpperCase()}
                  </h3>

                  <p>
                    Customer: {order.customer?.name}
                  </p>

                  <p>
                    Phone: {order.customer?.phone}
                  </p>

                  <p>
                    City: {order.customer?.city}
                  </p>

                  <p>
                    Total: ₹{order.totalAmount}
                  </p>

                </div>

                <div className="admin-order-action">

                  <label>Order Status</label>

                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(order._id, e.target.value)
                    }
                  >

                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}

                  </select>

                </div>

              </div>

            ))}

          </div>

        )}

        {orders.length > 5 && (

          <Link
            to="/admin/orders"
            className="manage-orders-btn"
          >
            View All Orders
          </Link>

        )}

      </div>

    </div>
  );
}

export default AdminDashboard;