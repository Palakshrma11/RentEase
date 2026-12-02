import React, { useState, useEffect } from "react";
import initialProducts from "../data/products.js";
import { Link } from "react-router-dom";
import API from "../api/api.js";

function Products() {
const [products, setProducts] = useState(() => {
return JSON.parse(localStorage.getItem("renteaseProducts")) || initialProducts;
});

const [category, setCategory] = useState("All");
const [search, setSearch] = useState("");
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

// FETCH PRODUCTS FROM MONGODB
useEffect(() => {
const fetchProducts = async () => {
try {
const response = await API.get("/products");


    const dbProducts = response.data.products.map((product) => ({
      ...product,
      id: product._id,
      price: product.monthlyRent,
      available:
        product.isAvailable && product.availableQuantity > 0
    }));

    setProducts(dbProducts);
    setError("");
  } catch (err) {
    console.error("Product fetching error:", err);
    setError("Unable to connect to server. Showing saved products.");
  } finally {
    setLoading(false);
  }
};

fetchProducts();


}, []);

// SEARCH AND CATEGORY FILTER
const filteredProducts = products.filter((product) => {
const matchCategory =
category === "All" || product.category === category;


const matchSearch =
  product.name.toLowerCase().includes(search.toLowerCase());

const isAvailable = product.available !== false;

return matchCategory && matchSearch && isAvailable;

});

return ( <div className="products-page">

  <div className="products-heading">
    <h1>Explore Our Products</h1>
    <p>Find everything you need for comfortable living.</p>
  </div>

  <div className="product-controls">

    <input
      type="text"
      placeholder="Search products..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />

    <select
      value={category}
      onChange={(e) => setCategory(e.target.value)}
    >
      <option value="All">All Categories</option>
      <option value="Furniture">Furniture</option>
      <option value="Appliances">Appliances</option>
    </select>

  </div>

  {loading ? (
    <h3>Loading products...</h3>
  ) : (
    <>
      {error && <p>{error}</p>}

      <div className="all-products">

        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (

            <div className="product-card" key={product.id}>

              <img
                src={product.image}
                alt={product.name}
              />

              <div className="product-info">

                <span>{product.category}</span>

                <h3>{product.name}</h3>

                <h4>₹{product.price} / month</h4>

                <Link
                  to={`/product/${product.id}`}
                  className="rent-btn"
                >
                  Rent Now
                </Link>

              </div>

            </div>

          ))
        ) : (
          <h3 className="no-products">No products found.</h3>
        )}

      </div>
    </>
  )}

</div>


);
}

export default Products;
