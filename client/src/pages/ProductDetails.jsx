import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import initialProducts from "../data/products.js";
import API from "../api/api.js";
import "../styles/ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tenure, setTenure] = useState(3);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await API.get("/products");

        const dbProducts = response.data.products.map((item) => ({
          ...item,
          id: item._id,
          price: item.monthlyRent,
          deposit: item.securityDeposit,
          available:
            item.isAvailable && item.availableQuantity > 0
        }));

        setAllProducts(dbProducts);

        const foundProduct = dbProducts.find(
          (item) => String(item.id) === String(id)
        );

        setProduct(foundProduct || null);

      } catch (error) {
        console.error("Product fetching error:", error);

        const localProducts =
          JSON.parse(localStorage.getItem("renteaseProducts")) ||
          initialProducts;

        setAllProducts(localProducts);

        const foundProduct = localProducts.find(
          (item) => String(item.id) === String(id)
        );

        setProduct(foundProduct || null);

      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <div className="product-loading">Loading product details...</div>;
  }

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product Not Found!</h2>
        <Link to="/products">Back to Products</Link>
      </div>
    );
  }

  const totalRent = Number(product.price) * tenure;
  const totalAmount = totalRent + Number(product.deposit);

  const isAvailable =
    product.available !== false &&
    product.isAvailable !== false &&
    (product.availableQuantity === undefined ||
      product.availableQuantity > 0);

  const similarProducts = allProducts
    .filter(
      (item) =>
        String(item.id) !== String(product.id) &&
        item.category === product.category
    )
    .slice(0, 4);

  const addToCart = () => {
    if (!isAvailable) {
      alert("Sorry! This product is currently unavailable.");
      return;
    }

    const cart =
      JSON.parse(localStorage.getItem("renteaseCart")) || [];

    const cartItem = {
      ...product,
      tenure
    };

    cart.push(cartItem);

    localStorage.setItem("renteaseCart", JSON.stringify(cart));

    alert("Product added to cart successfully!");
  };

  return (
    <div className="product-details-page">

      <div className="details-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <div className="product-details-container">

        {/* PRODUCT IMAGE */}

        <div className="details-image">
          <img
            src={product.image || "https://placehold.co/700x500?text=RentEase"}
            alt={product.name}
            onError={(e) => {
              e.target.src =
                "https://placehold.co/700x500?text=Image+Unavailable";
            }}
          />

          <span className="details-category">
            {product.category}
          </span>
        </div>

        {/* PRODUCT INFORMATION */}

        <div className="details-info">

          <span className="details-small-heading">
            RENT SMART. LIVE BETTER.
          </span>

          <h1>{product.name}</h1>

          <p className="details-description">
            {product.description}
          </p>

          <div className="details-price">
            <h2>
              ₹{Number(product.price).toLocaleString("en-IN")}
              <span> / month</span>
            </h2>

            <p>
              Security Deposit:
              <strong>
                {" "}₹{Number(product.deposit).toLocaleString("en-IN")}
              </strong>
            </p>
          </div>

          <div className="details-availability">
            <span className={isAvailable ? "available" : "unavailable"}>
              {isAvailable ? "● Available for Rent" : "● Currently Unavailable"}
            </span>
          </div>

          {/* RENTAL DURATION */}

          <div className="tenure-section">

            <label htmlFor="tenure">
              Select Rental Duration
            </label>

            <select
              id="tenure"
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
            >
              {[3, 6, 9, 12]
                .filter(
                  (months) =>
                    months >= (Number(product.minimumTenure) || 1)
                )
                .map((months) => (
                  <option key={months} value={months}>
                    {months} Months
                  </option>
                ))}
            </select>

          </div>

          {/* PRICE SUMMARY */}

          <div className="price-summary">

            <h3>Rental Summary</h3>

            <div>
              <span>Monthly Rent</span>
              <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
            </div>

            <div>
              <span>Rental Duration</span>
              <strong>{tenure} Months</strong>
            </div>

            <div>
              <span>Total Rent</span>
              <strong>₹{totalRent.toLocaleString("en-IN")}</strong>
            </div>

            <div>
              <span>Security Deposit</span>
              <strong>
                ₹{Number(product.deposit).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="total-amount">
              <span>Total Amount</span>
              <strong>
                ₹{totalAmount.toLocaleString("en-IN")}
              </strong>
            </div>

          </div>

          <button
            className="add-cart-btn"
            onClick={addToCart}
            disabled={!isAvailable}
          >
            {isAvailable ? "Add to Cart" : "Currently Unavailable"}
          </button>

          <div className="details-benefits">
            <span>✓ Affordable Monthly Rentals</span>
            <span>✓ Quality Products</span>
            <span>✓ Easy Rental Process</span>
          </div>

        </div>

      </div>

      {/* SIMILAR PRODUCTS */}

      {similarProducts.length > 0 && (
        <section className="similar-products">

          <div className="similar-heading">
            <span>EXPLORE MORE</span>
            <h2>Similar Products</h2>
          </div>

          <div className="similar-products-grid">

            {similarProducts.map((item) => (
              <Link
                to={`/product/${item.id}`}
                className="similar-product-card"
                key={item.id}
              >
                <img
                  src={item.image || "https://placehold.co/400x300?text=RentEase"}
                  alt={item.name}
                />

                <div className="similar-product-info">
                  <h3>{item.name}</h3>

                  <p>
                    ₹{Number(item.price ?? item.monthlyRent).toLocaleString("en-IN")}
                    <span> / month</span>
                  </p>

                  <span className="similar-view-btn">
                    View Details →
                  </span>
                </div>
              </Link>
            ))}

          </div>

        </section>
      )}

    </div>
  );
}

export default ProductDetails;