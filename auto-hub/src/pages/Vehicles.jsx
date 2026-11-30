
import React, { useEffect, useState } from "react";
import {
  CarFront,
  Plus,
  Pencil,
  Trash2,
  X,
  Search
} from "lucide-react";

import API from "../services/api";
import "./Vehicles.css";

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    brand: "",
    model: "",
    registration: "",
    year: "",
    fuel: "",
    color: ""
  };

  const [form, setForm] = useState(emptyForm);

  // Fetch vehicles from MongoDB
  const fetchVehicles = async () => {
    try {
      setLoading(true);

      const response = await API.get("/vehicles");

      setVehicles(response.data.vehicles || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load vehicles. Please login again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update vehicle in MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !form.brand.trim() ||
      !form.model.trim() ||
      !form.registration.trim() ||
      !form.year ||
      !form.fuel ||
      !form.color.trim()
    ) {
      setError("Please fill in all vehicle details.");
      return;
    }

    const registration = form.registration.trim().toUpperCase();

    if (!/^[A-Z0-9 -]{4,20}$/.test(registration)) {
      setError("Please enter a valid registration number.");
      return;
    }

    const duplicate = vehicles.some(
      (vehicle) =>
        vehicle.registration.toUpperCase() === registration &&
        vehicle._id !== editingId
    );

    if (duplicate) {
      setError("This vehicle is already registered.");
      return;
    }

    const vehicleData = {
      brand: form.brand.trim(),
      model: form.model.trim(),
      registration,
      year: Number(form.year),
      fuel: form.fuel,
      color: form.color.trim()
    };

    try {
      setSaving(true);

      if (editingId) {
        await API.put(`/vehicles/${editingId}`, vehicleData);
      } else {
        await API.post("/vehicles", vehicleData);
      }

      await fetchVehicles();
      closeForm();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save vehicle. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open edit form
  const editVehicle = (vehicle) => {
    setForm({
      brand: vehicle.brand,
      model: vehicle.model,
      registration: vehicle.registration,
      year: vehicle.year,
      fuel: vehicle.fuel,
      color: vehicle.color
    });

    setEditingId(vehicle._id);
    setShowForm(true);
    setError("");
  };

  // Delete vehicle from MongoDB
  const deleteVehicle = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this vehicle?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await API.delete(`/vehicles/${id}`);

      setVehicles((previousVehicles) =>
        previousVehicles.filter((vehicle) => vehicle._id !== id)
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete vehicle."
      );
    }
  };

  // Close modal and reset form
  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  // Search vehicles
  const filteredVehicles = vehicles.filter((vehicle) =>
    `${vehicle.brand} ${vehicle.model} ${vehicle.registration}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="vehicles-page">

      {/* Page Heading */}
      <div className="vehicles-heading">
        <div>
          <span className="vehicles-label">
            AUTO HUB / VEHICLE MANAGEMENT
          </span>

          <h1>My Vehicles</h1>

          <p>Manage all your registered vehicles in one place.</p>
        </div>

        <button
          className="add-vehicle-btn"
          onClick={() => {
            setEditingId(null);
            setForm(emptyForm);
            setError("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Vehicle
        </button>
      </div>

      {/* Vehicle Summary */}
      <div className="vehicle-summary">
        <div className="summary-icon">
          <CarFront size={25} />
        </div>

        <div>
          <p>Total Registered Vehicles</p>
          <h2>{vehicles.length.toString().padStart(2, "0")}</h2>
        </div>
      </div>

      {/* Search */}
      <div className="vehicle-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search by brand, model or registration..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Loading */}
      {loading ? (
        <div className="empty-vehicles">
          <p>Loading your vehicles...</p>
        </div>
      ) : error && vehicles.length === 0 ? (
        <div className="empty-vehicles">
          <h2>Unable to Load Vehicles</h2>
          <p>{error}</p>

          <button
            className="add-vehicle-btn"
            onClick={fetchVehicles}
          >
            Retry
          </button>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="empty-vehicles">
          <CarFront size={55} />

          <h2>No Vehicles Found</h2>

          <p>
            {vehicles.length === 0
              ? "Add your first vehicle to get started."
              : "Try searching with a different keyword."}
          </p>

          {vehicles.length === 0 && (
            <button
              className="add-vehicle-btn"
              onClick={() => setShowForm(true)}
            >
              <Plus size={17} />
              Add Your First Vehicle
            </button>
          )}
        </div>
      ) : (
        <div className="vehicles-grid">

          {filteredVehicles.map((vehicle) => (
            <div className="vehicle-item" key={vehicle._id}>

              <div className="vehicle-item-top">
                <div className="vehicle-item-icon">
                  <CarFront size={42} />
                </div>

                <span className="vehicle-tag">
                  {vehicle.fuel}
                </span>
              </div>

              <h2>
                {vehicle.brand} {vehicle.model}
              </h2>

              <p className="vehicle-registration">
                {vehicle.registration}
              </p>

              <div className="vehicle-specs">
                <div>
                  <span>YEAR</span>
                  <strong>{vehicle.year}</strong>
                </div>

                <div>
                  <span>FUEL TYPE</span>
                  <strong>{vehicle.fuel}</strong>
                </div>

                <div>
                  <span>COLOR</span>
                  <strong>{vehicle.color}</strong>
                </div>
              </div>

              <div className="vehicle-actions">
                <button onClick={() => editVehicle(vehicle)}>
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  className="delete-vehicle"
                  onClick={() => deleteVehicle(vehicle._id)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>

            </div>
          ))}

        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      {showForm && (
        <div className="vehicle-modal-overlay">
          <div className="vehicle-modal">

            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Vehicle" : "Add New Vehicle"}
                </h2>

                <p>Enter your vehicle information below.</p>
              </div>

              <button
                className="close-modal"
                onClick={closeForm}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="vehicle-form-grid">

                <div>
                  <label>Vehicle Brand</label>

                  <input
                    name="brand"
                    placeholder="e.g. Maruti Suzuki"
                    value={form.brand}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Vehicle Model</label>

                  <input
                    name="model"
                    placeholder="e.g. Brezza"
                    value={form.model}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Registration Number</label>

                  <input
                    name="registration"
                    placeholder="e.g. AP02AB1234"
                    value={form.registration}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Manufacturing Year</label>

                  <input
                    name="year"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    placeholder="e.g. 2026"
                    value={form.year}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>Fuel Type</label>

                  <select
                    name="fuel"
                    value={form.fuel}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select fuel type</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label>Vehicle Color</label>

                  <input
                    name="color"
                    placeholder="e.g. White"
                    value={form.color}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              {error && (
                <p className="vehicle-form-error">
                  {error}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-modal-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-vehicle-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Vehicle"
                    : "Save Vehicle"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Vehicles;
