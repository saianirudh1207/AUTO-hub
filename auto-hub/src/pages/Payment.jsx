
import React, { useEffect, useState } from "react";
import {
  CreditCard,
  Wallet,
  Banknote,
  CheckCircle,
  ShieldCheck,
  Receipt,
} from "lucide-react";
import "./Payment.css";

function Payment() {
  const session = JSON.parse(
    localStorage.getItem("autoHubSession") || "null"
  );

  const email = session?.email || "guest";
  const storageKey = `autoHubAppointments_${email}`;

  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [successPayment, setSuccessPayment] = useState(null);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    setAppointments(saved);
  }, [storageKey]);

  const getAmounts = (price) => {
    const subtotal = Number(price) || 0;
    const tax = subtotal * 0.18;

    return {
      subtotal,
      tax,
      total: subtotal + tax,
    };
  };

  const completedAppointments = appointments.filter(
    (item) => item.status === "Completed"
  );

  const pendingPayments = completedAppointments.filter(
    (item) => item.paymentStatus !== "Paid"
  );

  const paidPayments = completedAppointments.filter(
    (item) => item.paymentStatus === "Paid"
  );

  const handlePayment = () => {
    if (!selectedAppointment) {
      alert("Please select an appointment.");
      return;
    }

    const amount = getAmounts(
      selectedAppointment.servicePrice
    ).total;

    const paymentId = "PAY" + Date.now();

    const updatedAppointments = appointments.map((item) =>
      item.id === selectedAppointment.id
        ? {
            ...item,
            paymentStatus: "Paid",
            paymentMethod,
            paymentId,
            paidAt: new Date().toISOString(),
          }
        : item
    );

    localStorage.setItem(
      storageKey,
      JSON.stringify(updatedAppointments)
    );

    setAppointments(updatedAppointments);

    setSuccessPayment({
      id: selectedAppointment.id,
      paymentId,
      service: selectedAppointment.service,
      amount,
      method: paymentMethod,
    });

    setSelectedAppointment(null);
  };

  return (
    <div className="payment-page">
      <div className="payment-heading">
        <div>
          <h1>Payments</h1>
          <p>Manage your vehicle service payments securely.</p>
        </div>

        <div className="payment-security">
          <ShieldCheck size={23} />
          <span>Demo Payment System</span>
        </div>
      </div>

      <div className="payment-stats">
        <div className="payment-stat-card">
          <Receipt size={23} />
          <div>
            <span>Completed Services</span>
            <h2>{completedAppointments.length}</h2>
          </div>
        </div>

        <div className="payment-stat-card">
          <Wallet size={23} />
          <div>
            <span>Pending Payments</span>
            <h2>{pendingPayments.length}</h2>
          </div>
        </div>

        <div className="payment-stat-card">
          <CheckCircle size={23} />
          <div>
            <span>Paid Payments</span>
            <h2>{paidPayments.length}</h2>
          </div>
        </div>
      </div>

      {successPayment && (
        <div className="payment-success">
          <CheckCircle size={25} />
          <div>
            <h3>Payment Successful!</h3>
            <p>Payment ID: {successPayment.paymentId}</p>
            <p>
              Amount Paid: ₹{successPayment.amount.toFixed(2)}
            </p>
            <p>Method: {successPayment.method}</p>
          </div>

          <button onClick={() => setSuccessPayment(null)}>
            Close
          </button>
        </div>
      )}

      <div className="payment-section">
        <h2>Completed Service Payments</h2>
        <p className="payment-section-description">
          Select a completed service to make its payment.
        </p>

        {completedAppointments.length === 0 ? (
          <div className="payment-empty">
            <CreditCard size={45} />
            <h3>No Payments Available</h3>
            <p>
              Your completed services will appear here when the
              workshop marks them as Completed.
            </p>
          </div>
        ) : (
          <div className="payment-list">
            {completedAppointments.map((appointment) => {
              const amounts = getAmounts(
                appointment.servicePrice
              );

              const isPaid = appointment.paymentStatus === "Paid";

              return (
                <div className="payment-card" key={appointment.id}>
                  <div className="payment-card-icon">
                    <Receipt size={24} />
                  </div>

                  <div className="payment-card-info">
                    <h3>{appointment.service}</h3>
                    <p>Booking ID: {appointment.id}</p>
                    <span>{appointment.vehicle}</span>
                    <span>{appointment.workshop}</span>
                  </div>

                  <div className="payment-card-right">
                    <strong>
                      ₹{amounts.total.toFixed(2)}
                    </strong>

                    <span
                      className={
                        isPaid
                          ? "payment-paid"
                          : "payment-pending"
                      }
                    >
                      {isPaid ? "Paid" : "Pending"}
                    </span>

                    {isPaid ? (
                      <small>{appointment.paymentId}</small>
                    ) : (
                      <button
                        onClick={() =>
                          setSelectedAppointment(appointment)
                        }
                      >
                        Pay Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedAppointment && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">
            <button
              className="payment-modal-close"
              onClick={() => setSelectedAppointment(null)}
            >
              ×
            </button>

            <h2>Complete Payment</h2>
            <p className="payment-modal-subtitle">
              Review your bill and select a payment method.
            </p>

            <div className="payment-order">
              <span>Service</span>
              <strong>{selectedAppointment.service}</strong>

              <span>Booking ID</span>
              <strong>{selectedAppointment.id}</strong>

              <span>Vehicle</span>
              <strong>{selectedAppointment.vehicle}</strong>
            </div>

            <div className="payment-method-title">
              Select Payment Method
            </div>

            <div className="payment-methods">
              <button
                className={
                  paymentMethod === "UPI"
                    ? "payment-method selected"
                    : "payment-method"
                }
                onClick={() => setPaymentMethod("UPI")}
              >
                <Wallet size={21} />
                <span>UPI</span>
              </button>

              <button
                className={
                  paymentMethod === "Card"
                    ? "payment-method selected"
                    : "payment-method"
                }
                onClick={() => setPaymentMethod("Card")}
              >
                <CreditCard size={21} />
                <span>Card</span>
              </button>

              <button
                className={
                  paymentMethod === "Cash"
                    ? "payment-method selected"
                    : "payment-method"
                }
                onClick={() => setPaymentMethod("Cash")}
              >
                <Banknote size={21} />
                <span>Cash</span>
              </button>
            </div>

            <div className="payment-total">
              <span>Total Amount</span>
              <strong>
                ₹
                {getAmounts(
                  selectedAppointment.servicePrice
                ).total.toFixed(2)}
              </strong>
            </div>

            <button
              className="confirm-payment-button"
              onClick={handlePayment}
            >
              <ShieldCheck size={19} />
              Confirm Demo Payment
            </button>

            <p className="payment-demo-note">
              This is a simulated payment. No money will be
              transferred.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payment;
