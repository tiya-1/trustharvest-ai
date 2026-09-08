const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const recommendationRoutes = require("./routes/recommendation.routes");
const equipmentRoutes = require("./routes/equipment.routes");
const bookingRoutes = require("./routes/booking.routes");
const messageRoutes = require('./routes/message.routes');

const app = express();


// CORS - allow React frontend
app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true
    })
);


// Parse JSON request body
app.use(express.json());


// ================================
// ROUTES
// ================================

app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use(
    "/api/recommendations",
    recommendationRoutes
);

app.use(
    "/api/equipment",
    equipmentRoutes
);
app.use("/api/bookings", bookingRoutes);
app.use('/api/messages', messageRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("TrustHarvest API is running");
});


module.exports = app;