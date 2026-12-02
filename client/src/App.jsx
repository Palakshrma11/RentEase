import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Orders from "./pages/Orders.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

import AdminDashboard from "./pages/AdminDashboard.jsx";
import ProductManagement from "./pages/ProductManagement.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminReturns from "./pages/AdminReturns.jsx";
import AdminMaintenance from "./pages/AdminMaintenance.jsx";
import AdminDamage from "./pages/AdminDamage.jsx";
import AdminDelivery from "./pages/AdminDelivery.jsx";
import AdminDisputes from "./pages/AdminDisputes.jsx";
import AdminReports from "./pages/AdminReports.jsx";
import AdminServiceAreas from "./pages/AdminServiceAreas.jsx";

import Profile from "./pages/Profile.jsx";
import MyRentals from "./pages/MyRentals.jsx";
import CustomerRentals from "./pages/CustomerRentals.jsx";
import CustomerProfile from "./pages/CustomerProfile.jsx";
import Maintenance from "./pages/Maintenance.jsx";
import DamageReport from "./pages/DamageReport.jsx";
import CustomerDelivery from "./pages/CustomerDelivery.jsx";
import Dispute from "./pages/Dispute.jsx";
import CheckServiceArea from "./pages/CheckServiceArea.jsx";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* CUSTOMER ROUTES */}
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-rentals" element={<MyRentals />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/damage-report" element={<DamageReport />} />
      

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<ProductManagement />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/returns" element={<AdminReturns />} />
        <Route path="/admin/maintenance" element={<AdminMaintenance />} />
        <Route path="/admin/damage" element={<AdminDamage />} />
        <Route path="/admin/disputes" element={<AdminDisputes />} />
        <Route path="/admin/reports" element={<AdminReports />} />
         <Route path="/admin/delivery" element={<AdminDelivery />}/>
        <Route path="/admin/service-areas" element={<AdminServiceAreas />}/>
        

        {/* CUSTOMER MANAGEMENT ROUTES */}
         <Route path="/admin/customer/:email/rentals"element={<CustomerRentals />}/>
         <Route path="/admin/customer/:email/profile"element={<CustomerProfile />}/>
        <Route path="/my-delivery" element={<CustomerDelivery />} />
<Route path="/customer-delivery" element={<CustomerDelivery />} />
         <Route path="/dispute" element={<Dispute />} />
         <Route path="/check-service-area" element={<CheckServiceArea />}/>
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;