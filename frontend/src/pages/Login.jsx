import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePhoneChange = (e) => {
    // Only numbers
    const value = e.target.value.replace(/\D/g, "");

    // Maximum 10 digits
    if (value.length <= 10) {
      setPhone(value);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    // Validate phone
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phone,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      // Save login information
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect according to role
      if (data.user.role === "FARMER") {
        navigate("/farmer/dashboard");
      } else if (data.user.role === "OWNER") {
        navigate("/owner/dashboard");
      } else {
        navigate("/");
      }

    } catch (error) {
      console.error(error);
      setError(
        "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1>Welcome Back</h1>

        <p className="auth-subtitle">
          Login to your TrustHarvest account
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

          {/* PHONE */}

          <div className="form-group">

            <label>
              Mobile Number
            </label>

            <input
              type="tel"
              value={phone}
              onChange={handlePhoneChange}
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              inputMode="numeric"
            />

            <small>
              {phone.length}/10 digits
            </small>

          </div>

          {/* PASSWORD */}

          <div className="form-group">

            <label>
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Enter your password"
            />

          </div>

          {/* LOGIN */}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {/* REGISTER */}

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">
            Sign Up
          </Link>
        </p>

        <button
          className="back-home-btn"
          onClick={() => navigate("/")}
        >
          ← Back to Home
        </button>

      </div>

    </div>
  );
};

export default Login;