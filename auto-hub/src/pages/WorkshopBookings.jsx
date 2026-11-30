
import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Banknote,
  ClipboardList,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./WorkshopBookings.css";

function WorkshopBookings() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // Load workshop bookings from MongoDB
  const loadBookings = async () => {
    try {
      setLoading(true);

      const response = await API.get("/appointments/workshop");

      setAppointments(response.data.appointments || []);
      setMessage("");
    } catch (error) {
      console.error("Error loading bookings:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to load bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  // Refresh bookings
  const refreshBookings = () => {
    loadBookings();
  };

  // Accept booking and approve final bill
  const approveBill = async (item) => {
    const enteredAmount = Number(
      amounts[item._id] ?? item.service?.price ?? ""
    );

    if (!Number.isFinite(enteredAmount) || enteredAmount <= 0) {
      setMessage("Please enter a valid final bill amount.");
      return;
    }

    try {
      setProcessingId(item._id);

      // First accept the appointment
      await API.put(`/appointments/${item._id}/status`, {
        status: "Accepted",
      });

      // Then approve the bill
      await API.put(`/appointments/${item._id}/approve-bill`, {
        approvedAmount: enteredAmount,
      });

      setMessage("Booking accepted and final bill approved.");

      await loadBookings();
    } catch (error) {
      console.error("Error approving booking:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to approve booking."
      );

      await loadBookings();
    } finally {
      setProcessingId(null);
    }
  };

  // Reject booking
  const rejectBooking = async (item) => {
    if (!window.confirm("Are you sure you want to reject this booking?")) {
      return;
    }

    try {
      setProcessingId(item._id);

      await API.put(`/appointments/${item._id}/status`, {
        status: "Rejected",
      });

      setMessage("Booking rejected successfully.");

      await loadBookings();
    } catch (error) {
      console.error("Error rejecting booking:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to reject booking."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Record cash payment
  const recordCashPayment = async (item) => {
    if (
      !window.confirm(
        "Confirm that you have physically received the cash payment?"
      )
    ) {
      return;
    }

    try {
      setProcessingId(item._id);

      await API.post("/payments/cash", {
        appointmentId: item._id,
      });

      setMessage("Cash payment recorded successfully.");

      await loadBookings();
    } catch (error) {
      console.error("Error recording cash payment:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to record cash payment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Complete service
  const completeService = async (item) => {
    if (!item.paid) {
      setMessage("Record the payment before completing the service.");
      return;
    }

    try {
      setProcessingId(item._id);

      await API.put(`/appointments/${item._id}/status`, {
        status: "Completed",
      });

      setMessage("Service marked as completed.");

      await loadBookings();
    } catch (error) {
      console.error("Error completing service:", error);

      setMessage(
        error.response?.data?.message ||
        "Unable to complete service."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("autoHubSession");
    localStorage.removeItem("autoHubToken");
    navigate("/login");
  };

  // Format appointment date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Display payment information
  const getPaymentMethod = (item) => {
    return item.payment?.paymentMethod || "N/A";
  };

  const getPaymentId = (item) => {
    return (
      item.payment?.transactionId ||
      item.payment?._id ||
      "N/A"
    );
  };

  return (
    <div className="workshop-bookings-page">
      <div className="workshop-bookings-header">
        <div>
          <p className="booking-eyebrow">WORKSHOP MANAGEMENT</p>
          <h1>Manage Bookings & Payments</h1>
          <p>Approve customer bookings and finalise service bills.</p>
        </div>

        <div className="booking-header-actions">
          <button onClick={() => navigate("/workshop-dashboard")}>
            <ArrowLeft size={17} /> Dashboard
          </button>

          <button onClick={refreshBookings}>
            <RefreshCw size={17} /> Refresh
          </button>

          <button onClick={logout} className="booking-logout-btn">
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

      <div className="booking-count">
        <ClipboardList size={20} />
        Total Customer Bookings: {appointments.length}
      </div>

      {loading ? (
        <div className="booking-empty">
          <RefreshCw size={35} />
          <h2>Loading Bookings...</h2>
        </div>
      ) : appointments.length === 0 ? (
        <div className="booking-empty">
          <ClipboardList size={45} />
          <h2>No Customer Bookings Found</h2>
          <p>Customer appointments will appear here after booking.</p>
        </div>
      ) : (
        <div className="workshop-booking-list">
          {appointments.map((item, index) => {
            const status = item.status || "Confirmed";

            const finalAmount =
              item.approvedAmount ?? item.service?.price ?? 0;

            const customerName =
              item.customer?.name || "Customer";

            const customerEmail =
              item.customer?.email || "N/A";

            const vehicleName = item.vehicle
              ? `${item.vehicle.brand || ""} ${item.vehicle.model || ""}`.trim()
              : "N/A";

            const registration =
              item.vehicle?.registration || "N/A";

            const serviceName =
              item.service?.name || "Service Booking";

            const workshopName =
              item.workshop?.name || "Auto Hub";

            const cataloguePrice =
              item.service?.price ?? 0;

            return (
              <div className="workshop-booking-card" key={item._id}>
                <div className="booking-card-header">
                  <div>
                    <span className="booking-id">
                      Booking ID: {item._id || "N/A"}
                    </span>

                    <h2>{serviceName}</h2>
                  </div>

                  <span
                    className={`booking-status ${status
                      .toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="booking-details-grid">
                  <div>
                    <span>Customer</span>
                    <strong>{customerName}</strong>
                  </div>

                  <div>
                    <span>Email</span>
                    <strong>{customerEmail}</strong>
                  </div>

                  <div>
                    <span>Vehicle</span>
                    <strong>{vehicleName || "N/A"}</strong>
                  </div>

                  <div>
                    <span>Registration</span>
                    <strong>{registration}</strong>
                  </div>

                  <div>
                    <span>Appointment Date</span>
                    <strong>{formatDate(item.appointmentDate)}</strong>
                  </div>

                  <div>
                    <span>Appointment Time</span>
                    <strong>{item.appointmentTime || "N/A"}</strong>
                  </div>

                  <div>
                    <span>Workshop</span>
                    <strong>{workshopName}</strong>
                  </div>

                  <div>
                    <span>Catalogue Price</span>
                    <strong>₹{cataloguePrice}</strong>
                  </div>
                </div>

                {status === "Confirmed" && (
                  <div className="booking-approval-area">
                    <h3>Approve Booking & Finalise Bill</h3>

                    <label htmlFor={`amount-${index}`}>
                      Enter Final Service Amount (₹)
                    </label>

                    <input
                      id={`amount-${index}`}
                      type="number"
                      min="1"
                      value={
                        amounts[item._id] ??
                        cataloguePrice ??
                        ""
                      }
                      onChange={(event) =>
                        setAmounts((previous) => ({
                          ...previous,
                          [item._id]: event.target.value,
                        }))
                      }
                      placeholder="Enter final amount"
                    />

                    <div className="booking-actions">
                      <button
                        className="booking-accept-btn"
                        disabled={processingId === item._id}
                        onClick={() => approveBill(item)}
                      >
                        <CheckCircle size={17} />
                        {processingId === item._id
                          ? "Processing..."
                          : "Accept & Approve Bill"}
                      </button>

                      <button
                        className="booking-reject-btn"
                        disabled={processingId === item._id}
                        onClick={() => rejectBooking(item)}
                      >
                        <XCircle size={17} />
                        Reject Booking
                      </button>
                    </div>
                  </div>
                )}

                {item.billApproved && (
                  <div className="booking-approved-area">
                    <h3>Final Bill Details</h3>

                    <div className="final-bill-amount">
                      Final Approved Amount: ₹{finalAmount}
                    </div>

                    <p className="bill-approved-note">
                      The approved bill is available to the customer in the
                      Billing page.
                    </p>

                    {item.paid ? (
                      <div className="booking-payment-success">
                        <CheckCircle size={19} />

                        <div>
                          <strong>Payment Received</strong>
                          <p>Method: {getPaymentMethod(item)}</p>
                          <p>Payment ID: {getPaymentId(item)}</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="cash-collection-area">
                          <Banknote size={20} />

                          <div>
                            <strong>Cash Payment</strong>
                            <p>
                              Use this only after physically receiving cash
                              from the customer.
                            </p>
                          </div>

                          <button
                            className="cash-received-btn"
                            disabled={processingId === item._id}
                            onClick={() => recordCashPayment(item)}
                          >
                            Confirm Cash Received
                          </button>
                        </div>

                        <p className="online-payment-note">
                          Customer can pay online using UPI or Card from the
                          customer Billing page. Refresh this page to see the
                          updated payment status.
                        </p>
                      </>
                    )}

                    {status !== "Completed" && (
                      <button
                        className="complete-service-btn"
                        disabled={!item.paid || processingId === item._id}
                        onClick={() => completeService(item)}
                      >
                        <Wrench size={17} />
                        Mark Service Completed
                      </button>
                    )}
                  </div>
                )}

                {status === "Completed" && (
                  <div className="booking-completed-note">
                    <CheckCircle size={18} />
                    Service completed. Final bill: ₹{finalAmount}
                  </div>
                )}

                {status === "Rejected" && (
                  <div className="booking-rejected-note">
                    This booking has been rejected.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default WorkshopBookings;
