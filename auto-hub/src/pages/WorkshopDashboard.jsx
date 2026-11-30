
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Wrench,
  CheckCircle,
  RefreshCw,
  LogOut,
  ClipboardList,
  CreditCard,
} from "lucide-react";
import API from "../services/api";
import "./WorkshopDashboard.css";

function WorkshopDashboard() {
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Get workshop session
  useEffect(() => {
    try {
      const savedSession = JSON.parse(
        localStorage.getItem("autoHubSession") || "null"
      );

      setSession(savedSession);
    } catch {
      setSession(null);
    }
  }, []);

  // Load workshop appointments and payments from MongoDB
  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [appointmentResponse, paymentResponse] =
        await Promise.all([
          API.get("/appointments/workshop"),
          API.get("/payments/workshop"),
        ]);

      setAppointments(
        appointmentResponse.data.appointments || []
      );

      setPayments(
        paymentResponse.data.payments || []
      );

      setMessage("");
    } catch (error) {
      console.error("Dashboard loading error:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.role === "workshop") {
      loadDashboard();
    } else if (session) {
      setLoading(false);
    }
  }, [session]);

  // Refresh dashboard
  const refreshAppointments = () => {
    loadDashboard();
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("autoHubSession");
    localStorage.removeItem("autoHubToken");
    navigate("/login");
  };

  // Appointment statistics
  const confirmed = appointments.filter(
    (item) =>
      item.status === "Confirmed" ||
      item.status === "Accepted"
  ).length;

  const inProgress = appointments.filter(
    (item) => item.status === "In Progress"
  ).length;

  const completed = appointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const pending = appointments.filter(
    (item) => item.status === "Confirmed"
  ).length;

  // Calculate successful payment total
  const successfulPayments = payments.filter(
    (payment) => payment.paymentStatus === "Success"
  );

  const totalPayments = successfulPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  // Format appointment date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Recent appointments
  const recentAppointments = appointments
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.appointmentDate) -
        new Date(a.createdAt || a.appointmentDate)
    )
    .slice(0, 5);

  if (!session) {
    return (
      <div className="workshop-dashboard">
        Please log in to access the workshop dashboard.
      </div>
    );
  }

  if (session.role !== "workshop") {
    return (
      <div className="workshop-dashboard">
        This dashboard is available only for workshop accounts.
      </div>
    );
  }

  return (
    <div className="workshop-dashboard">
      <div className="workshop-dashboard-header">
        <div>
          <p className="workshop-eyebrow">
            WORKSHOP MANAGEMENT
          </p>

          <h1>Workshop Dashboard</h1>

          <p className="workshop-welcome">
            Welcome, {session?.name || "Workshop"}.
            Manage customer bookings and service progress.
          </p>
        </div>

        <div className="workshop-header-actions">
          <button
            onClick={refreshAppointments}
            className="refresh-btn"
            disabled={loading}
          >
            <RefreshCw size={18} />
            {loading ? "Loading..." : "Refresh"}
          </button>

          <button
            onClick={logout}
            className="workshop-logout-btn"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {message && (
        <div className="booking-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <div className="workshop-stats">
        <div className="workshop-stat-card">
          <div className="stat-icon blue">
            <CalendarDays />
          </div>

          <div>
            <p>Total Bookings</p>
            <h2>{loading ? "..." : appointments.length}</h2>
          </div>
        </div>

        <div className="workshop-stat-card">
          <div className="stat-icon orange">
            <Clock />
          </div>

          <div>
            <p>Confirmed / Accepted</p>
            <h2>{loading ? "..." : confirmed}</h2>
          </div>
        </div>

        <div className="workshop-stat-card">
          <div className="stat-icon purple">
            <Wrench />
          </div>

          <div>
            <p>In Progress</p>
            <h2>{loading ? "..." : inProgress}</h2>
          </div>
        </div>

        <div className="workshop-stat-card">
          <div className="stat-icon green">
            <CheckCircle />
          </div>

          <div>
            <p>Completed</p>
            <h2>{loading ? "..." : completed}</h2>
          </div>
        </div>

        <div className="workshop-stat-card">
          <div className="stat-icon blue">
            <CreditCard />
          </div>

          <div>
            <p>Payments Received</p>
            <h2>
              {loading
                ? "..."
                : `₹${totalPayments.toLocaleString("en-IN")}`}
            </h2>
          </div>
        </div>
      </div>

      <section className="workshop-booking-panel">
        <div className="workshop-panel-heading">
          <div>
            <h2>Customer Appointments</h2>
            <p>
              View bookings, manage services and finalise customer bills.
            </p>
          </div>

          <ClipboardList size={30} />
        </div>

        <div className="workshop-panel-actions">
          <button
            className="manage-bookings-btn"
            onClick={() => navigate("/workshop-bookings")}
          >
            <ClipboardList size={18} />
            Manage Bookings & Finalise Bills
          </button>

          <button
            className="refresh-list-btn"
            onClick={refreshAppointments}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh Bookings
          </button>
        </div>

        {loading ? (
          <div className="workshop-empty-state">
            <RefreshCw size={44} />
            <h3>Loading Appointments...</h3>
          </div>
        ) : appointments.length === 0 ? (
          <div className="workshop-empty-state">
            <CalendarDays size={44} />
            <h3>No Appointments Found</h3>
            <p>
              Customer bookings will appear here after they book a service.
            </p>
          </div>
        ) : (
          <div className="workshop-recent-list">
            {recentAppointments.map((item) => {
              const customerName =
                item.customer?.name || "Customer";

              const serviceName =
                item.service?.name || "Service";

              const registration =
                item.vehicle?.registration || "Vehicle";

              const status = item.status || "Confirmed";

              return (
                <div
                  className="workshop-recent-item"
                  key={item._id}
                >
                  <div>
                    <strong>{serviceName}</strong>

                    <p>
                      {customerName} · {registration}
                    </p>

                    <small>
                      {formatDate(item.appointmentDate)} at{" "}
                      {item.appointmentTime || "N/A"}
                    </small>
                  </div>

                  <span
                    className={`workshop-status ${status
                      .toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="workshop-payment-note">
          <CreditCard size={18} />

          <span>
            Finalise bills here. Customers can pay online by UPI or Card;
            workshop staff can record Cash payments.
          </span>
        </div>
      </section>
    </div>
  );
}

export default WorkshopDashboard;
