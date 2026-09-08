import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

import "../styles/FarmerDashboard.css";
import SidebarLanguageSelector from "./SidebarLanguageSelector";

const FarmerDashboard = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const [activeMenu, setActiveMenu] = useState("dashboard"); // "dashboard", "saved"
  const [searchQuery, setSearchQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  const [equipment, setEquipment] = useState([]);
  const [equipmentLoading, setEquipmentLoading] = useState(true);

  // =========================
  // WISHLIST STATES
  // =========================
  const [savedIds, setSavedIds] = useState([]);

  // =========================
  // DYNAMIC UNREAD MESSAGES STATE
  // =========================
  const [unreadMessages, setUnreadMessages] = useState(0);

  // =========================
  // PROFILE DROPDOWN STATE
  // =========================
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // =========================
  // DYNAMIC STATS STATES
  // =========================
  const [stats, setStats] = useState({
    activeRentals: 0,
    pendingRequests: 0,
    completedRentals: 0,
  });
  const [statsLoading, setStatsLoading] = useState(true);

  const [location, setLocation] = useState({
    city: "Getting location...",
    state: "",
  });

  const [coordinates, setCoordinates] = useState({
    latitude: null,
    longitude: null,
  });

  const [weather, setWeather] = useState({
    temperature: "--",
    condition: "Loading weather...",
    humidity: "--",
    windSpeed: "--",
    rainChance: "--",
  });

  // =========================
  // GET USER FROM LOCALSTORAGE
  // =========================
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );
  const farmerName = user?.name || "Farmer";
  const token = localStorage.getItem("token");

  // =========================
  // SAFE IMAGE HELPER FUNCTION
  // =========================
  const getSafeImage = (item) => {
    if (Array.isArray(item.images) && item.images.length > 0) return item.images[0];
    return (
      item.image ||
      item.imageUrl ||
      item.photo ||
      item.equipmentId?.image ||
      item.equipmentId?.imageUrl ||
      null
    );
  };

  // =========================
  // GET EQUIPMENT FROM BACKEND
  // =========================
  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        setEquipmentLoading(true);
        const response = await fetch(
          "http://localhost:5000/api/equipment"
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch equipment"
          );
        }

        setEquipment(data.equipment || data || []);
      } catch (error) {
        console.error("Equipment fetch error:", error);
        setEquipment([]);
      } finally {
        setEquipmentLoading(false);
      }
    };

    fetchEquipment();
  }, []);

  // =========================
  // FETCH WISHLIST IDS/OBJECTS FROM BACKEND
  // =========================
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!token) return;
      try {
        const response = await fetch("http://localhost:5000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          const wishlist = 
            data.user?.wishlist || 
            data.wishlist || 
            data.user?.savedEquipment || 
            [];

          const ids = wishlist.map((item) => {
            if (!item) return "";
            if (typeof item === "object") {
              return (item._id || item.id || "").toString();
            }
            return item.toString();
          }).filter(Boolean);

          setSavedIds(ids);
        }
      } catch (error) {
        console.error("Failed to fetch wishlist:", error);
      }
    };

    fetchWishlist();
  }, [token]);

  // =========================
  // TOGGLE WISHLIST HANDLER
  // =========================
  const toggleWishlist = async (e, equipmentId) => {
    e.stopPropagation();
    if (!token) {
      alert("Please log in to save equipment to your wishlist.");
      navigate("/login");
      return;
    }

    const isSaved = savedIds.includes(equipmentId);

    setSavedIds((prev) =>
      isSaved ? prev.filter((id) => id !== equipmentId) : [...prev, equipmentId]
    );

    try {
      const endpoint = `http://localhost:5000/api/users/wishlist/${equipmentId}`;
      const response = await fetch(endpoint, {
        method: isSaved ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) {
        throw new Error("Failed to update wishlist");
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      setSavedIds((prev) =>
        isSaved ? [...prev, equipmentId] : prev.filter((id) => id !== equipmentId)
      );
    }
  };

  // =========================
  // FETCH STATS & UNREAD MESSAGES FROM BACKEND
  // =========================
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setStatsLoading(true);
        
        const headers = {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        };

        const statsResponse = await fetch("http://localhost:5000/api/bookings/stats", {
          headers
        });

        if (statsResponse.ok) {
          const data = await statsResponse.json();
          setStats({
            activeRentals: data.activeRentals || 0,
            pendingRequests: data.pendingRequests || 0,
            completedRentals: data.completedRentals || 0,
          });
        }

        const messagesResponse = await fetch("http://localhost:5000/api/messages/unread-count", {
          headers
        });

        if (messagesResponse.ok) {
          const msgData = await messagesResponse.json();
          setUnreadMessages(msgData.count || 0);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  // =========================
  // GET USER LOCATION
  // =========================
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation({ city: "Location unavailable", state: "" });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setCoordinates({ latitude, longitude });

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await response.json();

          setLocation({
            city:
              data.address.city ||
              data.address.town ||
              data.address.village ||
              "Unknown city",
            state: data.address.state || "",
          });
        } catch (error) {
          console.error("Reverse geocoding error:", error);
          setLocation({ city: "Location unavailable", state: "" });
        }
      },
      (error) => {
        console.error("Location error:", error);
        setLocation({ city: "Location permission denied", state: "" });
      }
    );
  }, []);

  // =========================
  // WEATHER
  // =========================
  useEffect(() => {
    if (coordinates.latitude === null || coordinates.longitude === null) return;

    const fetchWeather = async () => {
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=precipitation_probability`
        );
        const data = await response.json();

        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          condition: getWeatherCondition(data.current.weather_code),
          humidity: data.current.relative_humidity_2m,
          windSpeed: data.current.wind_speed_10m,
          rainChance:
            data.hourly.precipitation_probability[
              data.hourly.time.indexOf(data.current.time)
            ] ?? "--",
        });
      } catch (error) {
        console.error("Weather error:", error);
      }
    };

    fetchWeather();
  }, [coordinates]);

  const getWeatherCondition = (code) => {
    if (code === 0) return "Clear Sky";
    if ([1, 2, 3].includes(code)) return "Partly Cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([61, 63, 65, 80, 81, 82].includes(code)) return "Rainy";
    return "Unknown";
  };

  // =========================
  // SEARCH & VOICE
  // =========================
  const handleSearch = (e) => {
    e?.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) return;
    navigate(`/equipment?search=${encodeURIComponent(trimmedQuery)}`);
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice search is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
    setIsListening(true);
    recognition.start();

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setSearchQuery(spokenText);
      navigate(`/equipment?search=${encodeURIComponent(spokenText.trim())}`);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
  };

  // =========================
  // NAVIGATION MENU
  // =========================
  const handleMenuClick = (menu) => {
    if (menu === "dashboard" || menu === "saved") {
      setActiveMenu(menu);
      return;
    }
    if (menu === "search") navigate("/equipment");
    if (menu === "recommended") navigate("/recommendation");
    if (menu === "bookings") navigate("/bookings");
    if (menu === "messages") navigate("/messages");
    if (menu === "payments") navigate("/my-payments");
    if (menu === "profile") navigate("/farmer/profile");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const viewEquipment = (id) => navigate(`/equipment/${id}`);

  const savedEquipmentList = equipment.filter((item) =>
    savedIds.includes(item._id?.toString())
  );

  return (
    <div className="farmer-dashboard">
      {/* SIDEBAR */}
      <aside className="farmer-sidebar">
        <div className="farmer-logo" onClick={() => navigate("/")}>
          <div className="farmer-logo-icon">🌱</div>
          <div>
            <h2>TrustHarvest</h2>
            <span>Rent. Grow. Succeed.</span>
          </div>
        </div>

        <div className="farmer-profile">
          <div className="farmer-avatar">
            {farmerName.charAt(0).toUpperCase()}
          </div>
          <div className="farmer-profile-info">
            <strong>{farmerName}</strong>
            <span>✓ Verified Farmer</span>
          </div>
        </div>

        <nav className="farmer-sidebar-menu">
          <button
            className={activeMenu === "dashboard" ? "sidebar-item active" : "sidebar-item"}
            onClick={() => handleMenuClick("dashboard")}
          >
            <span>⌂</span>
            <span>Dashboard</span>
          </button>

          <button
            className={activeMenu === "saved" ? "sidebar-item active" : "sidebar-item"}
            onClick={() => handleMenuClick("saved")}
          >
            <span>♡</span>
            <span>Saved Equipment</span>
            {savedIds.length > 0 && <span className="menu-badge">{savedIds.length}</span>}
          </button>

          <button className="sidebar-item" onClick={() => handleMenuClick("search")}>
            <span>⌕</span>
            <span>Search Equipment</span>
          </button>

          <button className="sidebar-item" onClick={() => handleMenuClick("bookings")}>
            <span>▣</span>
            <span>My Bookings</span>
          </button>

          <button className="sidebar-item" onClick={() => handleMenuClick("messages")}>
            <span>▢</span>
            <span>Messages</span>
            {unreadMessages > 0 && <span className="menu-badge">{unreadMessages}</span>}
          </button>

          <button className="sidebar-item" onClick={() => handleMenuClick("payments")}>
            <span>▤</span>
            <span>Payments</span>
          </button>

          <button className="sidebar-item" onClick={() => handleMenuClick("profile")}>
            <span>⚙</span>
            <span>Profile Settings</span>
          </button>
        </nav>

        {/* CUSTOM STABLE LANGUAGE SELECTOR */}
        <SidebarLanguageSelector />

      </aside>
      

      {/* MAIN */}
      <main className="farmer-main">
        <header className="farmer-topbar">
          <div className="location">
            <span className="location-icon">📍</span>
            <span>{location.city}{location.state && `, ${location.state}`}</span>
          </div>

          <div className="weather-mini">
            <span className="weather-icon">🌤️</span>
            <div>
              <strong>{weather.temperature}°C</strong>
              <small>{weather.condition}</small>
            </div>
          </div>

          <form className="dashboard-search" onSubmit={handleSearch}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Try "I need a tractor"'
            />
            <button type="submit" className="dashboard-search-btn">Search</button>
            <button type="button" className="voice-search-btn" onClick={startVoiceSearch}>
              {isListening ? "🔴" : "🎤"}
            </button>
          </form>

          <div className="topbar-actions">
            <button className="top-icon-btn" onClick={() => navigate("/messages")}>
              🔔{unreadMessages > 0 && <span>{unreadMessages}</span>}
            </button>
            
            {/* AVATAR WITH DROPDOWN */}
            <div className="topbar-profile-container" ref={dropdownRef} style={{ position: "relative" }}>
              <div 
                className="top-avatar" 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                style={{ cursor: "pointer" }}
              >
                {farmerName.charAt(0).toUpperCase()}
              </div>

              {showProfileDropdown && (
                <div className="profile-dropdown-menu" style={{
                  position: "absolute",
                  right: 0,
                  top: "45px",
                  background: "#fff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  borderRadius: "8px",
                  overflow: "hidden",
                  zIndex: 1000,
                  minWidth: "150px"
                }}>
                  <button 
                    onClick={() => { setShowProfileDropdown(false); navigate("/farmer/profile"); }}
                    style={{ width: "100%", padding: "10px 15px", textAlign: "left", background: "none", border: "none", cursor: "pointer", borderBottom: "1px solid #eee" }}
                  >
                    Profile Settings
                  </button>
                  <button 
                    onClick={handleLogout}
                    style={{ width: "100%", padding: "10px 15px", textAlign: "left", background: "none", border: "none", cursor: "pointer", color: "#ef4444", fontWeight: "600" }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONDITIONAL VIEW: DASHBOARD HOME vs SAVED EQUIPMENT VIEW */}
        {activeMenu === "saved" ? (
          <section className="saved-equipment-section" style={{ padding: "20px" }}>
            <div className="section-heading">
              <div>
                <h2>Saved Equipment (Wishlist)</h2>
                <p>Your favorite equipment items saved for quick access.</p>
              </div>
              <button onClick={() => setActiveMenu("dashboard")}>← Back to Dashboard</button>
            </div>

            <div className="equipment-slider" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px", marginTop: "20px" }}>
              {equipmentLoading ? (
                <p>Loading your saved items...</p>
              ) : savedEquipmentList.length === 0 ? (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", background: "#fff", borderRadius: "8px" }}>
                  <h3>No saved equipment found</h3>
                  <p>Click the heart icon (♡) on any equipment card to save it here!</p>
                  <button onClick={() => navigate("/equipment")} style={{ marginTop: "15px", padding: "10px 20px", background: "#2e7d32", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>
                    Explore Equipment
                  </button>
                </div>
              ) : (
                savedEquipmentList.map((item) => {
                  const imageUrl = getSafeImage(item);
                  return (
                    <article className="nearby-card" key={item._id}>
                      <div className="equipment-image">
                        {imageUrl ? <img src={imageUrl} alt={item.name} /> : <div>🚜</div>}
                        <button 
                          className="favorite-btn active"
                          onClick={(e) => toggleWishlist(e, item._id)}
                          title="Remove from saved"
                        >
                          ♥
                        </button>
                      </div>

                      <div className="nearby-card-content">
                        <h3>{item.name}</h3>
                        <p className="equipment-type">{item.category}</p>
                        <strong className="equipment-price">
                          ₹{item.pricePerDay?.toLocaleString()}<small>/ day</small>
                        </strong>
                        <p className="equipment-distance">
                          📍 {item.location?.city}{item.location?.state && `, ${item.location.state}`}
                        </p>
                        <button
                          className="view-equipment-btn"
                          onClick={() => viewEquipment(item._id)}
                        >
                          View Details
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        ) : (
          <>
            {/* WELCOME */}
            <section className="welcome-banner">
              <div>
                <h1>Good Morning, {farmerName}! 🌾</h1>
                <p>Find the right equipment, at the right time.</p>
              </div>
              <div className="banner-tractor">🚜</div>
            </section>

            {/* STATS SECTION */}
            <section className="farmer-stats">
              <div className="stat-card" onClick={() => navigate("/bookings")}>
                <div className="stat-icon green">🚜</div>
                <div>
                  <span>Active Rentals</span>
                  <strong>{statsLoading ? "..." : stats.activeRentals}</strong>
                </div>
                <button>View ongoing bookings →</button>
              </div>

              <div className="stat-card" onClick={() => navigate("/bookings")}>
                <div className="stat-icon yellow">⏳</div>
                <div>
                  <span>Pending Requests</span>
                  <strong>{statsLoading ? "..." : stats.pendingRequests}</strong>
                </div>
                <button>See requests →</button>
              </div>

              <div className="stat-card" onClick={() => navigate("/bookings")}>
                <div className="stat-icon blue">✓</div>
                <div>
                  <span>Completed Rentals</span>
                  <strong>{statsLoading ? "..." : stats.completedRentals}</strong>
                </div>
                <button>View history →</button>
              </div>

              <div className="stat-card" onClick={() => setActiveMenu("saved")}>
                <div className="stat-icon purple">♡</div>
                <div>
                  <span>Saved Equipment</span>
                  <strong>{statsLoading ? "..." : savedIds.length}</strong>
                </div>
                <button>View saved →</button>
              </div>
            </section>

            {/* CONTENT */}
            <div className="dashboard-content-grid">
              <section className="nearby-section">
                <div className="section-heading">
                  <div>
                    <span className="heading-location">📍</span>
                    <h2>Available Equipment</h2>
                  </div>
                  <button onClick={() => navigate("/equipment")}>View All</button>
                </div>

                <div className="equipment-slider">
                  {equipmentLoading ? (
                    <p>Loading equipment...</p>
                  ) : equipment.length === 0 ? (
                    <p>No equipment available yet.</p>
                  ) : (
                    equipment.slice(0, 4).map((item) => {
                      const imageUrl = getSafeImage(item);
                      const isSaved = savedIds.includes(item._id);

                      return (
                        <article className="nearby-card" key={item._id}>
                          <div className="equipment-image">
                            {imageUrl ? <img src={imageUrl} alt={item.name} /> : <div>🚜</div>}
                            <button 
                              className={`favorite-btn ${isSaved ? "active" : ""}`}
                              onClick={(e) => toggleWishlist(e, item._id)}
                              title={isSaved ? "Remove from saved" : "Save to wishlist"}
                            >
                              {isSaved ? "♥" : "♡"}
                            </button>
                          </div>

                          <div className="nearby-card-content">
                            <h3>{item.name}</h3>
                            <p className="equipment-type">{item.category}</p>
                            <strong className="equipment-price">
                              ₹{item.pricePerDay?.toLocaleString()}<small>/ day</small>
                            </strong>
                            <p className="equipment-distance">
                              📍 {item.location?.city}{item.location?.state && `, ${item.location.state}`}
                            </p>
                            <button
                              className="view-equipment-btn"
                              onClick={() => viewEquipment(item._id)}
                            >
                              View Details
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>

              {/* RIGHT COLUMN */}
              <aside className="dashboard-right-column">
                <div className="weather-card">
                  <div className="card-title">
                    <span>🌤️</span>
                    <h3>Weather Update</h3>
                  </div>
                  <div className="temperature">{weather.temperature}°<small>C</small></div>
                  <p>{weather.condition}</p>
                </div>

                <div className="quick-actions">
                  <h2>Quick Actions</h2>
                  <div className="quick-action-grid">
                    <button onClick={() => navigate("/equipment")}>🚜<span>Find Equipment</span></button>
                    <button onClick={startVoiceSearch}>🎤<span>Voice Search</span></button>
                    <button onClick={() => setActiveMenu("saved")}>♡<span>Saved Items</span></button>
                    <button onClick={() => navigate("/bookings")}>📅<span>My Bookings</span></button>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default FarmerDashboard;