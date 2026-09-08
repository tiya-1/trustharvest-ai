import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState("EN"); // "EN" or "HI"

  const t = {
    EN: {
      welcome: "Welcome Back",
      subtitle: "Login to your TrustHarvest account",
      phoneLabel: "Mobile Number",
      phonePlaceholder: "Enter 10-digit mobile number",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      loginBtn: "Login",
      loggingIn: "Logging in...",
      noAccount: "Don't have an account?",
      signUp: "Sign Up",
      backHome: "← Back to Home",
      errPhone: "Please enter a valid 10-digit mobile number.",
      errPassword: "Please enter your password.",
      errConnect: "Unable to connect to server. Please try again.",
    },
    HI: {
      welcome: "वापसी पर स्वागत है",
      subtitle: "अपने TrustHarvest खाते में लॉगिन करें",
      phoneLabel: "मोबाइल नंबर",
      phonePlaceholder: "10-अंकों का मोबाइल नंबर दर्ज करें",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
      loginBtn: "लॉगिन करें",
      loggingIn: "लॉगिन हो रहा है...",
      noAccount: "खाता नहीं है?",
      signUp: "साइन अप करें",
      backHome: "← होम पर वापस जाएं",
      errPhone: "कृपया एक वैध 10-अंकों का मोबाइल नंबर दर्ज करें।",
      errPassword: "कृपया अपना पासवर्ड दर्ज करें।",
      errConnect: "सर्वर से कनेक्ट करने में असमर्थ। कृपया पुनः प्रयास करें।",
    },
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 10) {
      setPhone(value);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (phone.length !== 10) {
      setError(t[lang].errPhone);
      return;
    }

    if (!password) {
      setError(t[lang].errPassword);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "FARMER") {
        navigate("/farmer/dashboard");
      } else if (data.user.role === "OWNER") {
        navigate("/owner/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error(error);
      setError(t[lang].errConnect);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* ATTRACTIVE LANGUAGE SWITCHER */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "15px" }}>
          <div style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            background: "#f8f9fa",
            border: "1px solid #e2e8f0",
            borderRadius: "20px",
            padding: "4px 12px",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.02)",
            transition: "all 0.2s ease",
          }}>
            <span style={{ fontSize: "14px", marginRight: "6px" }}>🌐</span>
            <select 
              value={lang} 
              onChange={(e) => setLang(e.target.value)}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                fontSize: "13px",
                fontWeight: "600",
                color: "#2d3748",
                cursor: "pointer",
                paddingRight: "4px"
              }}
            >
              <option value="EN">English</option>
              <option value="HI">हिन्दी</option>
            </select>
          </div>
        </div>

        <h1>{t[lang].welcome}</h1>

        <p className="auth-subtitle">
          {t[lang].subtitle}
        </p>

        {location.state?.message && (
          <div className="auth-info">
            {location.state.message}
          </div>
        )}

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>{t[lang].phoneLabel}</label>
            <input
              type="tel"
              value={phone}
              onChange={handlePhoneChange}
              placeholder={t[lang].phonePlaceholder}
              maxLength={10}
              inputMode="numeric"
            />
            <small>
              {phone.length}/10 {lang === "HI" ? "अंक" : "digits"}
            </small>
          </div>

          <div className="form-group">
            <label>{t[lang].passwordLabel}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t[lang].passwordPlaceholder}
            />
          </div>

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? t[lang].loggingIn : t[lang].loginBtn}
          </button>
        </form>

        <p className="auth-switch">
          {t[lang].noAccount}{" "}
          <Link to="/register">
            {t[lang].signUp}
          </Link>
        </p>

        <button
          className="back-home-btn"
          onClick={() => navigate("/")}
        >
          {t[lang].backHome}
        </button>
      </div>
    </div>
  );
};

export default Login;