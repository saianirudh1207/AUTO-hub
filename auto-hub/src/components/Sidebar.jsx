
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CarFront,
  CalendarDays,
  Wrench,
  History,
  CreditCard,
  Wallet,
  RefreshCw,
  MessageSquare,
  Mail,
  Phone,
  LogOut,
  Gauge,
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();

  const session = JSON.parse(
    localStorage.getItem("autoHubSession") || "null"
  );

  const username = session?.name || "Customer";

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    {
      name: "My Vehicles",
      path: "/vehicles",
      icon: <CarFront size={20} />,
    },
    {
      name: "Appointments",
      path: "/appointments",
      icon: <CalendarDays size={20} />,
    },
    {
      name: "Manage Appointments",
      path: "/manage-appointments",
      icon: <RefreshCw size={20} />,
    },
    {
      name: "Services",
      path: "/services",
      icon: <Wrench size={20} />,
    },
    {
      name: "Service History",
      path: "/service-history",
      icon: <History size={20} />,
    },
    {
      name: "Billing",
      path: "/billing",
      icon: <CreditCard size={20} />,
    },
    {
      name: "Payment",
      path: "/payment",
      icon: <Wallet size={20} />,
    },
    {
      name: "Feedback & Ratings",
      path: "/feedback",
      icon: <MessageSquare size={20} />,
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("autoHubSession");
    navigate("/login");
  };

  return (
    <aside className="sidebar">

      {/* Logo Section */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Gauge size={25} />
        </div>

        <div className="logo-text">
          <h2>AUTO HUB</h2>
          <span>VEHICLE CARE</span>
        </div>
      </div>

      {/* Customer Profile */}
      <div className="sidebar-profile">
        <div className="profile-avatar">
          {username.charAt(0).toUpperCase()}
        </div>

        <div className="profile-info">
          <h4>{username}</h4>
          <span>Customer Account</span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="sidebar-menu">
        <p className="menu-heading">MAIN MENU</p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>

      {/* Help and Support */}
      <div className="sidebar-help">
        <p className="menu-heading">HELP & SUPPORT</p>

        <div className="help-box">

          <div className="help-item">
            <Mail size={17} />

            <div>
              <span>Email Us</span>
              <p>support@autohub.com</p>
            </div>
          </div>

          <div className="help-item">
            <Phone size={17} />

            <div>
              <span>Contact Us</span>
              <p>+91 98765 43210</p>
            </div>
          </div>

        </div>
      </div>

      {/* Logout Section */}
      <div className="sidebar-bottom">
        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
