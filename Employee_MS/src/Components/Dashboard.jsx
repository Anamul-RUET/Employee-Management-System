import React, { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import axios from "axios";

axios.defaults.withCredentials = true;

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    axios
      .get("http://localhost:3000/auth/logout")
      .then((result) => {
        if (result.data.Status) {
          localStorage.removeItem("valid");
          navigate("/");
        }
      })
      .catch(() => {
        localStorage.removeItem("valid");
        navigate("/");
      });
  };

  // Sidebar menu items
  const menuItems = [
    { path: "/dashboard", icon: "bi-speedometer2", label: "Dashboard" },
    { path: "/dashboard/employee", icon: "bi-people", label: "Manage Employees" },
    { path: "/dashboard/category", icon: "bi-columns", label: "Category" },
    { path: "/dashboard/profile", icon: "bi-person", label: "Profile" },
  ];

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar bg-dark text-white d-flex flex-column p-3 vh-100 shadow">
        <h4 className="fw-bold text-center mb-4">EMS</h4>
        <ul className="nav nav-pills flex-column mb-auto">
          {menuItems.map((item, idx) => (
            <li className="nav-item" key={idx}>
              <Link
                to={item.path}
                className={`nav-link text-white d-flex align-items-center mb-2 px-3 py-2 rounded 
                  ${location.pathname === item.path ? "active-link" : "inactive-link"}`}
              >
                <i className={`bi ${item.icon} me-2 fs-5`}></i>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1">
        {/* Topbar */}
        <div className="topbar shadow-sm d-flex justify-content-between align-items-center p-3 bg-white sticky-top">
          <h5 className="mb-0 fw-bold">Employee Management System</h5>

          {/* Admin Dropdown */}
          <div className="position-relative">
            <button
              className="btn btn-light d-flex align-items-center"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <i className="bi bi-person-circle fs-5 me-2"></i>
              <span className="fw-semibold">Admin</span>
              <i className="bi bi-caret-down-fill ms-2"></i>
            </button>

            {showDropdown && (
              <div className="dropdown-menu-custom shadow p-2">
                <button
                  className="dropdown-item-custom text-danger"
                  onClick={handleLogout}
                >
                  <i className="bi bi-power me-2"></i> Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Outlet Content */}
        <div className="p-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
