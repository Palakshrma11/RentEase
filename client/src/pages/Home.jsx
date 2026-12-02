import React from "react";
import { Link } from "react-router-dom";
import "../styles/Home.css";

const categories = [
  {
    name: "Sofas",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600",
  },
  {
    name: "Beds",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600",
  },
  {
    name: "Dining",
    image:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600",
  },
  {
    name: "Chairs",
    image:
      "https://images.unsplash.com/photo-1503602642458-232111445657?w=600",
  },
  {
    name: "Appliances",
    image:
      "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600",
  },
  {
    name: "Tables",
    image:
      "https://images.unsplash.com/photo-1499933374294-4584851497cc?w=600",
  },
];

const featuredProducts = [
  {
    name: "Luxury Modern Sofa",
    price: "₹1,499",
    category: "Living Room",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",
  },
  {
    name: "Elegant King Size Bed",
    price: "₹1,999",
    category: "Bedroom",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700",
  },
  {
    name: "Modern Dining Set",
    price: "₹1,299",
    category: "Dining Room",
    image:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?w=700",
  },
  {
    name: "Premium Lounge Chair",
    price: "₹799",
    category: "Furniture",
    image:
      "https://images.unsplash.com/photo-1503602642458-232111445657?w=700",
  },
];

function Home() {
  return (
    <div className="rentease-home">

      {/* Hero Section */}
      <section className="luxury-hero">
        <div className="hero-content">
          <span className="hero-tag">LIVE BEAUTIFULLY, RENT SMARTLY</span>

          <h1>
            Make Your Space
            <br />
            <span>Feel Like Home.</span>
          </h1>

          <p>
            Discover beautiful furniture and home appliances
            without the commitment of buying.
          </p>

          <div className="hero-buttons">
            <Link to="/products" className="hero-btn">
              Explore Collection →
            </Link>

            <Link to="/products" className="hero-link">
              View All Products
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <h3>Affordable</h3>
              <span>Monthly Rentals</span>
            </div>

            <div>
              <h3>Flexible</h3>
              <span>Rental Plans</span>
            </div>

            <div>
              <h3>Easy</h3>
              <span>Online Booking</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="home-section">
        <div className="section-heading">
          <span>EXPLORE OUR COLLECTION</span>
          <h2>Shop by Category</h2>
          <p>Everything you need to create your perfect home.</p>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              to="/products"
              className="category-card"
              key={index}
            >
              <img src={category.image} alt={category.name} />

              <div className="category-overlay">
                <h3>{category.name}</h3>
                <span>Explore Collection →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section">
        <div className="section-heading">
          <span>HANDPICKED FOR YOU</span>
          <h2>Featured Collections</h2>
          <p>Beautiful pieces to make your home feel special.</p>
        </div>

        <div className="featured-grid">
          {featuredProducts.map((product, index) => (
            <div className="featured-card" key={index}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <span className="product-badge">Popular</span>
              </div>

              <div className="product-info">
                <span>{product.category}</span>
                <h3>{product.name}</h3>

                <div className="product-bottom">
                  <p>
                    {product.price}
                    <small> / month</small>
                  </p>

                  <Link to="/products">View →</Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="view-all">
          <Link to="/products">Explore All Products →</Link>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-section">
        <div className="section-heading">
          <span>THE RENT EASE DIFFERENCE</span>
          <h2>Why Choose RentEase?</h2>
          <p>Enjoy a smarter and more flexible way of living.</p>
        </div>

        <div className="benefits-grid">
          <div className="benefit-card">
            <div>✦</div>
            <h3>Affordable Rentals</h3>
            <p>Enjoy premium furniture without spending a fortune.</p>
          </div>

          <div className="benefit-card">
            <div>⌂</div>
            <h3>Easy Delivery</h3>
            <p>Get your favourite furniture delivered to your doorstep.</p>
          </div>

          <div className="benefit-card">
            <div>♡</div>
            <h3>Flexible Plans</h3>
            <p>Choose rental plans that fit your lifestyle and budget.</p>
          </div>

          <div className="benefit-card">
            <div>✓</div>
            <h3>Easy Returns</h3>
            <p>Enjoy a convenient and hassle-free rental experience.</p>
          </div>
        </div>
      </section>

      {/* Offer Banner */}
      <section className="offer-section">
        <div>
          <span>YOUR DREAM HOME STARTS HERE</span>
          <h2>Good Furniture. Better Living.</h2>

          <p>
            Give your space a fresh look with beautiful furniture
            available for rent.
          </p>

          <Link to="/products">Start Exploring →</Link>
        </div>
      </section>

    </div>
  );
}

export default Home;