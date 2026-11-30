
import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  CarFront,
  Wrench,
  XCircle,
  RefreshCw,
  CheckCircle,
} from "lucide-react";
import "./ManageAppointments.css";

function ManageAppointments() {
  const session = JSON.parse(
    localStorage.getItem("autoHubSession") || "null"
  );

  const email = session?.email || "guest";
  const storageKey = `autoHubAppointments_${email}`;

  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [message, setMessage] = useState("");

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
  ];

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) || "[]"
    );
    setAppointments(saved);
  }, [storageKey]);

  const saveAppointments = (updated) => {
    localStorage.setItem(storageKey, JSON.stringify(updated));
    setAppointments(updated);
  };

  const handleCancel = (appointment) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel booking ${appointment.id}?`
    );

    if (!confirmed) return;

    const updated = appointments.map((item) =>
      item.id === appointment.id
        ? { ...item, status: "Cancelled" }
        : item
    );

    saveAppointments(updated);
    setMessage("Appointment cancelled successfully.");
  };

  const openReschedule = (appointment) => {
    setSelectedAppointment(appointment);
    setNewDate(appointment.date);
    setNewTime(appointment.time);
    setMessage("");
  };

  const handleReschedule = (e) => {
    e.preventDefault();

    if (!newDate || !newTime) {
      setMessage("Please select a date and time.");
      return;
    }

    if (newDate < minDate) {
      setMessage("Please select today or a future date.");
      return;
    }

    const slotAlreadyBooked = appointments.some(
      (item) =>
        item.id !== selectedAppointment.id &&
        item.workshopId === selectedAppointment.workshopId &&
        item.date === newDate &&
        item.time === newTime &&
        item.status !== "Cancelled"
    );

    if (slotAlreadyBooked) {
      setMessage("This time slot is already booked. Please choose another.");
      return;
    }

    const updated = appointments.map((item) =>
      item.id === selectedAppointment.id
        ? {
            ...item,
            date: newDate,
            time: newTime,
            status: "Confirmed",
            rescheduledAt: new Date().toISOString(),
          }
        : item
    );

    saveAppointments(updated);
    setSelectedAppointment(null);
    setMessage("Appointment rescheduled successfully.");
  };

  const getStatusClass = (status) => {
    if (status === "Completed") return "manage-completed";
    if (status === "Cancelled") return "manage-cancelled";
    if (status === "In Progress") return "manage-progress";
    return "manage-confirmed";
  };

  return (
    <div className="manage-page">
      <div className="manage-heading">
        <div>
          <h1>Manage Appointments</h1>
          <p>Cancel or reschedule your vehicle service bookings.</p>
        </div>

        <div className="manage-count">
          <CalendarDays size={22} />
          <div>
            <h3>{appointments.length}</h3>
            <span>Total Appointments</span>
          </div>
        </div>
      </div>

      {message && (
        <div className="manage-message">
          <CheckCircle size={18} />
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <div className="manage-list">
        {appointments.length === 0 ? (
          <div className="manage-empty">
            <CalendarDays size={48} />
            <h2>No Appointments Found</h2>
            <p>Your bookings will appear here.</p>
          </div>
        ) : (
          appointments
            .slice()
            .sort(
              (a, b) =>
                new Date(b.bookedAt || b.date) -
                new Date(a.bookedAt || a.date)
            )
            .map((appointment) => {
              const canManage =
                appointment.status === "Confirmed";

              return (
                <div className="manage-card" key={appointment.id}>
                  <div className="manage-card-top">
                    <div>
                      <span className="manage-label">BOOKING ID</span>
                      <h3>{appointment.id}</h3>
                    </div>

                    <span
                      className={`manage-status ${getStatusClass(
                        appointment.status
                      )}`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className="manage-details">
                    <div>
                      <Wrench size={18} />
                      <section>
                        <span>Service</span>
                        <strong>{appointment.service}</strong>
                      </section>
                    </div>

                    <div>
                      <CarFront size={18} />
                      <section>
                        <span>Vehicle</span>
                        <strong>{appointment.vehicle}</strong>
                        <small>{appointment.registration}</small>
                      </section>
                    </div>

                    <div>
                      <CalendarDays size={18} />
                      <section>
                        <span>Date</span>
                        <strong>{appointment.date}</strong>
                      </section>
                    </div>

                    <div>
                      <Clock size={18} />
                      <section>
                        <span>Time</span>
                        <strong>{appointment.time}</strong>
                      </section>
                    </div>
                  </div>

                  <div className="manage-workshop">
                    <span>Workshop</span>
                    <strong>{appointment.workshop}</strong>
                  </div>

                  {canManage && (
                    <div className="manage-actions">
                      <button
                        className="reschedule-button"
                        onClick={() => openReschedule(appointment)}
                      >
                        <RefreshCw size={17} />
                        Reschedule
                      </button>

                      <button
                        className="cancel-button"
                        onClick={() => handleCancel(appointment)}
                      >
                        <XCircle size={17} />
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              );
            })
        )}
      </div>

      {selectedAppointment && (
        <div className="manage-modal-overlay">
          <form
            className="manage-modal"
            onSubmit={handleReschedule}
          >
            <button
              type="button"
              className="manage-close"
              onClick={() => setSelectedAppointment(null)}
            >
              ×
            </button>

            <h2>Reschedule Appointment</h2>
            <p>
              Booking ID: {selectedAppointment.id}
            </p>

            <label>New Service Date</label>
            <input
              type="date"
              min={minDate}
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              required
            />

            <label>New Time Slot</label>
            <select
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              required
            >
              <option value="">Select Time</option>
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>

            <button type="submit" className="save-reschedule">
              <RefreshCw size={18} />
              Confirm Reschedule
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ManageAppointments;
