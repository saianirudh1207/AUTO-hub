
import React, { useEffect, useState } from "react";
import {
  CreditCard,
  Smartphone,
  CheckCircle,
  Receipt,
} from "lucide-react";
import API from "../services/api";
import "./Billing.css";

function Billing() {
  const [session, setSession] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedMethods, setSelectedMethods] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  // Read logged-in session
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

  // Load appointments and payment records from MongoDB
  const loadAppointments = async () => {
    try {
      setLoading(true);

      const [appointmentResponse, paymentResponse] = await Promise.all([
        API.get("/appointments/my"),
        API.get("/payments/my"),
      ]);

      setAppointments(appointmentResponse.data.appointments || []);
      setPayments(paymentResponse.data.payments || []);
      setMessage("");
    } catch (error) {
      console.error("Error loading bills:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to load bills. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.role === "customer") {
      loadAppointments();
    } else if (session) {
      setLoading(false);
    }
  }, [session]);

  // Find payment belonging to an appointment
  const getPayment = (appointment) => {
    return payments.find((payment) => {
      const paymentAppointment =
        payment.appointment?._id || payment.appointment;

      return (
        String(paymentAppointment) === String(appointment._id)
      );
    });
  };

  // Pay an approved bill
  const payBill = async (appointment) => {
    const method = selectedMethods[appointment._id];

    if (!method) {
      setMessage("Please select UPI or Card.");
      return;
    }

    if (appointment.paid) {
      setMessage("This bill has already been paid.");
      return;
    }

    try {
      setProcessingId(appointment._id);
      setMessage("");

      await API.post("/payments", {
        appointmentId: appointment._id,
        paymentMethod: method,
      });

      setMessage("Payment recorded successfully!");

      await loadAppointments();
    } catch (error) {
      console.error("Payment error:", error);

      setMessage(
        error.response?.data?.message ||
          "Payment failed. Please try again."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN");
  };

  // Login validation
  if (!session) {
    return (
      <div className="billing-page">
        Please log in to view your bills.
      </div>
    );
  }

  if (session.role !== "customer") {
    return (
      <div className="billing-page">
        This page is available only for customer accounts.
      </div>
    );
  }

  // Show only workshop-approved bills
  const approvedBills = appointments.filter(
    (item) => item.billApproved === true
  );

  return (
    <div className="billing-page">
      <div className="billing-header">
        <div>
          <p className="billing-eyebrow">PAYMENT MANAGEMENT</p>
          <h1>My Bills & Payments</h1>
          <p>
            View workshop-approved bills and complete your payment.
          </p>
        </div>

        <button
          className="billing-refresh"
          onClick={loadAppointments}
          disabled={loading}
        >
          {loading ? "Loading..." : "Refresh Bills"}
        </button>
      </div>

      {message && (
        <div className="billing-message">
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {loading ? (
        <div className="billing-empty">
          <Receipt size={45} />
          <h2>Loading Your Bills...</h2>
        </div>
      ) : approvedBills.length === 0 ? (
        <div className="billing-empty">
          <Receipt size={45} />
          <h2>No Approved Bills Yet</h2>
          <p>
            Your workshop will display the final bill here after approving
            your appointment.
          </p>
        </div>
      ) : (
        <div className="billing-list">
          {approvedBills.map((item, index) => {
            const payment = getPayment(item);

            const amount = item.approvedAmount ?? 0;
            const isPaid =
              item.paid === true ||
              payment?.paymentStatus === "Success";

            const serviceName =
              item.service?.name || "Vehicle Service";

            const vehicleName = item.vehicle
              ? `${item.vehicle.brand || ""} ${item.vehicle.model || ""}`.trim()
              : "N/A";

            const registration =
              item.vehicle?.registration || "N/A";

            const workshopName =
              item.workshop?.name || "N/A";

            return (
              <div
                className="customer-bill-card"
                key={item._id || index}
              >
                <div className="customer-bill-heading">
                  <div>
                    <span>Booking ID: {item._id}</span>
                    <h2>{serviceName}</h2>
                  </div>

                  <span className={isPaid ? "bill-paid" : "bill-unpaid"}>
                    {isPaid ? "Paid" : "Payment Pending"}
                  </span>
                </div>

                <div className="customer-bill-details">
                  <p>
                    <span>Vehicle</span>
                    <strong>{vehicleName || "N/A"}</strong>
                  </p>

                  <p>
                    <span>Registration</span>
                    <strong>{registration}</strong>
                  </p>

                  <p>
                    <span>Workshop</span>
                    <strong>{workshopName}</strong>
                  </p>

                  <p>
                    <span>Appointment Date</span>
                    <strong>{formatDate(item.appointmentDate)}</strong>
                  </p>
                </div>

                <div className="customer-final-amount">
                  <span>Final Approved Bill</span>
                  <strong>₹{amount}</strong>
                </div>

                {isPaid ? (
                  <div className="customer-payment-success">
                    <CheckCircle size={22} />

                    <div>
                      <strong>Payment Successful</strong>

                      <p>
                        Payment Method:{" "}
                        {payment?.paymentMethod || "N/A"}
                      </p>

                      <p>
                        Payment ID:{" "}
                        {payment?.transactionId ||
                          payment?._id ||
                          "N/A"}
                      </p>

                      <p>
                        Payment Date:{" "}
                        {payment?.paidAt
                          ? new Date(payment.paidAt).toLocaleString("en-IN")
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="customer-payment-area">
                    <h3>Select Payment Method</h3>

                    <div className="payment-method-options">
                      <button
                        type="button"
                        className={
                          selectedMethods[item._id] === "UPI"
                            ? "payment-option selected"
                            : "payment-option"
                        }
                        onClick={() =>
                          setSelectedMethods((previous) => ({
                            ...previous,
                            [item._id]: "UPI",
                          }))
                        }
                      >
                        <Smartphone size={21} />
                        UPI
                      </button>

                      <button
                        type="button"
                        className={
                          selectedMethods[item._id] === "Card"
                            ? "payment-option selected"
                            : "payment-option"
                        }
                        onClick={() =>
                          setSelectedMethods((previous) => ({
                            ...previous,
                            [item._id]: "Card",
                          }))
                        }
                      >
                        <CreditCard size={21} />
                        Card
                      </button>
                    </div>

                    <button
                      className="pay-bill-btn"
                      disabled={processingId === item._id}
                      onClick={() => payBill(item)}
                    >
                      {processingId === item._id
                        ? "Processing..."
                        : `Pay ₹${amount}`}
                    </button>

                    <p className="billing-demo-note">
                      Demo payment only. No actual money is transferred.
                    </p>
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

export default Billing;
