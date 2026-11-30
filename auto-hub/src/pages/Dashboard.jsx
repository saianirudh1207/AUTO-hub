
import React, { useEffect, useState } from "react";
import {
  CarFront,
  CalendarCheck,
  Clock,
  Wallet,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Wrench,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Get logged-in customer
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

  // Load dashboard data from MongoDB
  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [
        vehicleResponse,
        appointmentResponse,
        paymentResponse,
      ] = await Promise.all([
        API.get("/vehicles"),
        API.get("/appointments/my"),
        API.get("/payments/my"),
      ]);

      setVehicles(vehicleResponse.data.vehicles || []);
      setAppointments(appointmentResponse.data.appointments || []);
      setPayments(paymentResponse.data.payments || []);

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
    if (session?.role === "customer") {
      loadDashboard();
    } else if (session) {
      setLoading(false);
    }
  }, [session]);

  // Appointment statistics
  const pendingServices = appointments.filter(
    (item) =>
      item.status === "Confirmed" ||
      item.status === "Accepted" ||
      item.status === "In Progress"
  ).length;

  // Calculate successful payments this month
  const currentDate = new Date();

  const monthlyPayments = payments.filter((payment) => {
    if (payment.paymentStatus !== "Success" || !payment.paidAt) {
      return false;
    }

    const paymentDate = new Date(payment.paidAt);

    return (
      paymentDate.getMonth() === currentDate.getMonth() &&
      paymentDate.getFullYear() === currentDate.getFullYear()
    );
  });

  const totalSpending = monthlyPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  // Dashboard statistics
  const stats = [
    {
      title: "Total Vehicles",
      value: vehicles.length,
      change: "Registered vehicles",
      icon: CarFront,
    },
    {
      title: "Total Bookings",
      value: appointments.length,
      change: "All appointments",
      icon: CalendarCheck,
    },
    {
      title: "Pending Services",
      value: pendingServices,
      change: "Needs attention",
      icon: Clock,
    },
    {
      title: "Total Spending",
      value: `₹${totalSpending.toLocaleString("en-IN")}`,
      change: "This month",
      icon: Wallet,
    },
  ];

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Recent bookings
  const recentBookings = appointments
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.appointmentDate) -
        new Date(a.createdAt || a.appointmentDate)
    )
    .slice(0, 5);

  // Status class
  const getStatusClass = (status) => {
    const normalized = String(status || "Confirmed")
      .toLowerCase()
      .replaceAll(" ", "-");

    return normalized;
  };

  // Logout / login validation
  if (!session) {
    return (
      <div className="dashboard-page">
        Please log in to view your dashboard.
      </div>
    );
  }

  if (session.role !== "customer") {
    return (
      <div className="dashboard-page">
        This dashboard is available only for customer accounts.
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Welcome Section */}
      <section className="welcome-section">
        <div>
          <p className="welcome-label">AUTO HUB / OVERVIEW</p>

          <h1>
            Welcome, {session.name || "Customer"}
          </h1>

          <p className="welcome-description">
            Manage your vehicles and keep them running smoothly.
          </p>
        </div>

        <div className="welcome-car">
          <CarFront size={95} strokeWidth={1.2} />
        </div>
      </section>

      {message && (
        <div className="dashboard-message">
          {message}
          <button onClick={loadDashboard}>Retry</button>
        </div>
      )}

      {/* Statistics */}
      <section className="stats-grid">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={index}>
              <div className="stat-top">
                <div className="stat-icon">
                  <Icon size={22} />
                </div>

                <ArrowUpRight size={18} className="stat-arrow" />
              </div>

              <p>{item.title}</p>

              <h2>{loading ? "..." : item.value}</h2>

              <span>{item.change}</span>
            </div>
          );
        })}
      </section>

      {/* Main Dashboard Grid */}
      <section className="dashboard-grid">
        {/* Recent Bookings */}
        <div className="dashboard-card bookings-card">
          <div className="card-heading">
            <div>
              <h3>Recent Bookings</h3>
              <p>Track your latest service appointments</p>
            </div>

            <button
              className="view-all-btn"
              onClick={() => navigate("/service-history")}
            >
              View All <ArrowRight size={15} />
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>BOOKING ID</th>
                  <th>VEHICLE</th>
                  <th>SERVICE</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5">Loading bookings...</td>
                  </tr>
                ) : recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      No bookings found. Book your first service!
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((booking) => {
                    const vehicleName = booking.vehicle
                      ? `${booking.vehicle.brand || ""} ${
                          booking.vehicle.model || ""
                        }`.trim()
                      : "N/A";

                    const serviceName =
                      booking.service?.name || "Vehicle Service";

                    return (
                      <tr key={booking._id}>
                        <td className="booking-id">
                          {String(booking._id).slice(-8).toUpperCase()}
                        </td>

                        <td>{vehicleName || "N/A"}</td>

                        <td>{serviceName}</td>

                        <td>{formatDate(booking.appointmentDate)}</td>

                        <td>
                          <span
                            className={
                              "status-badge " +
                              getStatusClass(booking.status)
                            }
                          >
                            {booking.status || "Confirmed"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card quick-card">
          <h3>Quick Actions</h3>
          <p>Access your frequently used features</p>

          <button
            className="quick-action"
            onClick={() => navigate("/services")}
          >
            <div className="quick-icon">
              <CalendarDays size={21} />
            </div>

            <div>
              <h4>Book a Service</h4>
              <span>Schedule vehicle maintenance</span>
            </div>

            <ArrowRight size={17} />
          </button>

          <button
            className="quick-action"
            onClick={() => navigate("/vehicles")}
          >
            <div className="quick-icon">
              <CarFront size={21} />
            </div>

            <div>
              <h4>Add Vehicle</h4>
              <span>Register a new vehicle</span>
            </div>

            <ArrowRight size={17} />
          </button>

          <button
            className="quick-action"
            onClick={() => navigate("/billing")}
          >
            <div className="quick-icon">
              <Wallet size={21} />
            </div>

            <div>
              <h4>View Bills</h4>
              <span>Check your payment history</span>
            </div>

            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* Vehicle Section */}
      <section className="vehicle-section">
        <div className="card-heading">
          <div>
            <h3>My Vehicles</h3>
            <p>Your registered vehicles</p>
          </div>

          <button
            className="view-all-btn"
            onClick={() => navigate("/vehicles")}
          >
            View All <ArrowRight size={15} />
          </button>
        </div>

        <div className="vehicle-grid">
          {loading ? (
            <p>Loading vehicles...</p>
          ) : vehicles.length === 0 ? (
            <div className="vehicle-card">
              <div className="vehicle-details">
                <CarFront size={45} />
                <h3>No Vehicles Registered</h3>
                <p>Add your first vehicle to get started.</p>

                <button
                  className="view-all-btn"
                  onClick={() => navigate("/vehicles")}
                >
                  Add Vehicle <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            vehicles.slice(0, 4).map((vehicle) => {
              const vehicleName = `${vehicle.brand || ""} ${
                vehicle.model || ""
              }`.trim();

              const fuel = vehicle.fuel || "Not specified";

              const vehicleAppointments = appointments.filter(
                (appointment) => {
                  const appointmentVehicle =
                    appointment.vehicle?._id ||
                    appointment.vehicle;

                  return (
                    String(appointmentVehicle) ===
                    String(vehicle._id)
                  );
                }
              );

              const lastCompleted = vehicleAppointments
                .filter((item) => item.status === "Completed")
                .sort(
                  (a, b) =>
                    new Date(b.appointmentDate) -
                    new Date(a.appointmentDate)
                )[0];

              return (
                <div className="vehicle-card" key={vehicle._id}>
                  <div className="vehicle-image">
                    <CarFront size={65} />
                  </div>

                  <div className="vehicle-details">
                    <span className="vehicle-type">
                      {fuel.toUpperCase()}
                    </span>

                    <h3>{vehicleName || "Vehicle"}</h3>

                    <p>
                      Registration: {vehicle.registration || "N/A"}
                    </p>

                    <div className="vehicle-info">
                      <span>
                        <Wrench size={14} />
                        {lastCompleted
                          ? "Last Service"
                          : "Service Status"}
                      </span>

                      <span
                        className={
                          lastCompleted
                            ? "completed-status"
                            : "due-status"
                        }
                      >
                        {lastCompleted
                          ? "Completed"
                          : "No completed service"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
