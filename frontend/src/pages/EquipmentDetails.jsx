import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import "../styles/Equipment.css";

const EquipmentDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [
    selectedEquipment,
    setSelectedEquipment,
  ] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // =========================
  // FETCH EQUIPMENT DETAILS
  // =========================

  useEffect(() => {
    const fetchEquipmentDetails =
      async () => {
        try {
          setLoading(true);
          setError("");

          const response =
            await fetch(
              `http://localhost:5000/api/equipment/${id}`
            );

          const data =
            await response.json();

          if (!response.ok) {
            throw new Error(
              data.message ||
                "Equipment not found"
            );
          }

          setSelectedEquipment(
            data.equipment
          );
        } catch (error) {
          console.error(
            "Equipment details error:",
            error
          );

          setError(
            error.message
          );
        } finally {
          setLoading(false);
        }
      };

    fetchEquipmentDetails();
  }, [id]);

  // =========================
  // BOOKING HANDLER
  // =========================

  const handleBooking = () => {
    const token =
      localStorage.getItem("token");

    if (!token) {
      navigate(
        "/login",
        {
          state: {
            message:
              "Please login to book agricultural equipment.",
          },
        }
      );
      return;
    }

    const user = JSON.parse(
      localStorage.getItem("user") ||
        "null"
    );

    if (user?.role !== "FARMER") {
      alert(
        "Only farmers can book agricultural equipment."
      );
      return;
    }

    const bookingDetails = {
      id: `BK-${Date.now()}`,
      equipmentId: selectedEquipment._id || selectedEquipment.id,
      equipment: selectedEquipment,
      totalDays: 1,
      totalAmount: selectedEquipment.pricePerDay || 0,
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      status: "PENDING",
    };

    localStorage.setItem("currentBooking", JSON.stringify(bookingDetails));

    navigate("/payment", {
      state: { bookingDetails },
    });
  };

  // =========================
  // MESSAGE OWNER HANDLER
  // =========================

  const handleMessageOwner = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", {
        state: {
          message: "Please login to message equipment owners.",
        },
      });
      return;
    }

    if (!selectedEquipment || !selectedEquipment.owner) {
      alert("Owner information is not available for this equipment.");
      return;
    }

    navigate("/messages", {
      state: {
        owner: selectedEquipment.owner,
        equipmentId: selectedEquipment._id || selectedEquipment.id,
        equipmentName: selectedEquipment.name,
      },
    });
  };

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="equipment-not-found">
        <h1>
          Loading equipment...
        </h1>
      </div>
    );
  }

  // =========================
  // ERROR
  // =========================

  if (
    error ||
    !selectedEquipment
  ) {
    return (
      <div className="equipment-not-found">
        <h1>
          Equipment Not Found
        </h1>
        <p>
          {error ||
            "The equipment you are looking for is not available."}
        </p>
        <button
          className="primary-btn"
          onClick={() =>
            navigate("/equipment")
          }
        >
          ← Back to Equipment
        </button>
      </div>
    );
  }

  return (
    <div className="equipment-details-page">
      {/* BACK */}
      <button
        className="back-btn"
        onClick={() =>
          navigate("/equipment")
        }
      >
        ← Back to Equipment
      </button>

      {/* DETAILS */}
      <div className="equipment-details">
        {/* IMAGE */}
        <div className="details-image">
          {selectedEquipment.images?.length > 0 ? (
            <img
              src={
                selectedEquipment.images[0]
              }
              alt={
                selectedEquipment.name
              }
            />
          ) : (
            <div
              style={{
                height: "400px",
                display: "flex",
                alignItems: "center",
                justifyContent:
                  "center",
                fontSize: "100px",
              }}
            >
              🚜
            </div>
          )}
        </div>

        {/* CONTENT */}
        <div className="details-content">
          <span className="equipment-category">
            {
              selectedEquipment.category
            }
          </span>

          <h1>
            {
              selectedEquipment.name
            }
          </h1>

          <p className="details-location">
            📍{" "}
            {
              selectedEquipment.location?.city
            }
            {selectedEquipment.location?.state &&
              `, ${selectedEquipment.location.state}`}
          </p>

          {/* PRICE */}
          <div className="details-price">
            <span>
              Rental Price
            </span>
            <strong>
              ₹
              {
                selectedEquipment.pricePerDay?.toLocaleString()
              }
              <small>
                /day
              </small>
            </strong>
          </div>

          {/* AVAILABILITY */}
          <div className="details-section">
            <h3>
              Availability
            </h3>
            <p>
              {selectedEquipment.availability ===
              "AVAILABLE"
                ? "✓ Available for rent"
                : "Currently unavailable"}
            </p>
          </div>

          {/* DESCRIPTION */}
          <div className="details-section">
            <h3>
              About this equipment
            </h3>
            <p>
              {
                selectedEquipment.description ||
                "No description available."
              }
            </p>
          </div>

          {/* FEATURES */}
          {selectedEquipment.features &&
            selectedEquipment.features.length > 0 && (
              <div className="details-section">
                <h3>
                  Equipment Features
                </h3>
                <div className="equipment-features">
                  {selectedEquipment.features.map(
                    (
                      feature,
                      index
                    ) => (
                      <div
                        className="feature-item"
                        key={index}
                      >
                        ✓ {feature}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

          {/* OWNER */}
          <div className="owner-info">
            <div className="owner-icon">
              👤
            </div>
            <div>
              <strong>
                {
                  selectedEquipment.owner?.name ||
                  "Verified Equipment Owner"
                }
              </strong>
              <p>
                ✓ Equipment listed on TrustHarvest
              </p>
              {selectedEquipment.owner?.phone && (
                <p>
                  📞{" "}
                  {selectedEquipment.owner.phone}
                </p>
              )}
            </div>
          </div>

          {/* ACTIONS (BOOK & MESSAGE) */}
          <div style={{ display: "flex", gap: "12px", marginTop: "25px" }}>
            <button
              className="book-btn"
              style={{ flex: 1, marginTop: 0 }}
              onClick={handleBooking}
            >
              Book This Equipment
            </button>
            <button
              onClick={handleMessageOwner}
              style={{
                flex: 1,
                padding: "16px",
                background: "#f0f7f2",
                color: "#2e7d32",
                border: "1px solid #2e7d32",
                borderRadius: "9px",
                fontSize: "17px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              💬 Message Owner
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDetails;