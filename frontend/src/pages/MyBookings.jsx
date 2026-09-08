import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookingHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { state: { message: "Please login to view your booking history." } });
        return;
      }

      const response = await axios.get("http://localhost:5000/api/bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data && response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (err) {
      console.error("Error fetching payment history:", err);
      setError("Failed to load past payments and bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingHistory();
  }, [navigate]);

  // HANDLE COMPLETE RENTAL
  const handleMarkComplete = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");
      
      const response = await axios.put(
        `http://localhost:5000/api/bookings/${bookingId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setBookings((prevBookings) =>
          prevBookings.map((item) =>
            item._id === bookingId ? { ...item, status: "completed" } : item
          )
        );
        alert("Rental marked as completed successfully! ✓");
      }
    } catch (err) {
      console.error("Error updating booking status:", err);
      alert(err.response?.data?.message || "Failed to mark as completed. Please try again.");
    }
  };

  // DOWNLOAD RECEIPT / INVOICE FUNCTION
  const handleDownloadReceipt = (item) => {
    const eq = item.equipment || {};
    const receiptWindow = window.open("", "_blank");
    receiptWindow.document.write(`
      <html>
        <head>
          <title>Receipt - TXN-${item._id.toString().slice(-8).toUpperCase()}</title>
          <style>
            body { font-family: sans-serif; padding: 30px; color: #333; }
            .receipt-box { max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 30px; border-radius: 10px; background: #fff; }
            h2 { color: #2e6b45; text-align: center; }
            .details { margin: 20px 0; font-size: 14px; line-height: 1.6; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #777; }
          </style>
        </head>
        <body>
          <div class="receipt-box">
            <h2>🌾 TrustHarvest - Rental Receipt</h2>
            <hr/>
            <div class="details">
              <p><strong>Transaction ID:</strong> TXN-${item._id.toString().slice(-8).toUpperCase()}</p>
              <p><strong>Equipment Name:</strong> ${eq.name || "Agricultural Machinery"}</p>
              <p><strong>Category:</strong> ${eq.category || "Equipment"}</p>
              <p><strong>Rental Period:</strong> ${item.startDate} to ${item.endDate}</p>
              <p><strong>Payment Method:</strong> ${item.paymentMethod || "ONLINE"}</p>
              <p><strong>Payment Status:</strong> ${item.paymentStatus || "PAID"}</p>
              <h3>Total Amount Paid: ₹ ${item.totalAmount?.toLocaleString()}</h3>
              <p style="font-size: 11px; color: #d9534f; margin-top: 15px;">* Note: Terms, conditions & dynamic fine policy (10% to 70% based on equipment damage severity) were accepted during payment checkout.</p>
            </div>
            <div class="footer">
              <p>Thank you for using TrustHarvest! This is a system-generated receipt.</p>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    receiptWindow.document.close();
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "60px", fontFamily: "sans-serif" }}>
        <h2>Loading your payment & booking history...</h2>
      </div>
    );
  }

  return (
    <div style={{ background: "#f8f9fa", minHeight: "100vh", padding: "30px 20px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px" }}>
          <div>
            <h1 style={{ margin: "0 0 5px 0", color: "#222" }}>🌾 My Payment & Booking History</h1>
            <p style={{ margin: 0, color: "#666" }}>View all your past equipment rentals and secure payment records.</p>
          </div>
          <button 
            onClick={() => navigate("/equipment")} 
            style={{ padding: "10px 18px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}
          >
            + Book New Equipment
          </button>
        </div>

        {error && (
          <div style={{ background: "#f8d7da", color: "#721c24", padding: "12px", borderRadius: "8px", marginBottom: "20px", border: "1px solid #f5c6cb" }}>
            {error}
          </div>
        )}

        {/* Bookings & Payments List */}
        <div style={{ background: "#fff", padding: "25px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 20px 0", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>
            Rentals & Bookings List ({bookings.length})
          </h3>

          {bookings.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
              <p style={{ fontSize: "16px", marginBottom: "15px" }}>You haven't made any bookings or payments yet.</p>
              <button 
                onClick={() => navigate("/equipment")} 
                style={{ padding: "8px 16px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
              >
                Browse Equipment
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              {bookings.map((item) => {
                const eq = item.equipment || {};
                const locationText = typeof eq.location === "object" 
                  ? `${eq.location.city || ""}, ${eq.location.state || ""}` 
                  : (eq.location || "Location unavailable");

                const currentStatus = item.status ? item.status.toLowerCase() : "confirmed";
                const isCompleted = currentStatus === "completed" || currentStatus === "complete";

                return (
                  <div 
                    key={item._id} 
                    style={{ 
                      display: "flex", 
                      justifyContent: "space-between", 
                      alignItems: "center", 
                      padding: "18px", 
                      border: "1px solid #e2e8f0", 
                      borderRadius: "10px", 
                      background: isCompleted ? "#f1f3f5" : "#fafafa" 
                    }}
                  >
                    <div>
                      <span style={{ background: "#e1f0e5", color: "#2e6b45", padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold" }}>
                        {eq.category || "EQUIPMENT"}
                      </span>
                      <h4 style={{ margin: "8px 0 4px 0", fontSize: "18px", color: "#222" }}>
                        {eq.name || "Agricultural Machinery"}
                      </h4>
                      <p style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#555" }}>
                        📍 Location: <strong>{locationText}</strong>
                      </p>
                      <p style={{ margin: "0 0 5px 0", fontSize: "13px", color: "#555" }}>
                        📅 Rental Period: <strong>{item.startDate}</strong> to <strong>{item.endDate}</strong>
                      </p>
                      <p style={{ margin: 0, fontSize: "12px", color: "#777" }}>
                        Payment via: <strong>{item.paymentMethod}</strong> | Booked on: {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
                      <div style={{ fontSize: "18px", fontWeight: "bold", color: "#2e6b45" }}>
                        ₹ {item.totalAmount?.toLocaleString()}
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <span style={{ background: "#d4edda", color: "#155724", padding: "3px 10px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                          {item.paymentStatus || "PAID"}
                        </span>
                        <span style={{ 
                          background: isCompleted ? "#d1ecf1" : "#eef7f0", 
                          color: isCompleted ? "#0c5460" : "#2e6b45", 
                          padding: "3px 10px", 
                          borderRadius: "12px", 
                          fontSize: "11px", 
                          fontWeight: "bold" 
                        }}>
                          {currentStatus.toUpperCase()}
                        </span>
                      </div>

                      {/* Download Receipt Button */}
                      <button
                        onClick={() => handleDownloadReceipt(item)}
                        style={{
                          padding: "6px 12px",
                          background: "#0c5460",
                          color: "#fff",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: "bold",
                          marginTop: "4px"
                        }}
                      >
                        📥 Download Receipt
                      </button>

                      {/* Complete Rental Button */}
                      {!isCompleted ? (
                        <button
                          onClick={() => handleMarkComplete(item._id)}
                          style={{
                            padding: "6px 12px",
                            background: "#2e6b45",
                            color: "#fff",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: "bold"
                          }}
                        >
                          ✓ Complete Rental
                        </button>
                      ) : (
                        <span style={{ fontSize: "11px", color: "#6c757d", fontStyle: "italic" }}>
                          ✓ Rental Completed
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default MyBookings;