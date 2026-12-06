
import axios from "axios";

const API = axios.create({
  baseURL: "https://auto-hub-1-qqch.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the login token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("autoHubToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle API response errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        "API Error:",
        error.response.status,
        error.response.data?.message || error.message
      );
    } else {
      console.error("Server connection failed:", error.message);
    }

    return Promise.reject(error);
  }
);

export default API;
