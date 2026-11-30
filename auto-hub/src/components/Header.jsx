
import React from "react";
import { Search, Bell, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Header.css";

function Header() {
  const navigate = useNavigate();

  return (
    <header className="top-header">

      <div className="header-left">
        <h2>Dashboard</h2>
        <p>Welcome back! Here's your vehicle overview.</p>
      </div>

      <div className="header-right">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search anything..."
          />
        </div>

        <button
          className="notification-btn"
          title="Notifications"
        >
          <Bell size={20} />
          <span></span>
        </button>

        <button
          className="header-book-btn"
          onClick={() => navigate("/services")}
        >
          <Plus size={17} />
          Book Service
        </button>

      </div>

    </header>
  );
}

export default Header;
