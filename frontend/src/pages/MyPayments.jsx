import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const MyPayments = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login", { state: { message: "Please login to view your payment history." } });
          return;
        }

        // Database se payment records fetch karna (bookings api se hi data mil raha hai)
        const response = await axios.get("http://localhost:5000/api/bookings", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data && response.data.success) {
          setPayments(response.data.bookings);
        }
      } catch (err) {
        console.error("Error fetching payment history:", err);
        setError("Failed to load payment transactions.");
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [navigate]);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "60px", fontFamily: "sans-serif" }}>
        <h2>Loading your payment history...</h2>
      </div>
    );
  }

  return (
    <div style={{ background: "#f8f9fa", minHeight: "100vh", padding: "30px 20px", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px" }}>
          <div>
            <h1 style={{ margin: "0 0 5px 0", color: "#222" }}>💳 My Payment Transactions</h1>
            <p style={{ margin: 0, color: "#666" }}>View all your successful payments and secure transaction receipts.</p>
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

        {/* Payments List Box */}
        <div style={{ background: "#fff", padding: "25px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 20px 0", borderBottom: "1px solid #eee", paddingBottom: "10px" }}>
            Transaction History ({payments.length})
          </h3>

          {payments.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
              <p style={{ fontSize: "16px", marginBottom: "15px" }}>No payment transactions found.</p>
              <button 
                onClick={() => navigate("/equipment")} 
                style={{ padding: "8px 16px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" }}
              >
                Browse Equipment
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
              {payments.map((item) => {
                const eq = item.equipment || {};
                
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
                      background: "#fafafa" 
                    }}
                  >
                    <div>
                      <span style={{ background: "#eef7f0", color: "#2e6b45", padding: "2px 8px", borderRadius: "4px", fontSize: "11px", fontWeight: "bold" }}>
                        TXN ID: TXN-{item._id.toString().slice(-8).toUpperCase()}
                      </span>
                      <h4 style={{ margin: "8px 0 4px 0", fontSize: "17px", color: "#222" }}>
                        Equipment: {eq.name || "Agricultural Machinery"}
                      </h4>
                      <p style={{ margin: "0 0 4px 0", fontSize: "13px", color: "#555" }}>
                        Payment Mode: <strong>{item.paymentMethod || "ONLINE"}</strong>
                      </p>
                      <p style={{ margin: 0, fontSize: "12px", color: "#777" }}>
                        Paid on: {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "18px", fontWeight: "bold", color: "#2e6b45", marginBottom: "5px" }}>
                        ₹ {item.totalAmount?.toLocaleString()}
                      </div>
                      <span style={{ background: "#d4edda", color: "#155724", padding: "4px 12px", borderRadius: "12px", fontSize: "11px", fontWeight: "bold" }}>
                        {item.paymentStatus || "PAID"}
                      </span>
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

export default MyPayments;