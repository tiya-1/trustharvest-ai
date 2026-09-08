import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useLanguage } from "./context/LanguageContext";

import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import EquipmentList from "./pages/EquipmentList";
import EquipmentDetails from "./pages/EquipmentDetails";
import FarmerDashboard from "./pages/FarmerDashboard";
import Recommendation from "./pages/Recommendation";
import agricultureImage from "./assets/agriculture.webp";
import FarmerProfileSettings from "./pages/FarmerProfileSettings";
import MyBookings from "./pages/MyBookings";
import Payment from "./pages/Payment";
import PaymentSuccess from "./pages/PaymentSuccess";
import Messages from "./pages/Messages";
import MyPayments from "./pages/MyPayments";

/* =========================================================
   HOME PAGE
========================================================= */

function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  const { language, toggleLanguage, t } = useLanguage();

  const [active, setActive] = useState("home");
  const [user, setUser] = useState(null);

  /* =======================================================
     LOAD LOGGED-IN USER
  ======================================================= */

  useEffect(() => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Invalid user data");
        localStorage.removeItem("user");
      }
    } else {
      setUser(null);
    }
  }, [location]);

  /* =======================================================
     SCROLL TO SECTION
  ======================================================= */

  const scrollToSection = (section) => {
    setActive(section);

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  /* =======================================================
     DASHBOARD
  ======================================================= */

  const goToDashboard = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "FARMER") {
      navigate("/farmer/dashboard");
    } else if (user.role === "OWNER") {
      navigate("/owner/dashboard");
    } else {
      navigate("/");
    }
  };

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    navigate("/");
  };

  /* =======================================================
     FIND EQUIPMENT
  ======================================================= */

  const handleFindEquipment = () => {
    navigate("/equipment");
  };

  /* =======================================================
     LIST EQUIPMENT
  ======================================================= */

  const handleListEquipment = () => {
    const token = localStorage.getItem("token");

    /* Not logged in */
    if (!token || !user) {
      navigate("/login", {
        state: {
          message: "Please login to list your equipment.",
        },
      });

      return;
    }

    /* Logged in but not owner */
    if (user.role !== "OWNER") {
      alert(
        "Only equipment owners can list agricultural equipment."
      );

      return;
    }

    navigate("/owner/dashboard");
  };

  return (
    <div className="app">

      {/* =================================================
          NAVBAR
      ================================================= */}

      <header className="navbar">

        <div className="nav-container">

          {/* LOGO */}

          <div
            className="logo"
            onClick={() => navigate("/")}
          >
            <span className="logo-icon">
              🌱
            </span>

            <span>
              TrustHarvest
            </span>
          </div>


          {/* NAVIGATION */}

          <nav className="nav-links">

            <button
              className={
                active === "home"
                  ? "active"
                  : ""
              }
              onClick={() =>
                scrollToSection("home")
              }
            >
              {t.home}
            </button>


            <button
              className={
                active === "how-it-works"
                  ? "active"
                  : ""
              }
              onClick={() =>
                scrollToSection("how-it-works")
              }
            >
              {t.howItWorks}
            </button>


            <button
              className={
                active === "about"
                  ? "active"
                  : ""
              }
              onClick={() =>
                scrollToSection("about")
              }
            >
              {t.about}
            </button>

          </nav>


          {/* =================================================
              RIGHT SIDE
          ================================================= */}

          <div className="auth-buttons">

            {/* LANGUAGE BUTTON */}

            <button
              className="language-btn"
              onClick={toggleLanguage}
              title="Change Language"
            >
              {language === "en"
                ? "हिंदी"
                : "English"}
            </button>

            {/* GOOGLE TRANSLATE WIDGET MOUNT POINT */}
            {/* <div id="google_translate_element" style={{ display: "inline-block", marginLeft: "8px" }}></div> */}


            {/* =================================================
                NOT LOGGED IN
            ================================================= */}

            {!user ? (
              <>

                <button
                  className="signup-btn"
                  onClick={() =>
                    navigate("/register")
                  }
                >
                  {t.register}
                </button>


                <button
                  className="login-btn"
                  onClick={() =>
                    navigate("/login")
                  }
                >
                  {t.login}
                </button>

              </>
            ) : (

              /* =================================================
                  LOGGED IN PROFILE
              ================================================= */

              <div className="profile-wrapper">

                <button className="profile-btn">
                  👤
                </button>


                <div className="profile-dropdown">

                  {/* PROFILE HEADER */}

                  <div className="profile-header">

                    <div className="profile-avatar">
                      {user.name
                        ?.charAt(0)
                        ?.toUpperCase()}
                    </div>


                    <div className="profile-info">

                      <strong>
                        {user.name}
                      </strong>

                      <span>
                        {user.role === "FARMER"
                          ? t.farmer
                          : t.owner}
                      </span>

                    </div>

                  </div>


                  <div className="profile-divider" />


                  {/* DASHBOARD */}

                  <button
                    className="profile-option"
                    onClick={goToDashboard}
                  >
                    📊 {t.dashboard}
                  </button>


                  {/* LOGOUT */}

                  <button
                    className="profile-option logout-option"
                    onClick={handleLogout}
                  >
                    🚪 {t.logout}
                  </button>

                </div>

              </div>

            )}

          </div>

        </div>

      </header>


      {/* =================================================
          HERO
      ================================================= */}

      <section
        id="home"
        className="hero"
      >

        <div className="hero-container">

          {/* LEFT SIDE */}

          <div className="hero-content">

            <span className="hero-badge">
              {t.heroBadge}
            </span>


            <h1>
              {t.heroTitle}

              <span>
                {t.heroTitle2}
              </span>
            </h1>


            <p>
              {t.heroDescription}
            </p>


            <div className="hero-buttons">

              <button
                className="primary-btn"
                onClick={handleFindEquipment}
              >
                {t.findEquipment}
              </button>


              <button
                className="secondary-btn"
                onClick={handleListEquipment}
              >
                {t.listEquipment}
              </button>

            </div>

          </div>


          {/* RIGHT IMAGE */}

          <div className="hero-image-wrapper">

            <img
              src={agricultureImage}
              alt="Agricultural farming equipment"
              className="hero-image"
            />

          </div>

        </div>

      </section>


      {/* =================================================
          FEATURES
      ================================================= */}

      <section className="features">

        {/* VERIFIED USERS */}

        <div className="feature-card">

          <div className="feature-icon">
            🛡️
          </div>

          <div>

            <h3>
              {t.verifiedUsers}
            </h3>

            <p>
              {t.verifiedUsersDesc}
            </p>

          </div>

        </div>


        {/* SECURE TRANSACTIONS */}

        <div className="feature-card">

          <div className="feature-icon">
            🔒
          </div>

          <div>

            <h3>
              {t.secureTransactions}
            </h3>

            <p>
              {t.secureTransactionsDesc}
            </p>

          </div>

        </div>


        {/* AI */}

        <div className="feature-card">

          <div className="feature-icon">
            🤖
          </div>

          <div>

            <h3>
              {t.aiPowered}
            </h3>

            <p>
              {t.aiPoweredDesc}
            </p>

          </div>

        </div>

      </section>


      {/* =================================================
          HOW IT WORKS
      ================================================= */}

      <section
        id="how-it-works"
        className="section"
        onMouseEnter={() =>
          setActive("how-it-works")
        }
      >

        <h2>
          {t.howTrustHarvestWorks}
        </h2>


        <p className="section-subtitle">
          {t.simpleSecure}
        </p>


        <div className="steps">

          {/* STEP 1 */}

          <div className="step">

            <div className="step-number">
              1
            </div>

            <h3>
              {t.findEquipmentStep}
            </h3>

            <p>
              {t.findEquipmentStepDesc}
            </p>

          </div>


          {/* STEP 2 */}

          <div className="step">

            <div className="step-number">
              2
            </div>

            <h3>
              {t.book}
            </h3>

            <p>
              {t.bookDesc}
            </p>

          </div>


          {/* STEP 3 */}

          <div className="step">

            <div className="step-number">
              3
            </div>

            <h3>
              {t.agreementPayment}
            </h3>

            <p>
              {t.agreementPaymentDesc}
            </p>

          </div>


          {/* STEP 4 */}

          <div className="step">

            <div className="step-number">
              4
            </div>

            <h3>
              {t.rentReturn}
            </h3>

            <p>
              {t.rentReturnDesc}
            </p>

          </div>

        </div>

      </section>


      {/* =================================================
          ABOUT
      ================================================= */}

      <section
        id="about"
        className="about"
        onMouseEnter={() =>
          setActive("about")
        }
      >

        <h2>
          {t.whyTrustHarvest}
        </h2>


        <p>
          {t.whyTrustHarvestDesc}
        </p>


        <p>
          {t.trustDescription2}
        </p>

      </section>


      {/* =================================================
          FOOTER
      ================================================= */}

      <footer>
        {t.footer}
      </footer>

    </div>
  );
}


