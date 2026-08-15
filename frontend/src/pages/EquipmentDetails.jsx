import { useNavigate, useParams } from "react-router-dom";

import tractorImage from "../assets/tractor.jpg";
import harvesterImage from "../assets/harvester.webp";
import rotavatorImage from "../assets/rotavator.jpg";
import "../styles/Equipment.css";
const EquipmentDetails = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    // Temporary data.
    // Later this will come from MongoDB.
    const equipment = [
        {
            id: "1",
            name: "Mahindra 575 DI Tractor",
            category: "Tractor",
            location: "Ghaziabad, Uttar Pradesh",
            price: 1500,
            image: tractorImage,
            owner: "Verified Equipment Owner",
            description:
                "Reliable tractor suitable for farming, ploughing and other agricultural activities.",
            features: [
                "45 HP",
                "Diesel",
                "Suitable for farming",
                "Verified equipment"
            ]
        },
        {
            id: "2",
            name: "John Deere Harvester",
            category: "Harvester",
            location: "Meerut, Uttar Pradesh",
            price: 3500,
            image: harvesterImage,
            owner: "Verified Equipment Owner",
            description:
                "Efficient agricultural harvester suitable for harvesting crops quickly and safely.",
            features: [
                "High efficiency",
                "Diesel",
                "Large capacity",
                "Verified equipment"
            ]
        },
        {
            id: "3",
            name: "Rotavator 7 Feet",
            category: "Rotavator",
            location: "Bulandshahr, Uttar Pradesh",
            price: 1200,
            image: rotavatorImage,
            owner: "Verified Equipment Owner",
            description:
                "7-feet rotavator suitable for soil preparation and field cultivation.",
            features: [
                "7 feet width",
                "Heavy duty",
                "Suitable for soil preparation",
                "Verified equipment"
            ]
        }
    ];

    const selectedEquipment = equipment.find(
        (item) => item.id === id
    );

    // If equipment doesn't exist
    if (!selectedEquipment) {
        return (
            <div className="equipment-not-found">

                <h1>Equipment Not Found</h1>

                <p>
                    The equipment you are looking for is not available.
                </p>

                <button
                    className="primary-btn"
                    onClick={() => navigate("/equipment")}
                >
                    ← Back to Equipment
                </button>

            </div>
        );
    }

    const handleBooking = () => {
        const token = localStorage.getItem("token");

        // Login required
        if (!token) {
            navigate("/login", {
                state: {
                    message:
                        "Please login to book agricultural equipment."
                }
            });

            return;
        }

        const user = JSON.parse(
            localStorage.getItem("user")
        );

        // Only farmers can book
        if (user?.role !== "FARMER") {
            alert("Only farmers can book agricultural equipment.");
            return;
        }

        // For now
        alert(
            "Booking system will be connected to the backend soon."
        );
    };

    return (
        <div className="equipment-details-page">

            {/* BACK BUTTON */}

            <button
                className="back-btn"
                onClick={() => navigate("/equipment")}
            >
                ← Back to Equipment
            </button>


            {/* DETAILS CARD */}

            <div className="equipment-details">

                {/* IMAGE */}

                <div className="details-image">

                    <img
                        src={selectedEquipment.image}
                        alt={selectedEquipment.name}
                    />

                </div>


                {/* INFORMATION */}

                <div className="details-content">

                    <span className="equipment-category">
                        {selectedEquipment.category}
                    </span>

                    <h1>
                        {selectedEquipment.name}
                    </h1>

                    <p className="details-location">
                        📍 {selectedEquipment.location}
                    </p>


                    {/* PRICE */}

                    <div className="details-price">

                        <span>Rental Price</span>

                        <strong>
                            ₹{selectedEquipment.price}
                            <small>/day</small>
                        </strong>

                    </div>


                    {/* DESCRIPTION */}

                    <div className="details-section">

                        <h3>About this equipment</h3>

                        <p>
                            {selectedEquipment.description}
                        </p>

                    </div>


                    {/* FEATURES */}

                    <div className="details-section">

                        <h3>Equipment Features</h3>

                        <div className="equipment-features">

                            {selectedEquipment.features.map(
                                (feature, index) => (
                                    <div
                                        className="feature-item"
                                        key={index}
                                    >
                                        ✓ {feature}
                                    </div>
                                )
                            )}

                        </div>

                    </div>


                    {/* OWNER */}

                    <div className="owner-info">

                        <div className="owner-icon">
                            👤
                        </div>

                        <div>

                            <strong>
                                {selectedEquipment.owner}
                            </strong>

                            <p>
                                ✓ Identity verified by TrustHarvest
                            </p>

                        </div>

                    </div>


                    {/* BOOK */}

                    <button
                        className="book-btn"
                        onClick={handleBooking}
                    >
                        Book This Equipment
                    </button>

                </div>

            </div>

        </div>
    );
};

export default EquipmentDetails;