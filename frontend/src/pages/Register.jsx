import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    role: "FARMER",
    khatoniNumber: "",
    district: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState("EN"); // "EN" or "HI"

  const t = {
    EN: {
      title: "Create Account",
      subtitle: "Join the trusted agricultural rental platform",
      nameLabel: "Full Name",
      namePlaceholder: "Enter your full name",
      phoneLabel: "Mobile Number",
      phonePlaceholder: "Enter 10-digit mobile number",
      emailLabel: "Email",
      emailOptional: "(Optional)",
      emailPlaceholder: "Enter email address",
      passwordLabel: "Password",
      passwordPlaceholder: "Create a password",
      roleLabel: "I want to",
      farmerTitle: "Rent Equipment",
      farmerSub: "I'm a Farmer",
      ownerTitle: "List Equipment",
      ownerSub: "I'm an Owner",
      khatoniLabel: "Khatoni / Land ID Number",
      khatoniPlaceholder: "Enter your Khatoni or Khasra number",
      districtLabel: "District",
      districtPlaceholder: "Enter your district name",
      submitBtn: "Create Account",
      submittingBtn: "Creating Account...",
      hasAccount: "Already have an account?",
      loginLink: "Login",
      backHome: "← Back to Home",
      errName: "Please enter your name.",
      errPhone: "Please enter a valid 10-digit mobile number.",
      errPassword: "Password must contain at least 6 characters.",
      errKhatoni: "Please enter your Khatoni/Land ID number.",
      successMsg: "Registration successful! Redirecting to login...",
      errConnect: "Unable to connect to server.",
    },
    HI: {
      title: "खाता बनाएँ",
      subtitle: "भरोसेमंद कृषि रेंटल प्लेटफ़ॉर्म से जुड़ें",
      nameLabel: "पूरा नाम",
      namePlaceholder: "अपना पूरा नाम दर्ज करें",
      phoneLabel: "मोबाइल नंबर",
      phonePlaceholder: "10-अंकों का मोबाइल नंबर दर्ज करें",
      emailLabel: "ईमेल",
      emailOptional: "(वैकल्पिक)",
      emailPlaceholder: "ईमेल पता दर्ज करें",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "एक पासवर्ड बनाएं",
      roleLabel: "मैं करना चाहता/ती हूँ",
      farmerTitle: "उपकरण किराए पर लें",
      farmerSub: "मैं एक किसान हूँ",
      ownerTitle: "उपकरण सूची दें",
      ownerSub: "मैं एक मालिक हूँ",
      khatoniLabel: "खतौनी / भूमि आईडी नंबर",
      khatoniPlaceholder: "अपनी खतौनी या खसरा नंबर दर्ज करें",
      districtLabel: "जिला",
      districtPlaceholder: "अपने जिले کا नाम दर्ज करें",
      submitBtn: "खाता बनाएँ",
      submittingBtn: "खाता बन रहा है...",
      hasAccount: "पहले से खाता है?",
      loginLink: "लॉगिन करें",
      backHome: "← होम पर वापस जाएं",
      errName: "कृपया अपना नाम दर्ज करें।",
      errPhone: "कृपया एक वैध 10-अंकों का मोबाइल नंबर दर्ज करें।",
      errPassword: "पासवर्ड में कम से कम 6 अक्षर होने चाहिए।",
      errKhatoni: "कृपया अपनी खतौनी / भूमि आईडी नंबर दर्ज करें।",
      successMsg: "पंजीकरण सफल! लॉगिन पर रीडायरेक्ट किया जा रहा है...",
      errConnect: "सर्वर से कनेक्ट करने में असमर्थ।",
    },
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const numbersOnly = value.replace(/\D/g, "");
      if (numbersOnly.length <= 10) {
        setFormData({
          ...formData,
          phone: numbersOnly,
        });
      }
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError(t[lang].errName);
      return;
    }

    if (formData.phone.length !== 10) {
      setError(t[lang].errPhone);
      return;
    }

    if (formData.password.length < 6) {
      setError(t[lang].errPassword);
      return;
    }

    // Optional validation for farmer Khatoni number if needed
    if (formData.role === "FARMER" && !formData.khatoniNumber.trim()) {
      setError(t[lang].errKhatoni);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      setSuccess(t[lang].successMsg);

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      console.error(error);
      setError(t[lang].errConnect);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        {/* LANGUAGE SWITCHER */}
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

        {/* LOGO */}
        <div className="auth-logo">
          🌱 TrustHarvest
        </div>

        {/* TITLE */}
        <h1>{t[lang].title}</h1>
        <p className="auth-subtitle">
          {t[lang].subtitle}
        </p>

        {/* ERROR */}
        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div className="auth-success">
            {success}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleRegister}>
          {/* ROLE SELECTION FIRST (So fields can adapt) */}
          <label>{t[lang].roleLabel}</label>
          <div className="role-selection" style={{ marginBottom: "15px" }}>
            <button
              type="button"
              className={formData.role === "FARMER" ? "role-option selected" : "role-option"}
              onClick={() => setFormData({ ...formData, role: "FARMER" })}
            >
              <span style={{ fontSize: "28px" }}>🌾</span>
              <strong>{t[lang].farmerTitle}</strong>
              <span>{t[lang].farmerSub}</span>
            </button>

            <button
              type="button"
              className={formData.role === "OWNER" ? "role-option selected" : "role-option"}
              onClick={() => setFormData({ ...formData, role: "OWNER" })}
            >
              <span style={{ fontSize: "28px" }}>🚜</span>
              <strong>{t[lang].ownerTitle}</strong>
              <span>{t[lang].ownerSub}</span>
            </button>
          </div>

          {/* NAME */}
          <label>{t[lang].nameLabel}</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder={t[lang].namePlaceholder}
          />

          {/* PHONE */}
          <label>{t[lang].phoneLabel}</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            maxLength={10}
            placeholder={t[lang].phonePlaceholder}
            inputMode="numeric"
          />
          <small className="input-hint">
            {formData.phone.length}/10 {lang === "HI" ? "अंक" : "digits"}
          </small>

          {/* EMAIL */}
          <label>
            {t[lang].emailLabel} <span>{t[lang].emailOptional}</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={t[lang].emailPlaceholder}
          />

          {/* PASSWORD */}
          <label>{t[lang].passwordLabel}</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder={t[lang].passwordPlaceholder}
          />

          {/* CONDITIONAL KHATONI FIELDS FOR FARMER */}
          {formData.role === "FARMER" && (
            <div style={{ background: "#f0fdf4", padding: "12px", borderRadius: "8px", border: "1px solid #bbf7d0", marginTop: "10px", marginBottom: "10px" }}>
              <label style={{ color: "#166534", fontWeight: "600" }}>{t[lang].khatoniLabel} *</label>
              <input
                type="text"
                name="khatoniNumber"
                value={formData.khatoniNumber}
                onChange={handleChange}
                placeholder={t[lang].khatoniPlaceholder}
                style={{ marginBottom: "10px" }}
              />

              <label style={{ color: "#166534", fontWeight: "600" }}>{t[lang].districtLabel}</label>
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                placeholder={t[lang].districtPlaceholder}
              />
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? t[lang].submittingBtn : t[lang].submitBtn}
          </button>
        </form>

        {/* LOGIN */}
        <div className="auth-switch">
          {t[lang].hasAccount}{" "}
          <Link to="/login">
            {t[lang].loginLink}
          </Link>
        </div>

        {/* HOME */}
        <Link
          to="/"
          className="back-home"
        >
          {t[lang].backHome}
        </Link>
      </div>
    </div>
  );
}

export default Register;