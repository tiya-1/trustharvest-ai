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
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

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
      setError("Please enter your name.");
      return;
    }

    if (formData.phone.length !== 10) {
      setError(
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    if (formData.password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || "Registration failed."
        );
        return;
      }

      setSuccess(
        "Registration successful! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      console.error(error);

      setError(
        "Unable to connect to server."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card register-card">

        {/* LOGO */}

        <div className="auth-logo">
          🌱 TrustHarvest
        </div>


        {/* TITLE */}

        <h1>
          Create Account
        </h1>

        <p className="auth-subtitle">
          Join the trusted agricultural rental platform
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

          {/* NAME */}

          <label>
            Full Name
          </label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
          />


          {/* PHONE */}

          <label>
            Mobile Number
          </label>

          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            maxLength={10}
            placeholder="Enter 10-digit mobile number"
            inputMode="numeric"
          />

          <small className="input-hint">
            {formData.phone.length}/10 digits
          </small>


          {/* EMAIL */}

          <label>
            Email <span>(Optional)</span>
          </label>

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
          />


          {/* PASSWORD */}

          <label>
            Password
          </label>

          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create a password"
          />


          {/* ROLE */}

          <label>
            I want to
          </label>

          <div className="role-selection">

            {/* FARMER */}

            <button
              type="button"
              className={
                formData.role === "FARMER"
                  ? "role-option selected"
                  : "role-option"
              }
              onClick={() =>
                setFormData({
                  ...formData,
                  role: "FARMER",
                })
              }
            >
              <span style={{ fontSize: "28px" }}>
                🌾
              </span>

              <strong>
                Rent Equipment
              </strong>

              <span>
                I'm a Farmer
              </span>
            </button>


            {/* OWNER */}

            <button
              type="button"
              className={
                formData.role === "OWNER"
                  ? "role-option selected"
                  : "role-option"
              }
              onClick={() =>
                setFormData({
                  ...formData,
                  role: "OWNER",
                })
              }
            >
              <span style={{ fontSize: "28px" }}>
                🚜
              </span>

              <strong>
                List Equipment
              </strong>

              <span>
                I'm an Owner
              </span>
            </button>

          </div>


          {/* SUBMIT */}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>


        {/* LOGIN */}

        <div className="auth-switch">

          Already have an account?{" "}

          <Link to="/login">
            Login
          </Link>

        </div>


        {/* HOME */}

        <Link
          to="/"
          className="back-home"
        >
          ← Back to Home
        </Link>

      </div>

    </div>
  );
}

export default Register;