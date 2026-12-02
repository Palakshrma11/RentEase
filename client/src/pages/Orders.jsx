import React, { useState } from "react";

function Orders() {
  const [orders] = useState(() => {
    return JSON.parse(localStorage.getItem("renteaseOrders")) || [];
  });

  return (
    <div className="orders-page">
      <h1>My Orders</h1>
      <p className="orders-subtitle">
        View your rental order history.
      </p>

      {orders.length === 0 ? (
        <div className="empty-orders">
          <h2>No Orders Yet!</h2>
          <p>Your placed rental orders will appear here.</p>
        </div>
      ) : (
        <div className="orders-container">
          {orders.slice().reverse().map((order) => (
            <div className="order-card" key={order.orderId}>
              <div className="order-header">
                <div>
                  <h2>Order #{order.orderId}</h2>
                  <p>Order Date: {order.orderDate}</p>
                </div>

                <span className="order-status">
                  {order.status}
                </span>
              </div>

              <hr />

              <h3>Delivery Information</h3>
              <p><strong>Name:</strong> {order.customer.name}</p>
              <p><strong>Phone:</strong> {order.customer.phone}</p>
              <p><strong>Address:</strong> {order.customer.address}</p>
              <p><strong>City:</strong> {order.customer.city}</p>
              <p><strong>PIN Code:</strong> {order.customer.pincode}</p>
              <p>
                <strong>Delivery Date:</strong>{" "}
                {order.customer.deliveryDate}
              </p>

              <hr />

              <h3>Rented Products</h3>

              {order.products.map((item, index) => (
                <div className="order-product" key={index}>
                  <img src={item.image} alt={item.name} />

                  <div>
                    <h4>{item.name}</h4>
                    <p>Monthly Rent: ₹{item.price}</p>
                    <p>Duration: {item.tenure} Months</p>
                    <p>Security Deposit: ₹{item.deposit}</p>
                  </div>
                </div>
              ))}

              <hr />

              <div className="order-total">
                <p>
                  <strong>Payment Method:</strong>{" "}
                  {order.customer.payment}
                </p>

                <h2>Total Amount: ₹{order.totalAmount}</h2>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;