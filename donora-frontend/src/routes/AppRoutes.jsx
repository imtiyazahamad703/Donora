// src/routes/AppRoutes.jsx
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";
import NGOHome from "../pages/dashboard/NGOHome";
import BusinessHome from "../pages/dashboard/BusinessHome";
import UserHome from "../pages/dashboard/UserHome";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Dashboards */}
      <Route path="/ngo/dashboard" element={<NGOHome />} />
      <Route path="/business/dashboard" element={<BusinessHome />} />
      <Route path="/user/dashboard" element={<UserHome />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
