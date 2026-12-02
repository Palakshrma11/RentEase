import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Cart.css";

function Cart() {
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("renteaseCart")) || [];
  });

  const removeItem = (index) => {
    const updatedCart = cart.filter((item, i) => i !== index);

    setCart(updatedCart);
    localStorage.setItem("renteaseCart", JSON.stringify(updatedCart));
  };

  const getPrice = (item) =>
    Number(item.price ?? item.monthlyRent ?? 0);

  const getDeposit = (item) =>
    Number(item.deposit ?? item.securityDeposit ?? 0);

  const getTenure = (item) =>
    Number(item.tenure || 3);

  const totalRent = cart.reduce(
    (total, item) =>
      total + getPrice(item) * getTenure(item),
    0
  );

  const totalDeposit = cart.reduce(
    (total, item) => total + getDeposit(item),
    0
  );

  const totalAmount = totalRent + totalDeposit;

  const formatPrice = (price) =>
    Number(price).toLocaleString("en-IN");

  return (
    <div className="cart-page">

      {/* HEADER */}

      <div className="cart-header">
        <span>YOUR RENTAL COLLECTION</span>
        <h1>My Shopping Cart</h1>
        <p>Review your selected products before checkout.</p>
      </div>

      {cart.length === 0 ? (

        /* EMPTY CART */

        <div className="empty-cart">

          <div className="empty-cart-icon">🛒</div>

          <h2>Your Cart is Empty!</h2>

          <p>
            Looks like you haven't added anything to your cart yet.
            Explore our collection and find something you love.
          </p>

          <Link to="/products" className="continue-shopping-btn">
            Explore Products →
          </Link>

        </div>

      ) : (

        <div className="cart-container">

          {/* CART ITEMS */}

          <div className="cart-items">

            <div className="cart-items-heading">
              <h2>Selected Products</h2>
              <span>{cart.length} Items</span>
            </div>

            {cart.map((item, index) => (

              <div className="cart-card" key={index}>

                <div className="cart-product-image">
                  <img
                    src={
                      item.image ||
                      "https://placehold.co/400x300?text=RentEase"
                    }
                    alt={item.name}
                    onError={(e) => {
                      e.target.src =
                        "https://placehold.co/400x300?text=Image+Unavailable";
                    }}
                  />
                </div>

                <div className="cart-info">

                  <span className="cart-category">
                    {item.category}
                  </span>

                  <h2>{item.name}</h2>

                  <p>
                    Monthly Rent:
                    <strong> ₹{formatPrice(getPrice(item))}</strong>
                  </p>

                  <p>
                    Rental Duration:
                    <strong> {getTenure(item)} Months</strong>
                  </p>

                  <p>
                    Security Deposit:
                    <strong> ₹{formatPrice(getDeposit(item))}</strong>
                  </p>

                  <div className="cart-item-bottom">

                    <h3>
                      ₹{formatPrice(getPrice(item) * getTenure(item))}
                      <span> Total Rent</span>
                    </h3>

                    <button
                      className="remove-cart-btn"
                      onClick={() => removeItem(index)}
                    >
                      🗑 Remove
                    </button>

                  </div>

                </div>

              </div>

            ))}

            <Link to="/products" className="continue-link">
              ← Continue Shopping
            </Link>

          </div>

          {/* ORDER SUMMARY */}

          <div className="cart-summary">

            <div className="summary-heading">
              <span>PAYMENT DETAILS</span>
              <h2>Order Summary</h2>
            </div>

            <div className="summary-row">
              <span>Total Products</span>
              <strong>{cart.length}</strong>
            </div>

            <div className="summary-row">
              <span>Total Rent</span>
              <strong>₹{formatPrice(totalRent)}</strong>
            </div>

            <div className="summary-row">
              <span>Security Deposit</span>
              <strong>₹{formatPrice(totalDeposit)}</strong>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Total Amount</span>
              <h2>₹{formatPrice(totalAmount)}</h2>
            </div>

            <p className="summary-note">
              Security deposit is included in the total amount.
            </p>

            <Link to="/checkout" className="checkout-btn">
              Proceed to Checkout →
            </Link>

            <div className="secure-checkout">
              🔒 Secure Checkout
            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Cart;