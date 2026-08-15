import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

import "../styles/FarmerDashboard.css";

import tractorImage from "../assets/tractor.jpg";
import rotavatorImage from "../assets/rotavator.jpg";
import harvesterImage from "../assets/harvester.webp";

const FarmerDashboard = () => {
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();

const [activeMenu, setActiveMenu] = useState("dashboard");
const [searchQuery, setSearchQuery] = useState("");
const [isListening, setIsListening] = useState(false);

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
useEffect(() => {
  if (!navigator.geolocation) {
    setLocation({
      city: "Location unavailable",
      state: "",
    });

    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      setCoordinates({
  latitude,
  longitude,
});

      console.log("Latitude:", latitude);
      console.log("Longitude:", longitude);

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );

        const data = await response.json();

        console.log("Location data:", data);

        setLocation({
          city:
            data.address.city ||
            data.address.town ||
            data.address.village ||
            "Unknown city",

          state:
            data.address.state ||
            "",
        });
      } catch (error) {
        console.error("Reverse geocoding error:", error);

        setLocation({
          city: "Location unavailable",
          state: "",
        });
      }
    },

    (error) => {
      console.error("Location error:", error);

      setLocation({
        city: "Location permission denied",
        state: "",
      });
    }
  );
}, []);
useEffect(() => {
  if (
    coordinates.latitude === null ||
    coordinates.longitude === null
  ) {
    return;
  }

  const fetchWeather = async () => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=precipitation_probability`
      );

      const data = await response.json();

      console.log("Weather data:", data);

      setWeather({
        temperature: Math.round(
          data.current.temperature_2m
        ),
        condition: getWeatherCondition(
          data.current.weather_code
        ),
        humidity:
          data.current.relative_humidity_2m,
        windSpeed:
          data.current.wind_speed_10m,
        rainChance:
          data.hourly.precipitation_probability[
            data.hourly.time.indexOf(
              data.current.time
            )
          ] ?? "--",
      });
    } catch (error) {
      console.error("Weather error:", error);

      setWeather({
        temperature: "--",
        condition: "Weather unavailable",
        humidity: "--",
        windSpeed: "--",
        rainChance: "--",
      });
    }
  };

  fetchWeather();
}, [coordinates]);
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const farmerName = user?.name || "Ramesh Kumar";

  const equipment = [
    {
      id: 1,
      name: "Mahindra 575 DI",
      category: "Tractor",
      details: "50 HP",
      price: 1500,
      distance: "2.4 km away",
      rating: "4.5",
      image: tractorImage,
    },
    {
      id: 2,
      name: "Rotavator",
      category: "Rotavator",
      details: "7 Feet",
      price: 1000,
      distance: "3.1 km away",
      rating: "4.2",
      image: rotavatorImage,
    },
    {
      id: 3,
      name: "New Holland Harvester",
      category: "Harvester",
      details: "TC 5.30",
      price: 4500,
      distance: "5.6 km away",
      rating: "4.7",
      image: harvesterImage,
    },
    {
      id: 4,
      name: "John Deere Tractor",
      category: "Tractor",
      details: "55 HP",
      price: 1800,
      distance: "6.2 km away",
      rating: "4.6",
      image: tractorImage,
    },
  ];

  // =========================
  // NORMAL SEARCH
  // =========================

  const handleSearch = (e) => {
    if (e) {
      e.preventDefault();
    }

    const trimmedQuery = searchQuery.trim();

    if (!trimmedQuery) {
      return;
    }

    navigate(
      `/equipment?search=${encodeURIComponent(
        trimmedQuery
      )}`
    );
  };

  // =========================
  // CLEAR SEARCH
  // =========================

  const clearSearch = () => {
    setSearchQuery("");
  };

  // =========================
  // VOICE SEARCH
  // =========================

  const startVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice search is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    // Ready for English and Hindi
    recognition.lang =
      language === "hi" || language === "hi-IN"
        ? "hi-IN"
        : "en-IN";

    setIsListening(true);

    try {
      recognition.start();
    } catch (error) {
      console.error("Voice search error:", error);
      setIsListening(false);
    }

    recognition.onresult = (event) => {
      const spokenText =
        event.results[0][0].transcript;

      setSearchQuery(spokenText);

      navigate(
        `/equipment?search=${encodeURIComponent(
          spokenText.trim()
        )}`
      );
    };

    recognition.onerror = (event) => {
      console.error(
        "Voice recognition error:",
        event.error
      );

      setIsListening(false);

      if (event.error === "not-allowed") {
        alert(
          "Microphone permission was denied. Please allow microphone access and try again."
        );
      } else if (event.error === "no-speech") {
        alert(
          "No voice was detected. Please try speaking again."
        );
      } else {
        alert(
          "Unable to understand your voice. Please try again."
        );
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  // =========================
  // SIDEBAR NAVIGATION
  // =========================

  const handleMenuClick = (menu) => {
    setActiveMenu(menu);

    if (menu === "dashboard") {
      return;
    }

    if (menu === "search") {
      navigate("/equipment");
      return;
    }

    if (menu === "bookings") {
      alert("My Bookings will be connected next.");
      return;
    }

 if (menu === "recommended") {
  navigate("/recommendation");
  return;
}

    if (menu === "messages") {
      alert("Messages will be connected next.");
      return;
    }

    if (menu === "payments") {
      alert("Payments will be connected next.");
      return;
    }

    if (menu === "profile") {
      alert(
        "Profile Settings will be connected next."
      );
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // =========================
  // VIEW EQUIPMENT
  // =========================

  const viewEquipment = (id) => {
    navigate(`/equipment/${id}`);
  };
  const getWeatherCondition = (code) => {
  if (code === 0) return "Clear Sky";

  if ([1, 2, 3].includes(code)) {
    return "Partly Cloudy";
  }

  if ([45, 48].includes(code)) {
    return "Foggy";
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return "Drizzle";
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return "Rainy";
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return "Snowy";
  }

  if ([95, 96, 99].includes(code)) {
    return "Thunderstorm";
  }

  return "Unknown";
};

  return (
    <div className="farmer-dashboard">

      {/* SIDEBAR */}

      <aside className="farmer-sidebar">

        <div
          className="farmer-logo"
          onClick={() => navigate("/")}
        >
          <div className="farmer-logo-icon">
            🌱
          </div>

          <div>
            <h2>TrustHarvest</h2>
            <span>Rent. Grow. Succeed.</span>
          </div>
        </div>


        {/* USER PROFILE */}

        <div className="farmer-profile">

          <div className="farmer-avatar">
            {farmerName.charAt(0).toUpperCase()}
          </div>

          <div className="farmer-profile-info">

            <strong>{farmerName}</strong>

            <span>
              ✓ Verified Farmer
            </span>

          </div>

        </div>


        {/* SIDEBAR MENU */}

        <nav className="farmer-sidebar-menu">

          <button
            className={
              activeMenu === "dashboard"
                ? "sidebar-item active"
                : "sidebar-item"
            }
            onClick={() =>
              handleMenuClick("dashboard")
            }
          >
            <span>⌂</span>
            <span>Dashboard</span>
          </button>


          <button
            className={
              activeMenu === "search"
                ? "sidebar-item active"
                : "sidebar-item"
            }
            onClick={() =>
              handleMenuClick("search")
            }
          >
            <span>⌕</span>
            <span>Search Equipment</span>
          </button>


          <button
            className="sidebar-item"
            onClick={() =>
              handleMenuClick("bookings")
            }
          >
            <span>▣</span>
            <span>My Bookings</span>
          </button>


          <button
            className="sidebar-item"
            onClick={() =>
              handleMenuClick("recommended")
            }
          >
            <span>♧</span>
            <span>Recommended</span>
          </button>


          <button
            className="sidebar-item"
            onClick={() =>
              handleMenuClick("messages")
            }
          >
            <span>▢</span>
            <span>Messages</span>

            <span className="menu-badge">
              3
            </span>
          </button>


          <button
            className="sidebar-item"
            onClick={() =>
              handleMenuClick("payments")
            }
          >
            <span>▤</span>
            <span>Payments</span>
          </button>


          <button
            className="sidebar-item"
            onClick={() =>
              handleMenuClick("profile")
            }
          >
            <span>⚙</span>
            <span>Profile Settings</span>
          </button>

        </nav>


        {/* PROMOTION */}

        <div className="farmer-promotion">

          <h3>
            Get the best
            equipment for
            your farm
          </h3>

          <button
            onClick={() =>
              navigate("/equipment")
            }
          >
            Explore Now
          </button>

          <div className="promotion-icon">
            🚜
          </div>

        </div>


        {/* LANGUAGE */}

        <button
          className="dashboard-language"
          onClick={toggleLanguage}
        >
          <span>🌐</span>

          <span>
            {language === "en"
              ? "English"
              : "हिंदी"}
          </span>

          <span className="language-divider">
            |
          </span>

          <span>
            {language === "en"
              ? "हिंदी"
              : "English"}
          </span>
        </button>

      </aside>


      {/* MAIN CONTENT */}

      <main className="farmer-main">

        {/* TOP BAR */}

        <header className="farmer-topbar">

          <div className="location">

            <span className="location-icon">
              📍
            </span>

 <span>
  {location.city}
  {location.state && `, ${location.state}`}
</span>

            <span>⌄</span>

          </div>


          <div className="weather-mini">

            <span className="weather-icon">
              🌤️
            </span>

            <div>
              <strong>{weather.temperature}°C</strong>
<small>{weather.condition}</small>
            </div>

          </div>


          {/* SEARCH */}

          <form
            className="dashboard-search"
            onSubmit={handleSearch}
          >

            <span className="search-icon">
              🔍
            </span>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              placeholder={
                language === "hi"
                  ? 'जैसे "मुझे ट्रैक्टर चाहिए"'
                  : 'Try "I need a tractor"'
              }
              aria-label="Search equipment"
            />

            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={clearSearch}
                aria-label="Clear search"
                title="Clear"
              >
                ×
              </button>
            )}

            <button
              type="submit"
              className="dashboard-search-btn"
              aria-label="Search"
            >
              Search
            </button>

            <button
              type="button"
              className={
                isListening
                  ? "voice-search-btn listening"
                  : "voice-search-btn"
              }
              onClick={startVoiceSearch}
              aria-label="Voice Search"
              title={
                isListening
                  ? "Listening..."
                  : "Click and speak"
              }
            >
              {isListening ? "🔴" : "🎤"}
            </button>

          </form>


          {/* RIGHT ACTIONS */}

          <div className="topbar-actions">

            <button
              className="top-language"
              onClick={toggleLanguage}
            >
              {language === "en"
                ? "हिंदी"
                : "English"}
            </button>


            <button className="top-icon-btn notification">
              🔔
              <span>2</span>
            </button>


            <div className="top-avatar">
              {farmerName.charAt(0).toUpperCase()}
            </div>

          </div>

        </header>


        {/* WELCOME BANNER */}

        <section className="welcome-banner">

          <div>

            <h1>
              Good Morning, {farmerName}! 🌾
            </h1>

            <p>
              Find the right equipment,
              at the right time.
            </p>

          </div>

          <div className="banner-tractor">
            🚜
          </div>

        </section>


        {/* STAT CARDS */}

        <section className="farmer-stats">

          <div className="stat-card">

            <div className="stat-icon green">
              🚜
            </div>

            <div>
              <span>Active Rentals</span>
              <strong>2</strong>
            </div>

            <button>
              View ongoing bookings →
            </button>

          </div>


          <div className="stat-card">

            <div className="stat-icon yellow">
              ⏳
            </div>

            <div>
              <span>Pending Requests</span>
              <strong>3</strong>
            </div>

            <button>
              See requests →
            </button>

          </div>


          <div className="stat-card">

            <div className="stat-icon blue">
              ✓
            </div>

            <div>
              <span>Completed Rentals</span>
              <strong>12</strong>
            </div>

            <button>
              View history →
            </button>

          </div>


          <div className="stat-card">

            <div className="stat-icon purple">
              ♡
            </div>

            <div>
              <span>Saved Equipment</span>
              <strong>8</strong>
            </div>

            <button>
              View saved →
            </button>

          </div>

        </section>


        {/* CONTENT GRID */}

        <div className="dashboard-content-grid">

          {/* NEARBY EQUIPMENT */}

          <section className="nearby-section">

            <div className="section-heading">

              <div>
                <span className="heading-location">
                  📍
                </span>

                <h2>
                  Nearby Equipment
                </h2>
              </div>

              <button
                onClick={() =>
                  navigate("/equipment")
                }
              >
                View All
              </button>

            </div>


            <div className="equipment-slider">

              {equipment.map((item) => (

                <article
                  className="nearby-card"
                  key={item.id}
                >

                  <div className="equipment-image">

                    <img
                      src={item.image}
                      alt={item.name}
                    />

                    <button className="favorite-btn">
                      ♡
                    </button>

                  </div>


                  <div className="nearby-card-content">

                    <h3>
                      {item.name}
                    </h3>

                    <p className="equipment-type">
                      {item.category}
                      {" • "}
                      {item.details}
                    </p>

                    <strong className="equipment-price">
                      ₹{item.price.toLocaleString()}
                      <small>
                        / day
                      </small>
                    </strong>

                    <p className="equipment-distance">
                      📍 {item.distance}
                    </p>

                    <p className="equipment-rating">
                      ⭐ {item.rating}
                    </p>

                    <button
                      className="view-equipment-btn"
                      onClick={() =>
                        viewEquipment(item.id)
                      }
                    >
                      View Details
                    </button>

                  </div>

                </article>

              ))}

            </div>

          </section>


          {/* RIGHT COLUMN */}

          <aside className="dashboard-right-column">

            {/* WEATHER */}

            <div className="weather-card">

              <div className="card-title">

                <span>
                  🌤️
                </span>

                <h3>
                  Weather Update
                </h3>

                <button>
                  More
                </button>

              </div>


             <div className="temperature">
  {weather.temperature}°
  <small>C</small>
</div>

<p>
  {weather.condition}
</p>


              <div className="weather-details">

            <div>
  💧
  <span>Humidity</span>
  <strong>{weather.humidity}%</strong>
</div>

<div>
  💨
  <span>Wind</span>
  <strong>{weather.windSpeed} km/h</strong>
</div>

<div>
  🌧️
  <span>Rain Chances</span>
  <strong>{weather.rainChance}%</strong>
</div>

              </div>

            </div>


            {/* FARMING ADVICE */}

            <div className="advice-card">

              <div className="advice-title">
                💡

                <h3>
                  Farming Advice
                </h3>
              </div>

              <p>
                Ideal time for sowing cotton
                and groundnut in your region.
              </p>

              <button>
                View more →
              </button>

            </div>


            {/* QUICK ACTIONS */}

            <div className="quick-actions">

              <h2>
                Quick Actions
              </h2>

              <div className="quick-action-grid">

                <button
                  onClick={() =>
                    navigate("/equipment")
                  }
                >
                  🚜

                  <span>
                    Find Equipment
                  </span>
                </button>


                <button
                  onClick={startVoiceSearch}
                >
                  🎤

                  <span>
                    {isListening
                      ? "Listening..."
                      : "Voice Search"}
                  </span>
                </button>


           <button
  onClick={() => navigate("/recommendation")}
>
  🌱

  <span>
    Get Recommendation
  </span>
</button>


                <button
                  onClick={() =>
                    alert(
                      "My Bookings will be connected next."
                    )
                  }
                >
                  📅

                  <span>
                    My Bookings
                  </span>
                </button>

              </div>

            </div>

          </aside>

        </div>


        {/* RECENT ACTIVITY */}

        <section className="recent-activity">

          <div className="section-heading">

            <h2>
              Recent Activity
            </h2>

            <button>
              View All
            </button>

          </div>


          <div className="activity-list">

            <div className="activity-item">

              <div className="activity-icon green">
                🚜
              </div>

              <div>
                <strong>
                  Booking request sent for
                  Mahindra 575 DI
                </strong>

                <span>
                  2 hours ago
                </span>
              </div>

            </div>


            <div className="activity-item">

              <div className="activity-icon yellow">
                ✓
              </div>

              <div>
                <strong>
                  Owner accepted your
                  Rotavator booking
                </strong>

                <span>
                  5 hours ago
                </span>
              </div>

            </div>


            <div className="activity-item">

              <div className="activity-icon blue">
                ₹
              </div>

              <div>
                <strong>
                  Payment of ₹1,500 completed
                  for booking TH-1024
                </strong>

                <span>
                  1 day ago
                </span>
              </div>

            </div>

          </div>

        </section>


        {/* VOICE ASSISTANT */}

        <div className="voice-assistant">

          <button
            onClick={startVoiceSearch}
            title="Click to speak"
          >
            {isListening ? "🔴" : "🎤"}
          </button>

          <div>
            <strong>
              {isListening
                ? "Listening..."
                : "Voice Assistant"}
            </strong>

            <span>
              {isListening
                ? "Speak now..."
                : "Click to speak and search"}
            </span>
          </div>

          <div className="voice-wave">
            ──〰〰〰──
          </div>

        </div>


        {/* LOGOUT */}

        <button
          className="dashboard-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </main>

    </div>
  );
};

export default FarmerDashboard;