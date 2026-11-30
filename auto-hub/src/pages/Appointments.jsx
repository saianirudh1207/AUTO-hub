
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  CarFront,
  Wrench,
  MapPin,
  CheckCircle,
  ArrowRight,
  ClipboardList
} from "lucide-react";

import API from "../services/api";
import "./Appointments.css";

function Appointments() {
  const navigate = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [workshops, setWorkshops] = useState([]);

  const [service, setService] = useState(null);
  const [vehicleId, setVehicleId] = useState("");
  const [workshop, setWorkshop] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM"
  ];

  // Load vehicles, services, workshops and appointments
  const loadBookingData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        vehicleResponse,
        serviceResponse,
        workshopResponse,
        appointmentResponse
      ] = await Promise.all([
        API.get("/vehicles"),
        API.get("/services"),
        API.get("/workshops"),
        API.get("/appointments/my")
      ]);

      const vehicleList = vehicleResponse.data.vehicles || [];
      const serviceList = serviceResponse.data.services || [];
      const workshopList = workshopResponse.data.workshops || [];
      const appointmentList = appointmentResponse.data.appointments || [];

      setVehicles(vehicleList);
      setServices(serviceList);
      setWorkshops(workshopList);
      setAppointments(appointmentList);

      if (vehicleList.length > 0) {
        setVehicleId(vehicleList[0]._id);
      }

      const savedService = JSON.parse(
        localStorage.getItem("autoHubSelectedService") || "null"
      );

      if (savedService) {
        const matchingService = serviceList.find(
          (item) =>
            item._id === savedService._id ||
            item._id === savedService.id
        );

        setService(matchingService || null);
      } else {
        setService(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load booking details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookingData();
  }, []);

  // Today's date
  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  // Check appointments already booked by this customer
  const isSlotBooked = (slot) => {
    if (!date || !workshop) return false;

    return appointments.some((appointment) => {
      const appointmentDate = new Date(
        appointment.appointmentDate
      );

      const savedDate = [
        appointmentDate.getFullYear(),
        String(appointmentDate.getMonth() + 1).padStart(2, "0"),
        String(appointmentDate.getDate()).padStart(2, "0")
      ].join("-");

      const savedWorkshop =
        appointment.workshop?._id || appointment.workshop;

      return (
        savedDate === date &&
        appointment.appointmentTime === slot &&
        savedWorkshop === workshop &&
        !["Cancelled", "Rejected"].includes(appointment.status)
      );
    });
  };

  // Book appointment through backend
  const handleBooking = async (e) => {
    e.preventDefault();

    setError("");
    setConfirmed(null);

    if (!service) {
      setError("Please select a service first.");
      return;
    }

    if (!vehicles.some((vehicle) => vehicle._id === vehicleId)) {
      setError("Please add and select a vehicle first.");
      return;
    }

    if (!workshop || !date || !time) {
      setError("Please complete all appointment details.");
      return;
    }

    if (date < minDate) {
      setError("Please select today or a future date.");
      return;
    }

    if (isSlotBooked(time)) {
      setError("This time slot is already booked. Choose another.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.post("/appointments", {
        vehicleId,
        serviceId: service._id,
        workshopId: workshop,
        appointmentDate: date,
        appointmentTime: time
      });

      const appointment = response.data.appointment;

      const selectedVehicle = vehicles.find(
        (vehicle) => vehicle._id === vehicleId
      );

      const selectedWorkshop = workshops.find(
        (item) => item._id === workshop
      );

      const confirmation = {
        id: appointment._id,
        service: service.name,
        vehicle: `${selectedVehicle.brand} ${selectedVehicle.model}`,
        workshop: selectedWorkshop?.name || "Selected Workshop",
        date,
        time,
        status: appointment.status
      };

      setConfirmed(confirmation);

      setAppointments((previous) => [
        ...previous,
        appointment
      ]);

      setTime("");
      localStorage.removeItem("autoHubSelectedService");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Appointment booking failed. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle._id === vehicleId
  );

  const selectedWorkshop = workshops.find(
    (item) => item._id === workshop
  );

  return (
    <div className="appointments-page">

      {/* Heading */}
      <div className="appointment-heading">
        <div>
          <span className="appointment-label">
            AUTO HUB / APPOINTMENT MANAGEMENT
          </span>

          <h1>Book an Appointment</h1>

          <p>
            Schedule your vehicle service at your preferred workshop.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="appointment-form-card">
          <p>Loading booking details...</p>
        </div>
      ) : (
        <div className="appointment-layout">

          {/* Booking Form */}
          <div className="appointment-form-card">

            <div className="appointment-card-heading">
              <CalendarDays size={23} />

              <div>
                <h2>Appointment Details</h2>
                <p>Fill in the details to book your service.</p>
              </div>
            </div>

            <form onSubmit={handleBooking}>

              {/* Service */}
              <div className="appointment-field">
                <label>
                  <Wrench size={16} /> Selected Service
                </label>

                {service ? (
                  <div className="selected-service">
                    <div>
                      <strong>{service.name}</strong>
                      <span>
                        ₹{Number(service.price).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="no-selected-service">
                    <span>No service selected.</span>

                    <button
                      type="button"
                      onClick={() => navigate("/services")}
                    >
                      Browse Services
                    </button>
                  </div>
                )}
              </div>

              {/* Vehicle */}
              <div className="appointment-field">
                <label>
                  <CarFront size={16} /> Select Vehicle
                </label>

                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                >
                  <option value="">Choose your vehicle</option>

                  {vehicles.map((vehicle) => (
                    <option key={vehicle._id} value={vehicle._id}>
                      {vehicle.brand} {vehicle.model} - {vehicle.registration}
                    </option>
                  ))}
                </select>

                {vehicles.length === 0 && (
                  <button
                    type="button"
                    className="add-vehicle-link"
                    onClick={() => navigate("/vehicles")}
                  >
                    + Add a vehicle first
                  </button>
                )}
              </div>

              {/* Workshop */}
              <div className="appointment-field">
                <label>
                  <MapPin size={16} /> Select Workshop
                </label>

                <select
                  value={workshop}
                  onChange={(e) => {
                    setWorkshop(e.target.value);
                    setTime("");
                  }}
                >
                  <option value="">Choose a workshop</option>

                  {workshops.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                {workshops.length === 0 && (
                  <p>No workshops are currently registered.</p>
                )}
              </div>

              {/* Date */}
              <div className="appointment-field">
                <label>
                  <CalendarDays size={16} /> Select Date
                </label>

                <input
                  type="date"
                  min={minDate}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTime("");
                  }}
                />
              </div>

              {/* Time Slots */}
              <div className="appointment-field">
                <label>
                  <Clock size={16} /> Available Time Slots
                </label>

                <div className="time-slots">
                  {timeSlots.map((slot) => {
                    const isBooked = isSlotBooked(slot);

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!date || !workshop || isBooked}
                        className={
                          time === slot
                            ? "time-slot selected"
                            : "time-slot"
                        }
                        onClick={() => setTime(slot)}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>

                <p className="slot-note">
                  Select a workshop and date to see available slots.
                  Booked slots are disabled.
                </p>
              </div>

              {error && (
                <p className="appointment-error">{error}</p>
              )}

              <button
                type="submit"
                className="confirm-booking-btn"
                disabled={saving || loading}
              >
                {saving ? "Booking..." : "Confirm Appointment"}
                {!saving && <ArrowRight size={18} />}
              </button>

            </form>
          </div>

          {/* Information Card */}
          <div className="appointment-side">

            <div className="booking-info-card">

              <div className="info-icon">
                <ClipboardList size={25} />
              </div>

              <h3>Booking Information</h3>

              <p>
                Choose your preferred workshop and available
                time slot to schedule your vehicle service.
              </p>

              <div className="info-line">
                <CheckCircle size={17} />
                Easy appointment booking
              </div>

              <div className="info-line">
                <CheckCircle size={17} />
                Workshop selection
              </div>

              <div className="info-line">
                <CheckCircle size={17} />
                Booking confirmation
              </div>

            </div>

            {/* Appointment Summary */}
            <div className="appointment-summary-card">
              <h3>Appointment Summary</h3>

              <div>
                <span>Service</span>
                <strong>{service?.name || "Not selected"}</strong>
              </div>

              <div>
                <span>Vehicle</span>
                <strong>
                  {selectedVehicle
                    ? `${selectedVehicle.brand} ${selectedVehicle.model}`
                    : "Not selected"}
                </strong>
              </div>

              <div>
                <span>Workshop</span>
                <strong>
                  {selectedWorkshop?.name || "Not selected"}
                </strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{date || "Not selected"}</strong>
              </div>

              <div>
                <span>Time</span>
                <strong>{time || "Not selected"}</strong>
              </div>

              <div className="summary-total">
                <span>Estimated Amount</span>
                <strong>
                  ₹{service
                    ? Number(service.price).toLocaleString("en-IN")
                    : "0"}
                </strong>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Confirmation Popup */}
      {confirmed && (
        <div className="confirmation-overlay">

          <div className="confirmation-card">

            <div className="confirmation-icon">
              <CheckCircle size={48} />
            </div>

            <h2>Booking Confirmed!</h2>

            <p>
              Your vehicle service appointment has been successfully booked.
            </p>

            <div className="confirmation-details">

              <div>
                <span>Booking ID</span>
                <strong>{confirmed.id}</strong>
              </div>

              <div>
                <span>Service</span>
                <strong>{confirmed.service}</strong>
              </div>

              <div>
                <span>Vehicle</span>
                <strong>{confirmed.vehicle}</strong>
              </div>

              <div>
                <span>Workshop</span>
                <strong>{confirmed.workshop}</strong>
              </div>

              <div>
                <span>Date & Time</span>
                <strong>
                  {confirmed.date} | {confirmed.time}
                </strong>
              </div>

            </div>

            <button
              className="confirmation-done-btn"
              onClick={() => {
                setConfirmed(null);
                navigate("/appointments");
              }}
            >
              Done
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default Appointments;
