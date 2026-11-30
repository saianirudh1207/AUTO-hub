
import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import "./App.css";

// Components
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

// Customer Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Vehicles from "./pages/Vehicles";
import Services from "./pages/Services";
import Appointments from "./pages/Appointments";
import ServiceHistory from "./pages/ServiceHistory";
import Billing from "./pages/Billing";
import Payment from "./pages/Payment";
import ManageAppointments from "./pages/ManageAppointments";
import Feedback from "./pages/Feedback";

// Workshop Pages
import WorkshopDashboard from "./pages/WorkshopDashboard";
import WorkshopBookings from "./pages/WorkshopBookings";
import WorkshopServices from "./pages/WorkshopServices";

// Get logged-in user
const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem("autoHubSession") || "null");
  } catch {
    return null;
  }
};

// Protected Route
function ProtectedRoute({ children, role }) {
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (role && session.role !== role) {
    return (
      <Navigate
        to={
          session.role === "workshop"
            ? "/workshop-dashboard"
            : "/dashboard"
        }
        replace
      />
    );
  }

  return children;
}

// Customer Layout
function CustomerLayout({ children }) {
  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <Header />
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

// Read all customer appointments for workshop pages
function getAllWorkshopAppointments() {
  const allAppointments = [];

  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("autoHubAppointments_")) {
      try {
        const records = JSON.parse(localStorage.getItem(key) || "[]");

        records.forEach((appointment) => {
          allAppointments.push({
            ...appointment,
            storageKey: key,
          });
        });
      } catch (error) {
        console.error("Could not read appointments:", error);
      }
    }
  });

  return allAppointments;
}

// Main App
function App() {
  const [workshopAppointments, setWorkshopAppointments] = useState(
    getAllWorkshopAppointments
  );

  // Update workshop appointments and save them
  const updateWorkshopAppointments = (updater) => {
    setWorkshopAppointments((previousAppointments) => {
      const updatedAppointments =
        typeof updater === "function"
          ? updater(previousAppointments)
          : updater;

      const groupedAppointments = {};

      updatedAppointments.forEach((appointment) => {
        const key = appointment.storageKey;

        if (!key) return;

        if (!groupedAppointments[key]) {
          groupedAppointments[key] = [];
        }

        const { storageKey, ...appointmentData } = appointment;

        groupedAppointments[key].push(appointmentData);
      });

      Object.keys(groupedAppointments).forEach((key) => {
        localStorage.setItem(
          key,
          JSON.stringify(groupedAppointments[key])
        );
      });

      return updatedAppointments;
    });
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Customer Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Dashboard />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Vehicles */}
        <Route
          path="/vehicles"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Vehicles />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Services */}
        <Route
          path="/services"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Services />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Book Appointment */}
        <Route
          path="/appointments"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Appointments />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Manage Appointments */}
        <Route
          path="/manage-appointments"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <ManageAppointments />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Service History */}
        <Route
          path="/service-history"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <ServiceHistory />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Billing */}
        <Route
          path="/billing"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Billing />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Payment */}
        <Route
          path="/payment"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Payment />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Feedback */}
        <Route
          path="/feedback"
          element={
            <ProtectedRoute role="customer">
              <CustomerLayout>
                <Feedback />
              </CustomerLayout>
            </ProtectedRoute>
          }
        />

        {/* Workshop Dashboard */}
        <Route
          path="/workshop-dashboard"
          element={
            <ProtectedRoute role="workshop">
              <WorkshopDashboard />
            </ProtectedRoute>
          }
        />

        {/* Workshop Bookings */}
        <Route
          path="/workshop-bookings"
          element={
            <ProtectedRoute role="workshop">
              <WorkshopBookings
                appointments={workshopAppointments}
                setAppointments={updateWorkshopAppointments}
              />
            </ProtectedRoute>
          }
        />

        {/* Workshop Services */}
        <Route
          path="/workshop-services"
          element={
            <ProtectedRoute role="workshop">
              <WorkshopServices />
            </ProtectedRoute>
          }
        />

        {/* Invalid Route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
