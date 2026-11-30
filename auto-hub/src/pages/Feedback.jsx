
import React, { useEffect, useState } from "react";
import {
  Star,
  MessageSquare,
  Send,
  CheckCircle,
} from "lucide-react";
import API from "../services/api";
import "./Feedback.css";

function Feedback() {
  const [session, setSession] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  const [selectedId, setSelectedId] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Get logged-in user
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

  // Load appointments and feedback from MongoDB
  const loadData = async () => {
    try {
      setLoading(true);

      const [appointmentResponse, feedbackResponse] =
        await Promise.all([
          API.get("/appointments/my"),
          API.get("/feedback/my"),
        ]);

      setAppointments(
        appointmentResponse.data.appointments || []
      );

      setFeedbackList(
        feedbackResponse.data.feedback || []
      );

      setMessage("");
    } catch (error) {
      console.error("Error loading feedback:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to load feedback. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.role === "customer") {
      loadData();
    } else if (session) {
      setLoading(false);
    }
  }, [session]);

  // Get appointment ID from feedback
  const getFeedbackAppointmentId = (feedback) => {
    return (
      feedback.appointment?._id ||
      feedback.appointment ||
      feedback.appointmentId ||
      ""
    );
  };

  // Get appointment ID from appointment
  const getAppointmentId = (appointment) => {
    return appointment._id;
  };

  // Completed appointments
  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "Completed"
  );

  // Exclude appointments that already have feedback
  const availableAppointments = completedAppointments.filter(
    (appointment) =>
      !feedbackList.some(
        (feedback) =>
          String(getFeedbackAppointmentId(feedback)) ===
          String(getAppointmentId(appointment))
      )
  );

  // Submit feedback to MongoDB
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedId) {
      setMessage("Please select a completed service.");
      return;
    }

    if (rating === 0) {
      setMessage("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      setMessage("Please enter your feedback.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");

      await API.post("/feedback", {
        appointmentId: selectedId,
        rating,
        comment: comment.trim(),
      });

      setMessage("Your feedback was submitted successfully!");

      setSelectedId("");
      setRating(0);
      setHoverRating(0);
      setComment("");

      await loadData();
    } catch (error) {
      console.error("Feedback submission error:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to submit feedback. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Login validation
  if (!session) {
    return (
      <div className="feedback-page">
        Please log in to submit feedback.
      </div>
    );
  }

  if (session.role !== "customer") {
    return (
      <div className="feedback-page">
        Feedback is available only for customer accounts.
      </div>
    );
  }

  // Get service name from feedback
  const getServiceName = (feedback) => {
    return (
      feedback.appointment?.service?.name ||
      feedback.service ||
      "Vehicle Service"
    );
  };

  // Get workshop name from feedback
  const getWorkshopName = (feedback) => {
    return (
      feedback.appointment?.workshop?.name ||
      feedback.workshop ||
      "Auto Hub"
    );
  };

  // Get feedback date
  const getFeedbackDate = (feedback) => {
    return feedback.createdAt || feedback.date;
  };

  return (
    <div className="feedback-page">
      <div className="feedback-heading">
        <div>
          <h1>Feedback & Ratings</h1>
          <p>
            Share your experience with our vehicle service workshops.
          </p>
        </div>

        <div className="feedback-count">
          <MessageSquare size={23} />
          <div>
            <h3>{feedbackList.length}</h3>
            <span>Reviews Submitted</span>
          </div>
        </div>
      </div>

      <div className="feedback-layout">
        <div className="feedback-form-card">
          <h2>Write a Review</h2>

          <p className="feedback-subtitle">
            Tell us about your completed vehicle service.
          </p>

          {message && (
            <div className="feedback-message">
              <CheckCircle size={18} />
              {message}
            </div>
          )}

          {loading ? (
            <p>Loading your appointments...</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <label>Select Completed Service</label>

              <select
                value={selectedId}
                onChange={(event) =>
                  setSelectedId(event.target.value)
                }
                required
              >
                <option value="">Choose an appointment</option>

                {availableAppointments.map((appointment) => (
                  <option
                    key={appointment._id}
                    value={appointment._id}
                  >
                    {appointment.service?.name || "Vehicle Service"} -{" "}
                    {appointment._id}
                  </option>
                ))}
              </select>

              <label>Rate Your Experience</label>

              <div className="feedback-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    aria-label={`Rate ${star} out of 5`}
                  >
                    <Star
                      size={32}
                      fill={
                        star <= (hoverRating || rating)
                          ? "#ffc44d"
                          : "transparent"
                      }
                      color={
                        star <= (hoverRating || rating)
                          ? "#ffc44d"
                          : "#718096"
                      }
                    />
                  </button>
                ))}

                <span>
                  {rating > 0 ? `${rating} / 5` : "Select rating"}
                </span>
              </div>

              <label>Your Comments</label>

              <textarea
                rows="5"
                placeholder="Write about your service experience..."
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                required
              />

              <button
                type="submit"
                className="feedback-submit"
                disabled={submitting || loading}
              >
                <Send size={18} />
                {submitting ? "Submitting..." : "Submit Feedback"}
              </button>
            </form>
          )}

          {!loading && availableAppointments.length === 0 && (
            <p className="feedback-note">
              You need a completed service without an existing review
              before submitting new feedback.
            </p>
          )}
        </div>

        <div className="feedback-reviews">
          <h2>Your Previous Reviews</h2>

          {loading ? (
            <div className="feedback-empty">
              <MessageSquare size={42} />
              <h3>Loading Reviews...</h3>
            </div>
          ) : feedbackList.length === 0 ? (
            <div className="feedback-empty">
              <MessageSquare size={42} />
              <h3>No Reviews Yet</h3>
              <p>Your submitted feedback will appear here.</p>
            </div>
          ) : (
            feedbackList
              .slice()
              .reverse()
              .map((feedback) => {
                const appointmentId =
                  getFeedbackAppointmentId(feedback);

                const feedbackDate = getFeedbackDate(feedback);

                return (
                  <div
                    className="review-card"
                    key={feedback._id}
                  >
                    <div className="review-card-top">
                      <div>
                        <h3>{getServiceName(feedback)}</h3>
                        <span>{getWorkshopName(feedback)}</span>
                      </div>

                      <div className="review-rating">
                        <Star
                          size={16}
                          fill="#ffc44d"
                          color="#ffc44d"
                        />
                        {feedback.rating}/5
                      </div>
                    </div>

                    <p className="review-comment">
                      {feedback.comment}
                    </p>

                    <div className="review-footer">
                      <span>
                        Booking:{" "}
                        {typeof appointmentId === "object"
                          ? appointmentId._id
                          : appointmentId}
                      </span>

                      <span>
                        {feedbackDate
                          ? new Date(feedbackDate).toLocaleDateString(
                              "en-IN"
                            )
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
}

export default Feedback;
