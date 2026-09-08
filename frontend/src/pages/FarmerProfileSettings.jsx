import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/FarmerProfileSettings.css";

const FarmerProfileSettings = () => {
  const navigate = useNavigate();

  // =========================
  // PROFILE STATE
  // =========================

  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    email: "",
    role: "FARMER",
    profileImage: "",
    location: {
      city: "",
      state: "",
    },
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================
  // PASSWORD STATE
  // =========================

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [changingPassword, setChangingPassword] =
    useState(false);

  const [passwordMessage, setPasswordMessage] =
    useState("");

  const [passwordError, setPasswordError] =
    useState("");

  // =========================
  // GET PROFILE
  // =========================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const token =
          localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/users/profile",
          {
            method: "GET",

            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        // =========================
        // INVALID TOKEN
        // =========================

        if (response.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login", {
            state: {
              message:
                "Your session has expired. Please login again.",
            },
          });

          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to fetch profile"
          );
        }

        // =========================
        // SET PROFILE
        // =========================

        setProfile({
          name: data.user.name || "",
          phone: data.user.phone || "",
          email: data.user.email || "",
          role: data.user.role || "FARMER",
          profileImage:
            data.user.profileImage || "",

          location: {
            city:
              data.user.location?.city || "",

            state:
              data.user.location?.state || "",
          },
        });

      } catch (error) {
        console.error(
          "Profile fetch error:",
          error
        );

        setError(
          error.message ||
            "Unable to load profile"
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // =========================
  // PROFILE INPUT
  // =========================

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================
  // LOCATION INPUT
  // =========================

  const handleLocationChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,

      location: {
        ...previous.location,
        [name]: value,
      },
    }));
  };

  // =========================
  // UPDATE PROFILE
  // =========================

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const token =
        localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/users/profile",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            name: profile.name.trim(),

            // Empty email is sent as empty string.
            // Backend converts it to undefined.
            email: profile.email.trim(),

            profileImage:
              profile.profileImage.trim(),

            location: {
              city:
                profile.location.city.trim(),

              state:
                profile.location.state.trim(),
            },
          }),
        }
      );

      const data = await response.json();

      // =========================
      // INVALID TOKEN
      // =========================

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", {
          state: {
            message:
              "Your session has expired. Please login again.",
          },
        });

        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update profile"
        );
      }

      // =========================
      // SUCCESS
      // =========================

      setMessage(
        "Profile updated successfully!"
      );

      setProfile((previous) => ({
        ...previous,

        name: data.user.name || "",
        phone: data.user.phone || "",
        email: data.user.email || "",
        role: data.user.role || "FARMER",
        profileImage:
          data.user.profileImage || "",

        location: {
          city:
            data.user.location?.city || "",

          state:
            data.user.location?.state || "",
        },
      }));

      // =========================
      // UPDATE LOCAL STORAGE
      // =========================

      const oldUser = JSON.parse(
        localStorage.getItem("user") ||
          "null"
      );

      if (oldUser) {
        const updatedUser = {
          ...oldUser,

          id:
            data.user._id ||
            data.user.id ||
            oldUser.id,

          name: data.user.name,
          phone: data.user.phone,
          email: data.user.email || "",
          role: data.user.role,
          profileImage:
            data.user.profileImage || "",

          location:
            data.user.location || {
              city: "",
              state: "",
            },
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );
      }

    } catch (error) {
      console.error(
        "Update profile error:",
        error
      );

      setError(
        error.message ||
          "Failed to update profile"
      );

    } finally {
      setSaving(false);
    }
  };

  // =========================
  // PASSWORD INPUT
  // =========================

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================
  // CHANGE PASSWORD
  // =========================

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    // =========================
    // CONFIRM PASSWORD
    // =========================

    if (
      passwordData.newPassword !==
      passwordData.confirmPassword
    ) {
      setPasswordError(
        "New passwords do not match"
      );

      return;
    }

    // =========================
    // PASSWORD LENGTH
    // =========================

    if (
      passwordData.newPassword.length < 6
    ) {
      setPasswordError(
        "New password must be at least 6 characters"
      );

      return;
    }

    try {
      setChangingPassword(true);

      const token =
        localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/users/profile/change-password",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            currentPassword:
              passwordData.currentPassword,

            newPassword:
              passwordData.newPassword,
          }),
        }
      );

      const data = await response.json();

      // =========================
      // INVALID TOKEN
      // =========================

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", {
          state: {
            message:
              "Your session has expired. Please login again.",
          },
        });

        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to change password"
        );
      }

      // =========================
      // SUCCESS
      // =========================

      setPasswordMessage(
        "Password changed successfully!"
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error) {
      console.error(
        "Change password error:",
        error
      );

      setPasswordError(
        error.message ||
          "Failed to change password"
      );

    } finally {
      setChangingPassword(false);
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
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="profile-loading">

        <div className="profile-spinner">
          ⏳
        </div>

        <h2>
          Loading your profile...
        </h2>

      </div>
    );
  }

  // =========================
  // RENDER
  // =========================

  return (
    <div className="profile-settings-page">

      {/* =========================
          HEADER
      ========================= */}

      <header className="profile-header">

        <div>

          <h1>
            Profile Settings
          </h1>

          <p>
            Manage your TrustHarvest
            farmer profile
          </p>

        </div>

        <button
          className="profile-back-btn"
          onClick={() =>
            navigate("/farmer-dashboard")
          }
        >
          ← Back to Dashboard
        </button>

      </header>

      {/* =========================
          ERROR
      ========================= */}

      {error && (
        <div className="profile-error">
          {error}
        </div>
      )}

      {/* =========================
          SUCCESS
      ========================= */}

      {message && (
        <div className="profile-success">
          ✓ {message}
        </div>
      )}

      <div className="profile-content">

        {/* =========================
            PROFILE CARD
        ========================= */}

        <section className="profile-card">

          <div className="profile-card-header">

            <div>

              <h2>
                Personal Information
              </h2>

              <p>
                Update your personal
                information
              </p>

            </div>

          </div>

          <form
            onSubmit={handleSaveProfile}
          >

            {/* PROFILE IMAGE */}

            <div className="profile-avatar-section">

              <div className="large-profile-avatar">

                {profile.profileImage ? (

                  <img
                    src={
                      profile.profileImage
                    }
                    alt="Profile"
                  />

                ) : (

                  <span>
                    {profile.name
                      ? profile.name
                          .charAt(0)
                          .toUpperCase()
                      : "F"}
                  </span>

                )}

              </div>

              <div>

                <h3>
                  Profile Photo
                </h3>

                <p>
                  Add an image URL for
                  your profile photo.
                </p>

              </div>

            </div>

            {/* FORM GRID */}

            <div className="profile-form-grid">

              {/* NAME */}

              <div className="form-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={
                    handleProfileChange
                  }
                  placeholder="Enter your name"
                  required
                />

              </div>

              {/* PHONE */}

              <div className="form-group">

                <label>
                  Phone Number
                </label>

                <input
                  type="text"
                  value={profile.phone}
                  disabled
                />

                <small>
                  Phone number cannot
                  be changed.
                </small>

              </div>

              {/* EMAIL */}

              <div className="form-group">

                <label>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={
                    handleProfileChange
                  }
                  placeholder="Enter your email"
                />

              </div>

              {/* ROLE */}

              <div className="form-group">

                <label>
                  Account Type
                </label>

                <input
                  type="text"
                  value={
                    profile.role === "FARMER"
                      ? "Farmer"
                      : profile.role
                  }
                  disabled
                />

              </div>

              {/* CITY */}

              <div className="form-group">

                <label>
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  value={
                    profile.location.city
                  }
                  onChange={
                    handleLocationChange
                  }
                  placeholder="Enter city"
                />

              </div>

              {/* STATE */}

              <div className="form-group">

                <label>
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  value={
                    profile.location.state
                  }
                  onChange={
                    handleLocationChange
                  }
                  placeholder="Enter state"
                />

              </div>

              {/* PROFILE IMAGE */}

              <div className="form-group full-width">

                <label>
                  Profile Image URL
                </label>

                <input
                  type="url"
                  name="profileImage"
                  value={
                    profile.profileImage
                  }
                  onChange={
                    handleProfileChange
                  }
                  placeholder="https://example.com/photo.jpg"
                />

              </div>

            </div>

            {/* SAVE */}

            <div className="profile-form-actions">

              <button
                type="submit"
                className="save-profile-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>

            </div>

          </form>

        </section>

        {/* =========================
            PASSWORD CARD
        ========================= */}

        <section className="profile-card password-card">

          <div className="profile-card-header">

            <div>

              <h2>
                🔐 Change Password
              </h2>

              <p>
                Keep your account secure
                with a strong password.
              </p>

            </div>

          </div>

          {passwordError && (
            <div className="profile-error">
              {passwordError}
            </div>
          )}

          {passwordMessage && (
            <div className="profile-success">
              ✓ {passwordMessage}
            </div>
          )}

          <form
            onSubmit={
              handleChangePassword
            }
          >

            <div className="password-form">

              {/* CURRENT PASSWORD */}

              <div className="form-group">

                <label>
                  Current Password
                </label>

                <input
                  type="password"
                  name="currentPassword"
                  value={
                    passwordData.currentPassword
                  }
                  onChange={
                    handlePasswordChange
                  }
                  placeholder="Enter current password"
                  required
                />

              </div>

              {/* NEW PASSWORD */}

              <div className="form-group">

                <label>
                  New Password
                </label>

                <input
                  type="password"
                  name="newPassword"
                  value={
                    passwordData.newPassword
                  }
                  onChange={
                    handlePasswordChange
                  }
                  placeholder="Enter new password"
                  required
                />

              </div>

              {/* CONFIRM PASSWORD */}

              <div className="form-group">

                <label>
                  Confirm New Password
                </label>

                <input
                  type="password"
                  name="confirmPassword"
                  value={
                    passwordData.confirmPassword
                  }
                  onChange={
                    handlePasswordChange
                  }
                  placeholder="Confirm new password"
                  required
                />

              </div>

            </div>

            <div className="profile-form-actions">

              <button
                type="submit"
                className="change-password-btn"
                disabled={
                  changingPassword
                }
              >
                {changingPassword
                  ? "Changing..."
                  : "Change Password"}
              </button>

            </div>

          </form>

        </section>

        {/* =========================
            ACCOUNT CARD
        ========================= */}

        <section className="profile-card account-card">

          <div>

            <h2>
              Account
            </h2>

            <p>
              Manage your TrustHarvest
              account.
            </p>

          </div>

          <button
            className="logout-profile-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

        </section>

      </div>

    </div>
  );
};

export default FarmerProfileSettings;