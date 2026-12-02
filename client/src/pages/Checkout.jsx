import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api.js";

function Checkout() {
  const navigate = useNavigate();

  const cart =
    JSON.parse(localStorage.getItem("renteaseCart")) || [];

  const currentUser = JSON.parse(
    localStorage.getItem("renteaseCurrentUser")
  );

  const [placingOrder, setPlacingOrder] = useState(false);

  const [form, setForm] = useState({
    name: currentUser?.name || "",
    phone: currentUser?.phone || "",
    address: "",
    city: "",
    pincode: "",
    deliveryDate: "",
    payment: "Cash on Delivery"
  });

  const totalRent = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.tenure),
    0
  );

  const totalDeposit = cart.reduce(
    (total, item) =>
      total + Number(item.deposit || 0),
    0
  );

  const totalAmount = totalRent + totalDeposit;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Load Razorpay checkout script
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src =
        "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  // Save successful order
  const completeOrder = (order) => {
    const savedOrder = {
      ...order,
      orderId: order._id,
      orderDate: new Date().toLocaleDateString()
    };

    const oldOrders =
      JSON.parse(localStorage.getItem("renteaseOrders")) || [];

    oldOrders.push(savedOrder);

    localStorage.setItem(
      "renteaseOrders",
      JSON.stringify(oldOrders)
    );

    localStorage.removeItem("renteaseCart");

    alert("Your rental order has been placed successfully!");

    navigate("/my-rentals");
  };

  const placeOrder = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      alert("Please login before placing an order!");
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty!");
      navigate("/products");
      return;
    }

    const token = localStorage.getItem("renteaseToken");

    if (!token) {
      alert("Session expired. Please login again.");
      navigate("/login");
      return;
    }

    let paymentWindowOpened = false;

    try {
      setPlacingOrder(true);

      const orderData = {
        customer: {
          name: form.name,
          email: currentUser.email.toLowerCase().trim(),
          phone: form.phone,
          address: form.address,
          city: form.city,
          pincode: form.pincode
        },

        products: cart.map((item) => ({
          productId: String(item._id || item.id),
          name: item.name,
          category: item.category,
          image: item.image || "",
          price: Number(item.price),
          deposit: Number(item.deposit || 0),
          tenure: Number(item.tenure)
        })),

        deliveryDate: form.deliveryDate,
        payment: form.payment,
        totalRent,
        totalDeposit,
        totalAmount
      };

      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      // CASH ON DELIVERY
      if (form.payment === "Cash on Delivery") {
        const response = await API.post(
          "/orders/create",
          orderData,
          config
        );

        completeOrder(response.data.order);
        return;
      }

      // RAZORPAY ONLINE PAYMENT
      const scriptLoaded = await loadRazorpay();

      if (!scriptLoaded) {
        alert("Unable to load Razorpay. Please try again.");
        return;
      }

      // Create Razorpay payment order
      const paymentResponse = await API.post(
        "/payments/create-order",
        { orderData },
        config
      );

      const razorpayOrder = paymentResponse.data.order;

      const options = {
        key: paymentResponse.data.key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,

        name: "RentEase",

        description: "Furniture & Appliance Rental",

        order_id: razorpayOrder.id,

        prefill: {
          name: form.name,
          email: currentUser.email,
          contact: form.phone
        },

        theme: {
          color: "#174b35"
        },

        handler: async function (paymentResult) {
          try {
            // Verify payment on backend
            const verificationResponse = await API.post(
              "/payments/verify",
              {
                razorpay_order_id:
                  paymentResult.razorpay_order_id,

                razorpay_payment_id:
                  paymentResult.razorpay_payment_id,

                razorpay_signature:
                  paymentResult.razorpay_signature,

                orderData
              },
              config
            );

            if (verificationResponse.data.success) {
              completeOrder(verificationResponse.data.order);
            } else {
              alert("Payment verification failed.");
            }

          } catch (error) {
            console.error("Payment Verification Error:", error);

            alert(
              error.response?.data?.message ||
              "Payment verification failed. Please contact support."
            );

          } finally {
            setPlacingOrder(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPlacingOrder(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        console.error("Payment Failed:", response.error);

        alert(
          response.error.description ||
          "Payment failed. Please try again."
        );

        setPlacingOrder(false);
      });

      razorpay.open();
paymentWindowOpened = true;

    } catch (error) {
     console.error("Checkout Error:", error);
console.error("Backend Response:", error.response?.data);

      alert(
        error.response?.data?.message ||
        "Unable to process your order. Please try again."
      );

    } finally {
      if (!paymentWindowOpened) {
        setPlacingOrder(false);
      }
    }
  };

  return (
    <div className="checkout-page">

      <h1>Checkout</h1>

      <div className="checkout-container">

        <form onSubmit={placeOrder}>

          <h2>Delivery Information</h2>

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Mobile Number"
            value={form.phone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            maxLength="10"
            required
          />

          <textarea
            name="address"
            placeholder="Complete Delivery Address"
            value={form.address}
            onChange={handleChange}
            required
          />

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
            name="pincode"
            placeholder="PIN Code"
            value={form.pincode}
            onChange={handleChange}
            pattern="[0-9]{6}"
            maxLength="6"
            required
          />

          <label>Expected Delivery Date</label>

          <input
            type="date"
            name="deliveryDate"
            min={new Date().toISOString().split("T")[0]}
            value={form.deliveryDate}
            onChange={handleChange}
            required
          />

          <h2>Payment Method</h2>

          <select
            name="payment"
            value={form.payment}
            onChange={handleChange}
          >
            <option value="Cash on Delivery">
              Cash on Delivery
            </option>

            <option value="Online Payment">
              Online Payment (Razorpay)
            </option>
          </select>

          <button type="submit" disabled={placingOrder}>
            {placingOrder
              ? "Processing..."
              : "Place Order"}
          </button>

        </form>

        <div className="checkout-summary">

          <h2>Order Summary</h2>

          {cart.map((item, index) => (
            <div key={index}>

              <h3>{item.name}</h3>

              <p>{item.tenure} Months</p>

              <p>Monthly Rent: ₹{item.price}</p>

              <p>
                Total Rent: ₹
                {Number(item.price) * Number(item.tenure)}
              </p>

              <p>
                Security Deposit: ₹{item.deposit}
              </p>

            </div>
          ))}

          <hr />

          <p>Total Rent: ₹{totalRent}</p>

          <p>Security Deposit: ₹{totalDeposit}</p>

          <h2>Total: ₹{totalAmount}</h2>

        </div>

      </div>

    </div>
  );
}

export default Checkout;
