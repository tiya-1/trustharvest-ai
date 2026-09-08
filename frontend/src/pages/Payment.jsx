import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [bookingData, setBookingData] = useState(
    location.state?.bookingDetails || null
  );
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Terms & Conditions and Fine Policy States
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [damageTier, setDamageTier] = useState("MINOR"); // MINOR, MODERATE, SEVERE

  // Card details state
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  // UPI details state
  const [upiId, setUpiId] = useState("");

  useEffect(() => {
    if (!bookingData) {
      const saved = localStorage.getItem("currentBooking");
      if (saved) {
        setBookingData(JSON.parse(saved));
      }
    }
  }, [bookingData]);

  if (!bookingData) {
    return (
      <div style={{ textAlign: "center", padding: "60px", fontFamily: "sans-serif" }}>
        <h2>No booking details found.</h2>
        <p style={{ color: "#666", marginBottom: "20px" }}>Please select an equipment to book first.</p>
        <button 
          onClick={() => navigate("/equipment")} 
          style={{ padding: "10px 20px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}
        >
          Browse Equipment
        </button>
      </div>
    );
  }

  const handlePayment = async () => {
    // Check if terms & conditions are accepted
    if (!termsAccepted) {
      alert("Please read and accept the Rental Terms, Conditions, and Fine Policy to proceed.");
      return;
    }

    if (paymentMethod === "card") {
      if (!cardDetails.cardNumber || !cardDetails.expiry || !cardDetails.cvv) {
        alert("Please fill in all card details (Card Number, Expiry Date, CVV).");
        return;
      }

      // 1. Strict 3-Digit CVV Check
      if (!/^\d{3}$/.test(cardDetails.cvv)) {
        alert("CVV must be exactly 3 digits.");
        return;
      }

      // 2. Expiry Date Format Check (MM/YY)
      const expiryRegex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
      if (!expiryRegex.test(cardDetails.expiry)) {
        alert("Please enter a valid expiry date in MM/YY format.");
        return;
      }

      const [monthStr, yearStr] = cardDetails.expiry.split("/");
      const month = parseInt(monthStr, 10);
      const year = parseInt("20" + yearStr, 10);

      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        alert("Your card has expired. Please use a valid card with a future expiry date.");
        return;
      }

    } else if (paymentMethod === "upi" && !upiId) {
      alert("Please enter your UPI ID.");
      return;
    }

    setLoading(true);
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("token");
      const eqId = bookingData.equipment?._id || bookingData.equipment?.id;

      const payload = {
        equipmentId: eqId,
        startDate: bookingData.startDate,
        endDate: bookingData.endDate,
        totalAmount: bookingData.totalAmount,
        paymentMethod: paymentMethod.toUpperCase(),
      };

      const response = await axios.post("http://localhost:5000/api/bookings", payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data && response.data.success) {
        setSuccessMessage("🎉 Payment Successful! Booking confirmed & saved to database.");
        
        setTimeout(() => {
          navigate("/my-bookings");
        }, 1500);
      }
    } catch (error) {
      console.error("Payment & booking error:", error);
      alert(error.response?.data?.message || "Payment failed. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const eq = bookingData.equipment || {};

  const locationText = typeof eq.location === "object" && eq.location !== null
    ? `${eq.location.city || ""}, ${eq.location.state || ""}`
    : (eq.location || "Location available");

  return (
    <div style={{ background: "#f8f9fa", minHeight: "100vh", padding: "30px 20px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        
        <button 
          onClick={() => navigate(-1)} 
          style={{ background: "none", border: "none", color: "#2e6b45", fontWeight: "bold", fontSize: "16px", cursor: "pointer", marginBottom: "20px" }}
        >
          ← Back
        </button>

        {successMessage && (
          <div style={{ background: "#d4edda", color: "#155724", padding: "15px 20px", borderRadius: "8px", marginBottom: "20px", fontWeight: "bold", border: "1px solid #c3e6cb", textAlign: "center" }}>
            {successMessage}
          </div>
        )}

        <div style={{ background: "#fff", padding: "20px 25px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", marginBottom: "25px" }}>
          <h1 style={{ margin: "0 0 5px 0", color: "#222" }}>💳 Payment Checkout</h1>
          <p style={{ margin: 0, color: "#666" }}>Review your equipment booking details and complete the secure payment.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "25px" }}>
          
          {/* Booking Summary Box */}
          <div style={{ background: "#fff", padding: "25px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
              <h3 style={{ margin: 0 }}>Booking Summary</h3>
              <span style={{ background: "#eef7f0", color: "#2e6b45", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold" }}>🔒 Secure</span>
            </div>

            <div style={{ display: "flex", gap: "15px", alignItems: "center", marginBottom: "20px", paddingBottom: "15px", borderBottom: "1px solid #eee" }}>
              <div style={{ width: "90px", height: "70px", background: "#f1f1f1", borderRadius: "8px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {eq.images?.[0] ? <img src={eq.images[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "28px" }}>🚜</span>}
              </div>
              <div>
                <span style={{ background: "#e1f0e5", color: "#2e6b45", padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold" }}>{eq.category || "EQUIPMENT"}</span>
                <h4 style={{ margin: "5px 0 3px 0", fontSize: "16px" }}>{eq.name || "Agricultural Equipment"}</h4>
                <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>📍 {locationText}</p>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", color: "#555", fontSize: "14px" }}>
              <span>Start Date:</span>
              <strong>{bookingData.startDate}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", color: "#555", fontSize: "14px" }}>
              <span>End Date:</span>
              <strong>{bookingData.endDate}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px", color: "#555", fontSize: "14px" }}>
              <span>Total Duration:</span>
              <strong>Rental Period</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "15px", borderTop: "1px solid #eee", fontSize: "18px", color: "#2e6b45" }}>
              <span>Total Amount:</span>
              <strong>₹ {bookingData.totalAmount?.toLocaleString()}</strong>
            </div>
          </div>

          {/* Payment Options & Terms */}
          <div style={{ background: "#fff", padding: "25px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <h3 style={{ margin: "0 0 20px 0" }}>Select Payment Method</h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: paymentMethod === "upi" ? "2px solid #2e6b45" : "1px solid #ddd", borderRadius: "8px", cursor: "pointer", background: paymentMethod === "upi" ? "#f4fbf6" : "#fff" }}>
                  <input type="radio" name="payMethod" checked={paymentMethod === "upi"} onChange={() => setPaymentMethod("upi")} />
                  <span>📱 UPI / Google Pay / PhonePe</span>
                </label>

                <label style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px", border: paymentMethod === "card" ? "2px solid #2e6b45" : "1px solid #ddd", borderRadius: "8px", cursor: "pointer", background: paymentMethod === "card" ? "#f4fbf6" : "#fff" }}>
                  <input type="radio" name="payMethod" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />
                  <span>💳 Credit / Debit Card</span>
                </label>
              </div>

              {paymentMethod === "upi" && (
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", fontSize: "12px", marginBottom: "5px", fontWeight: "bold", color: "#444" }}>Enter UPI ID</label>
                  <input 
                    type="text" 
                    placeholder="username@okhdfcbank" 
                    value={upiId} 
                    onChange={(e) => setUpiId(e.target.value)}
                    style={{ width: "100%", padding: "10px", border: "1px solid #ccc", borderRadius: "6px", boxSizing: "border-box" }}
                  />
                </div>
              )}

              {paymentMethod === "card" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", marginBottom: "3px", fontWeight: "bold", color: "#444" }}>Card Number</label>
                    <input 
                      type="text" 
                      placeholder="4444 4444 4444 4444" 
                      maxLength="19"
                      value={cardDetails.cardNumber} 
                      onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                      style={{ width: "100%", padding: "9px", border: "1px solid #ccc", borderRadius: "6px", boxSizing: "border-box" }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", marginBottom: "3px", fontWeight: "bold", color: "#444" }}>Expiry Date</label>
                      <input 
                        type="text" 
                        placeholder="MM/YY" 
                        maxLength="5"
                        value={cardDetails.expiry} 
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        style={{ width: "100%", padding: "9px", border: "1px solid #ccc", borderRadius: "6px", boxSizing: "border-box" }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", marginBottom: "3px", fontWeight: "bold", color: "#444" }}>CVV</label>
                      <input 
                        type="password" 
                        placeholder="123" 
                        maxLength="3"
                        value={cardDetails.cvv} 
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "");
                          if (val.length <= 3) {
                            setCardDetails({ ...cardDetails, cvv: val });
                          }
                        }}
                        style={{ width: "100%", padding: "9px", border: "1px solid #ccc", borderRadius: "6px", boxSizing: "border-box" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Terms & Conditions Checkbox Box */}
              <div style={{ background: "#fdf8e2", padding: "12px", borderRadius: "8px", border: "1px solid #f3e1a9", marginBottom: "15px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", cursor: "pointer", fontWeight: "bold" }}>
                    <input 
                      type="checkbox" 
                      checked={termsAccepted} 
                      onChange={(e) => setTermsAccepted(e.target.checked)} 
                      style={{ width: "15px", height: "15px" }}
                    />
                    I agree to Terms & Fine Policy
                  </label>
                  <button 
                    type="button" 
                    onClick={() => setShowTermsModal(true)}
                    style={{ background: "none", border: "none", color: "#2e6b45", textDecoration: "underline", cursor: "pointer", fontSize: "12px", fontWeight: "bold" }}
                  >
                    View Terms
                  </button>
                </div>
              </div>
            </div>

            <button 
              onClick={handlePayment} 
              disabled={loading}
              style={{ width: "100%", padding: "14px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "8px", fontWeight: "bold", fontSize: "16px", cursor: "pointer", marginTop: "10px" }}
            >
              {loading ? "Processing Secure Payment..." : `Pay ₹ ${bookingData.totalAmount?.toLocaleString()}`}
            </button>
          </div>

        </div>
      </div>

      {/* Terms Modal Popup */}
      {showTermsModal && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "25px", borderRadius: "10px", maxWidth: "450px", width: "90%", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
            <h3 style={{ color: "#d9534f", margin: "0 0 10px 0" }}>⚠️ Equipment Damage & Fine Policy</h3>
            <div style={{ fontSize: "12px", color: "#555", maxHeight: "200px", overflowY: "auto", marginBottom: "15px", lineHeight: "1.5" }}>
              <p>1. Equipment must be returned in proper working condition.</p>
              <p>2. If any breakdown or part damage occurs due to negligence, a dynamic fine percentage will apply based on the severity:</p>
              <ul>
                <li><strong>Minor Damage / Scratches:</strong> 10% fine of equipment value.</li>
                <li><strong>Moderate Breakdown / Part Fix:</strong> 30% fine.</li>
                <li><strong>Severe Damage / Total Loss:</strong> Up to 70% fine.</li>
              </ul>
              <p>3. By paying, you authorize TrustHarvest to levy these fines if equipment is damaged.</p>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ fontSize: "12px", fontWeight: "bold", display: "block", marginBottom: "5px" }}>Simulate / Preview Fine Tier:</label>
              <select 
                value={damageTier} 
                onChange={(e) => setDamageTier(e.target.value)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "12px" }}
              >
                <option value="MINOR">Minor Damage (10% Fine - ₹{ (bookingData.totalAmount * 10) / 100 })</option>
                <option value="MODERATE">Moderate Damage (30% Fine - ₹{ (bookingData.totalAmount * 30) / 100 })</option>
                <option value="SEVERE">Severe Damage (70% Fine - ₹{ (bookingData.totalAmount * 70) / 100 })</option>
              </select>
            </div>

            <button 
              onClick={() => { setTermsAccepted(true); setShowTermsModal(false); }}
              style={{ width: "100%", padding: "10px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" }}
            >
              I Understand & Accept
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment;