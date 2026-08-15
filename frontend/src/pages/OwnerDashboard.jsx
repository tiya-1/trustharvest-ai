import { useNavigate } from "react-router-dom";

const OwnerDashboard = () => {
    const navigate = useNavigate();

    const user = JSON.parse(
        localStorage.getItem("user")
    );

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    return (
        <div className="dashboard-page">

            <header className="dashboard-navbar">

                <div className="dashboard-logo">
                    🌱 TrustHarvest
                </div>

                <div className="dashboard-user">

                    <span>
                        Welcome, {user?.name || "Owner"}
                    </span>

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                </div>

            </header>


            <main className="dashboard-container">

                <div className="dashboard-heading">

                    <div>
                        <h1>Owner Dashboard</h1>

                        <p>
                            Manage your agricultural equipment
                            and rental bookings.
                        </p>
                    </div>

                </div>


                <div className="dashboard-cards">

                    <div className="dashboard-card">

                        <div className="dashboard-card-icon">
                            ➕
                        </div>

                        <h2>List Equipment</h2>

                        <p>
                            Add your agricultural equipment
                            and make it available for rent.
                        </p>

                        <button>
                            List Equipment
                        </button>

                    </div>


                    <div className="dashboard-card">

                        <div className="dashboard-card-icon">
                            🚜
                        </div>

                        <h2>My Equipment</h2>

                        <p>
                            View and manage equipment
                            listed by you.
                        </p>

                        <button>
                            My Equipment
                        </button>

                    </div>


                    <div className="dashboard-card">

                        <div className="dashboard-card-icon">
                            📋
                        </div>

                        <h2>Rental Requests</h2>

                        <p>
                            Manage requests from farmers
                            who want to rent your equipment.
                        </p>

                        <button>
                            View Requests
                        </button>

                    </div>

                </div>

            </main>

        </div>
    );
};

export default OwnerDashboard;