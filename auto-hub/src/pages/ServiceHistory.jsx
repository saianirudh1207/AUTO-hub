
import React, { useEffect, useState } from "react";
import {
  Search,
  ClipboardList,
  CalendarDays,
  Clock,
  CarFront,
  Wrench,
} from "lucide-react";
import API from "../services/api";
import "./ServiceHistory.css";

function ServiceHistory() {
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Load customer appointments from MongoDB
  const loadAppointments = async () => {
    try {
      setLoading(true);

      const response = await API.get("/appointments/my");

      setAppointments(response.data.appointments || []);
      setMessage("");
    } catch (error) {
      console.error("Error loading service history:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to load service history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Format appointment date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Search and status filtering
  const filteredAppointments = appointments.filter((item) => {
    const searchText = search.toLowerCase();

    const bookingId = String(item._id || "").toLowerCase();
    const service = String(item.service?.name || "").toLowerCase();
    const vehicle = `${item.vehicle?.brand || ""} ${
      item.vehicle?.model || ""
    }`.toLowerCase();
    const workshop = String(item.workshop?.name || "").toLowerCase();
    const registration = String(
      item.vehicle?.registration || ""
    ).toLowerCase();

    const matchesSearch =
      bookingId.includes(searchText) ||
      service.includes(searchText) ||
      vehicle.includes(searchText) ||
      workshop.includes(searchText) ||
      registration.includes(searchText);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Status CSS class
  const getStatusClass = (status) => {
    switch (status) {
      case "Confirmed":
        return "status-confirmed";
      case "Accepted":
        return "status-confirmed";
      case "In Progress":
        return "status-progress";
      case "Completed":
        return "status-completed";
      case "Cancelled":
      case "Rejected":
        return "status-cancelled";
      default:
        return "status-confirmed";
    }
  };

  if (loading) {
    return (
      <div className="history-page">
        <div className="history-empty">
          <ClipboardList size={48} />
          <h2>Loading Service History...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="history-page">
      <div className="history-heading">
        <div>
          <h1>Service History</h1>
          <p>
            Track your vehicle service bookings and previous services.
          </p>
        </div>

        <div className="history-total">
          <ClipboardList size={22} />
          <div>
            <h3>{appointments.length}</h3>
            <span>Total Bookings</span>
          </div>
        </div>
      </div>

      {message && (
        <div className="history-message">
          {message}
          <button onClick={loadAppointments}>Retry</button>
        </div>
      )}

      <div className="history-toolbar">
        <div className="history-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search booking, service, vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Accepted">Accepted</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="history-list">
        {filteredAppointments.length === 0 ? (
          <div className="history-empty">
            <ClipboardList size={48} />
            <h2>No service records found</h2>
            <p>Your booked appointments will appear here.</p>
          </div>
        ) : (
          filteredAppointments
            .slice()
            .sort(
              (a, b) =>
                new Date(b.createdAt || b.appointmentDate) -
                new Date(a.createdAt || a.appointmentDate)
            )
            .map((item) => {
              const serviceName =
                item.service?.name || "Vehicle Service";

              const vehicleName = item.vehicle
                ? `${item.vehicle.brand || ""} ${
                    item.vehicle.model || ""
                  }`.trim()
                : "N/A";

              const registration =
                item.vehicle?.registration || "N/A";

              const workshopName =
                item.workshop?.name || "N/A";

              const servicePrice =
                item.approvedAmount ??
                item.service?.price ??
                0;

              return (
                <div className="history-card" key={item._id}>
                  <div className="history-card-top">
                    <div>
                      <span className="booking-label">
                        BOOKING ID
                      </span>
                      <h3>{item._id}</h3>
                    </div>

                    <span
                      className={`history-status ${getStatusClass(
                        item.status
                      )}`}
                    >
                      {item.status || "Confirmed"}
                    </span>
                  </div>

                  <div className="history-details">
                    <div className="history-detail">
                      <Wrench size={18} />
                      <div>
                        <span>Service</span>
                        <strong>{serviceName}</strong>
                      </div>
                    </div>

                    <div className="history-detail">
                      <CarFront size={18} />
                      <div>
                        <span>Vehicle</span>
                        <strong>{vehicleName || "N/A"}</strong>
                        <small>{registration}</small>
                      </div>
                    </div>

                    <div className="history-detail">
                      <CalendarDays size={18} />
                      <div>
                        <span>Service Date</span>
                        <strong>
                          {formatDate(item.appointmentDate)}
                        </strong>
                      </div>
                    </div>

                    <div className="history-detail">
                      <Clock size={18} />
                      <div>
                        <span>Time</span>
                        <strong>
                          {item.appointmentTime || "N/A"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="history-card-bottom">
                    <div>
                      <span>Workshop</span>
                      <strong>{workshopName}</strong>
                    </div>

                    <div className="history-price">
                      <span>
                        {item.billApproved
                          ? "Final Approved Bill"
                          : "Catalogue Price"}
                      </span>
                      <strong>₹{servicePrice}</strong>
                    </div>
                  </div>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}

export default ServiceHistory;
