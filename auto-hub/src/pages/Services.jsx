
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Wrench,
  Settings,
  Disc,
  Battery,
  Wind,
  Droplets,
  CarFront,
  ArrowRight
} from "lucide-react";

import API from "../services/api";
import "./Services.css";

function Services() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "All",
    "Maintenance",
    "Repair",
    "Cleaning"
  ];

  // Select an icon based on service name/category
  const getServiceIcon = (service) => {
    const name = service.name.toLowerCase();

    if (name.includes("oil")) return Droplets;
    if (name.includes("brake") || name.includes("wheel")) return Disc;
    if (name.includes("battery")) return Battery;
    if (name.includes("ac")) return Wind;
    if (name.includes("wash") || name.includes("clean")) return CarFront;
    if (name.includes("diagnostic")) return Settings;

    return Wrench;
  };

  // Fetch services from MongoDB
  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/services");

      setServices(response.data.services || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load services. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Search and category filtering
  const filteredServices = services.filter((service) => {
    const matchesSearch =
      `${service.name} ${service.description || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || service.category === category;

    return matchesSearch && matchesCategory;
  });

  // Select a service and continue to appointments
  const selectService = (service) => {
    const selectedService = {
      ...service,
      id: service._id,
      price: service.price
    };

    localStorage.setItem(
      "autoHubSelectedService",
      JSON.stringify(selectedService)
    );

    navigate("/appointments");
  };

  return (
    <div className="services-page">

      {/* Heading */}
      <div className="services-heading">
        <div>
          <span className="services-label">
            AUTO HUB / SERVICE MANAGEMENT
          </span>

          <h1>Our Services</h1>

          <p>
            Find the right service to keep your vehicle running smoothly.
          </p>
        </div>
      </div>

      {/* Banner */}
      <div className="services-banner">
        <div>
          <span>PREMIUM VEHICLE CARE</span>

          <h2>Expert Care for Every Journey</h2>

          <p>
            Professional maintenance and repair services for your vehicle.
          </p>
        </div>

        <Wrench size={85} strokeWidth={1.2} />
      </div>

      {/* Search */}
      <div className="services-toolbar">
        <div className="service-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search vehicle services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="service-categories">
        {categories.map((item) => (
          <button
            key={item}
            className={
              category === item
                ? "category-btn active"
                : "category-btn"
            }
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Services Heading */}
      <div className="services-count">
        <h2>Available Services</h2>
        <span>{filteredServices.length} Services</span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="no-services">
          <p>Loading services...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="no-services">
          <h3>Unable to Load Services</h3>
          <p>{error}</p>

          <button
            className="select-service-btn"
            onClick={fetchServices}
          >
            Retry
          </button>
        </div>
      )}

      {/* Service Cards */}
      {!loading && !error && (
        <>
          <div className="services-grid">
            {filteredServices.map((service) => {
              const Icon = getServiceIcon(service);

              return (
                <div
                  className="service-card"
                  key={service._id}
                >

                  <div className="service-card-top">
                    <div className="service-icon">
                      <Icon size={27} />
                    </div>

                    <span className="service-category">
                      {service.category}
                    </span>
                  </div>

                  <h3>{service.name}</h3>

                  <p className="service-description">
                    {service.description}
                  </p>

                  <div className="service-duration">
                    <span>Estimated Duration</span>
                    <strong>{service.duration}</strong>
                  </div>

                  <div className="service-card-bottom">
                    <div>
                      <span>Starting from</span>

                      <h2>
                        ₹{Number(service.price).toLocaleString("en-IN")}
                      </h2>
                    </div>

                    <button
                      onClick={() => selectService(service)}
                      className="select-service-btn"
                    >
                      Select <ArrowRight size={15} />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>

          {filteredServices.length === 0 && (
            <div className="no-services">
              <Search size={35} />
              <h3>No services found</h3>
              <p>
                {services.length === 0
                  ? "No services have been added yet."
                  : "Try another search or category."}
              </p>
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default Services;