/* =========================================================
   OWNER DASHBOARD
========================================================= */

function OwnerDashboard() {

  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  return (

    <div className="dashboard-page">

      <div className="dashboard-container">

        <div className="dashboard-header">

          <div>

            <span className="dashboard-label">
              OWNER DASHBOARD
            </span>

            <h1>
              Welcome, {user?.name || "Owner"} 👋
            </h1>

            <p>
              Manage your agricultural
              equipment and rental requests.
            </p>

          </div>


          <button
            className="dashboard-home-btn"
            onClick={() => navigate("/")}
          >
            ← Home
          </button>

        </div>


        <div className="dashboard-grid">

          {/* LIST EQUIPMENT */}

          <div
            className="dashboard-card clickable"
            onClick={() => {
              alert(
                "Equipment listing functionality will be added next."
              );
            }}
          >

            <div className="dashboard-card-icon">
              🚜
            </div>

            <h2>
              List Equipment
            </h2>

            <p>
              Add your agricultural equipment
              for farmers to rent.
            </p>

            <span>
              Coming Soon
            </span>

          </div>


          {/* MY EQUIPMENT */}

          <div className="dashboard-card">

            <div className="dashboard-card-icon">
              📦
            </div>

            <h2>
              My Equipment
            </h2>

            <p>
              Manage equipment that you
              have listed on TrustHarvest.
            </p>

            <span>
              Coming Soon
            </span>

          </div>


          {/* RENTAL REQUESTS */}

          <div className="dashboard-card">

            <div className="dashboard-card-icon">
              📋
            </div>

            <h2>
              Rental Requests
            </h2>

            <p>
              Accept or reject requests
              from farmers.
            </p>

            <span>
              Coming Soon
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}


/* =========================================================
   PROTECTED DASHBOARD
========================================================= */

function ProtectedDashboard({ role }) {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  // Not logged in
  if (!token || !user) {
    navigate("/login");
    return null;
  }

  // Wrong role
  if (user.role !== role) {
    if (user.role === "FARMER") {
      navigate("/farmer/dashboard");
    } else if (user.role === "OWNER") {
      navigate("/owner/dashboard");
    } else {
      navigate("/");
    }

    return null;
  }

  // Correct role
  if (role === "FARMER") {
    return <FarmerDashboard />;
  }

  if (role === "OWNER") {
    return <OwnerDashboard />;
  }

  return null;
}

/* =========================================================
   APP ROUTES
========================================================= */

function App() {

  return (

    <Routes>

      {/* HOME */}

      <Route
        path="/"
        element={<Home />}
      />


      {/* AUTH */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />


      {/* FARMER DASHBOARD */}

      <Route
        path="/farmer/dashboard"
        element={
          <ProtectedDashboard
            role="FARMER"
          />
        }
      />


      {/* OWNER DASHBOARD */}

      <Route
        path="/owner/dashboard"
        element={
          <ProtectedDashboard
            role="OWNER"
          />
        }
      />


      {/* EQUIPMENT */}

      <Route
        path="/equipment"
        element={<EquipmentList />}
      />


      <Route
        path="/equipment/:id"
        element={<EquipmentDetails />}
      />

      <Route
        path="/recommendation"
        element={<Recommendation />}
      />
      <Route
        path="/farmer/profile"
        element={<FarmerProfileSettings />}
      />
      <Route path="/my-bookings" element={<MyBookings />} />
      <Route path="/bookings" element={<MyBookings />} />

      <Route
        path="/payment"
        element={<Payment />}
      />
      <Route path="/my-payments" element={<MyPayments />} />

      <Route
        path="/payment-success"
        element={<PaymentSuccess />}
      />

      <Route
        path="/messages"
        element={<Messages />}
      />

      {/* FALLBACK */}

      <Route
        path="*"
        element={<Home />}
      />


    </Routes>

  );
}

export default App;