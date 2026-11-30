
import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Wrench,
  X,
  CheckCircle,
  Power,
} from "lucide-react";
import API from "../services/api";
import "./WorkshopServices.css";

const emptyService = {
  name: "",
  category: "Maintenance",
  price: "",
  duration: "",
  description: "",
  available: true,
};

function WorkshopServices({ services: propServices, setServices: propSetServices }) {
  const [services, setServices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyService);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load workshop services from MongoDB
  const loadServices = async () => {
    try {
      setLoading(true);

      const response = await API.get("/services/manage");
      const serviceList = response.data.services || [];

      setServices(serviceList);

      // Keep parent state synchronized if supplied
      if (propSetServices) {
        propSetServices(serviceList);
      }

      setMessage("");
    } catch (error) {
      console.error("Error loading services:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to load services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  // Search services
  const filteredServices = services.filter((service) =>
    `${service.name} ${service.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Update service list
  const updateLocalServices = (updatedServices) => {
    setServices(updatedServices);

    if (propSetServices) {
      propSetServices(updatedServices);
    }
  };

  // Form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open add form
  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyService);
    setShowForm(true);
    setMessage("");
  };

  // Open edit form
  const openEditForm = (service) => {
    setEditingId(service._id);

    setFormData({
      name: service.name || "",
      category: service.category || "Maintenance",
      price: service.price ?? "",
      duration: service.duration || "",
      description: service.description || "",
      available: service.available !== false,
    });

    setShowForm(true);
    setMessage("");
  };

  // Add or update service in MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      formData.price === "" ||
      !formData.duration.trim()
    ) {
      setMessage("Please fill in all required fields.");
      return;
    }

    const price = Number(formData.price);

    if (!Number.isFinite(price) || price < 0) {
      setMessage("Please enter a valid service price.");
      return;
    }

    const serviceData = {
      ...formData,
      name: formData.name.trim(),
      duration: formData.duration.trim(),
      description: formData.description.trim(),
      price,
    };

    try {
      setSaving(true);
      setMessage("");

      if (editingId) {
        await API.put(`/services/${editingId}`, serviceData);
        setMessage("Service updated successfully.");
      } else {
        await API.post("/services", serviceData);
        setMessage("New service added successfully.");
      }

      setShowForm(false);
      setFormData(emptyService);
      setEditingId(null);

      await loadServices();
    } catch (error) {
      console.error("Error saving service:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to save service. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete service
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/services/${id}`);

      setMessage("Service deleted successfully.");
      await loadServices();
    } catch (error) {
      console.error("Error deleting service:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to delete service."
      );
    }
  };

  // Enable or disable service
  const toggleAvailability = async (service) => {
    try {
      await API.put(`/services/${service._id}`, {
        available: service.available === false,
      });

      setMessage(
        service.available === false
          ? "Service enabled successfully."
          : "Service disabled successfully."
      );

      await loadServices();
    } catch (error) {
      console.error("Error changing availability:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to change service availability."
      );
    }
  };

  return (
    <div className="workshop-services-page">
      <div className="ws-header">
        <div>
          <span className="ws-subtitle">WORKSHOP MANAGEMENT</span>
          <h1>Manage Services</h1>
          <p>
            Add, edit and manage the services offered by your workshop.
          </p>
        </div>

        <button className="ws-add-btn" onClick={openAddForm}>
          <Plus size={19} />
          Add New Service
        </button>
      </div>

      {message && (
        <div className="ws-message">
          <CheckCircle size={17} />
          {message}

          <button
            onClick={() => setMessage("")}
            aria-label="Close message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="ws-stats">
        <div className="ws-stat-card">
          <div className="ws-stat-icon">
            <Wrench />
          </div>

          <div>
            <h3>{services.length}</h3>
            <p>Total Services</p>
          </div>
        </div>

        <div className="ws-stat-card">
          <div className="ws-stat-icon">
            <CheckCircle />
          </div>

          <div>
            <h3>
              {
                services.filter(
                  (service) => service.available !== false
                ).length
              }
            </h3>
            <p>Available Services</p>
          </div>
        </div>

        <div className="ws-stat-card">
          <div className="ws-stat-icon">
            <Power />
          </div>

          <div>
            <h3>
              {
                services.filter(
                  (service) => service.available === false
                ).length
              }
            </h3>
            <p>Unavailable Services</p>
          </div>
        </div>
      </div>

      <div className="ws-toolbar">
        <div className="ws-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="ws-services-grid">
        {loading ? (
          <div className="ws-empty">
            <Wrench size={40} />
            <h3>Loading Services...</h3>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="ws-empty">
            <Wrench size={40} />
            <h3>No services found</h3>
            <p>Add a service or try another search.</p>
          </div>
        ) : (
          filteredServices.map((service) => (
            <div className="ws-service-card" key={service._id}>
              <div className="ws-service-top">
                <div className="ws-service-icon">
                  <Wrench size={23} />
                </div>

                <span
                  className={`ws-status ${
                    service.available === false ? "unavailable" : ""
                  }`}
                >
                  {service.available === false
                    ? "Unavailable"
                    : "Available"}
                </span>
              </div>

              <span className="ws-category">
                {service.category}
              </span>

              <h3>{service.name}</h3>

              <p className="ws-description">
                {service.description ||
                  "Vehicle maintenance and service."}
              </p>

              <div className="ws-service-details">
                <div>
                  <span>Listed price</span>
                  <strong>
                    ₹{Number(service.price).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Duration</span>
                  <strong>
                    {service.duration || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="ws-service-actions">
                <button
                  className="ws-edit-btn"
                  onClick={() => openEditForm(service)}
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  className="ws-toggle-btn"
                  onClick={() => toggleAvailability(service)}
                  title="Toggle availability"
                >
                  <Power size={16} />
                  {service.available === false
                    ? "Enable"
                    : "Disable"}
                </button>

                <button
                  className="ws-delete-btn"
                  onClick={() => handleDelete(service._id)}
                  title="Delete service"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showForm && (
        <div className="ws-modal-overlay">
          <div className="ws-modal">
            <div className="ws-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Service" : "Add New Service"}
                </h2>
                <p>Enter the service details below.</p>
              </div>

              <button
                className="ws-close-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="ws-form-group">
                <label>Service Name *</label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Example: Engine Oil Change"
                  required
                />
              </div>

              <div className="ws-form-row">
                <div className="ws-form-group">
                  <label>Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option>Maintenance</option>
                    <option>Repair</option>
                    <option>Cleaning</option>
                    <option>Inspection</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="ws-form-group">
                  <label>Listed Price (₹) *</label>

                  <input
                    type="number"
                    name="price"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    required
                  />
                </div>
              </div>

              <div className="ws-form-group">
                <label>Estimated Duration *</label>

                <input
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="Example: 1-2 Hours"
                  required
                />
              </div>

              <div className="ws-form-group">
                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the service..."
                  rows="3"
                />
              </div>

              <label className="ws-availability-check">
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={(e) =>
                    setFormData((previous) => ({
                      ...previous,
                      available: e.target.checked,
                    }))
                  }
                />

                Make this service available to customers
              </label>

              <div className="ws-modal-actions">
                <button
                  type="button"
                  className="ws-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="ws-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkshopServices;
