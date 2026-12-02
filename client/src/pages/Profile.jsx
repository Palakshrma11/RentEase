import React from "react";
import { useNavigate, Link } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("renteaseCurrentUser")
  );

  const handleLogout = () => {
    localStorage.removeItem("renteaseCurrentUser");
    alert("Logged out successfully!");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="profile-page">
        <h2>Please login to view your profile.</h2>
        <Link to="/login">Login Now</Link>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-icon">👤</div>

        <h1>My Profile</h1>

        <div className="profile-details">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Phone:</strong> {user.phone}</p>
          <p><strong>Account Type:</strong> {user.role}</p>
        </div>

        <div className="profile-buttons">
          <Link to="/my-rentals">My Rentals</Link>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </div>
  );
}

export default Profile;