import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
return ( <nav className="navbar"> <div className="logo">
Rent<span>Ease</span> </div>

  <div className="nav-links">
    <Link to="/">Home</Link>
    <Link to="/products">Products</Link>
    <Link to="/furniture">Furniture</Link>
    <Link to="/appliances">Appliances</Link>
    <Link to="/about">About</Link>
     <Link to="/cart">Cart 🛒</Link>
     <Link to="/orders">My Orders</Link>
     <Link to="/profile">My Profile</Link>
<Link to="/my-rentals">My Rentals</Link>
  </div>

  <div className="nav-buttons">
    <Link to="/login" className="login-btn">Login</Link>
    <Link to="/register" className="signup-btn">Sign Up</Link>
  </div>
</nav>


);
}

export default Navbar;
