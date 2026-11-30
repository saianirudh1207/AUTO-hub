

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  CarFront,
  Wrench,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck
} from "lucide-react";

import API from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const roleInfo = {
    customer: {
      title: "Why choose Customer?",
      description:
        "Choose Customer if you want to book vehicle services, manage your vehicles, track appointments, view bills and make payments.",
      icon: <CarFront size={25} />,
      features: [
        "Book vehicle service appointments",
        "Manage your vehicles",
        "Track service history",
        "View bills and payments"
      ]
    },
    workshop: {
      title: "Why choose Workshop?",
      description:
        "Choose Workshop if you manage a vehicle service center. You can view customer bookings, manage appointments and update service status.",
      icon: <Wrench size={25} />,
      features: [
        "View customer bookings",
        "Manage appointments",
        "Update service status",
        "Monitor workshop activities"
      ]
    }
  };

  // Login using backend API
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
        role
      });

      const { token, user } = response.data;

      // Store JWT token
      localStorage.setItem("autoHubToken", token);

      // Store user session
      const session = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };

      localStorage.setItem(
        "autoHubSession",
        JSON.stringify(session)
      );

      // Navigate according to account role
      if (user.role === "workshop") {
        navigate("/workshop-dashboard");
      } else {
        navigate("/dashboard");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left Information Section */}
        <div className="login-left">
          <div className="login-brand">
            <div className="brand-icon">
              <CarFront size={35} />
            </div>

            <div>
              <h1>AUTO HUB</h1>
              <p>VEHICLE SERVICE MANAGEMENT</p>
            </div>
          </div>

          <div className="login-welcome">
            <span className="welcome-tag">
              SMART VEHICLE CARE
            </span>

            <h2>
              Your Vehicle.
              <br />
              Our Responsibility.
            </h2>

            <p>
              Manage vehicle services, appointments and workshop
              activities through one simple platform.
            </p>
          </div>

          <div className="login-benefits">
            <div>
              <ShieldCheck size={20} />
              <span>Easy Service Management</span>
            </div>

            <div>
              <ShieldCheck size={20} />
              <span>Quick Appointment Booking</span>
            </div>

            <div>
              <ShieldCheck size={20} />
              <span>Convenient Vehicle Tracking</span>
            </div>
          </div>

          <div className="login-footer-text">
            Drive Smart. Stay Safe.
          </div>
        </div>

        {/* Right Login Section */}
        <div className="login-right">
          <div className="login-form-wrapper">

            <div className="login-heading">
              <h2>Welcome Back!</h2>
              <p>Sign in to continue to Auto Hub</p>
            </div>

            {/* Role Selection */}
            <div className="role-selection">
              <label className="section-label">
                Select your account type
              </label>

              <div className="role-buttons">

                <button
                  type="button"
                  className={`role-button ${
                    role === "customer" ? "active" : ""
                  }`}
                  onClick={() => {
                    setRole("customer");
                    setError("");
                  }}
                >
                  <User size={20} />
                  <span>Customer</span>
                </button>

                <button
                  type="button"
                  className={`role-button ${
                    role === "workshop" ? "active" : ""
                  }`}
                  onClick={() => {
                    setRole("workshop");
                    setError("");
                  }}
                >
                  <Wrench size={20} />
                  <span>Workshop</span>
                </button>

              </div>

              {/* Dynamic Role Explanation */}
              <div className="role-info" key={role}>
                <div className="role-info-heading">
                  <div className="role-info-icon">
                    {roleInfo[role].icon}
                  </div>

                  <h4>{roleInfo[role].title}</h4>
                </div>

                <p>{roleInfo[role].description}</p>

                <ul>
                  {roleInfo[role].features.map((feature, index) => (
                    <li key={index}>
                      <span className="feature-check">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin}>

              <div className="form-group">
                <label>Email Address</label>

                <div className="input-wrapper">
                  <Mail size={19} />

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>

                <div className="input-wrapper">
                  <Lock size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            <div className="register-link">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </div>

            <div className="login-security">
              <ShieldCheck size={15} />
              Secure access to your Auto Hub account
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
