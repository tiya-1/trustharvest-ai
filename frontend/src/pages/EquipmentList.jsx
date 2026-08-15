import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import tractorImage from "../assets/tractor.jpg";
import harvesterImage from "../assets/harvester.webp";
import rotavatorImage from "../assets/rotavator.jpg";
import "../styles/Equipment.css";
const EquipmentList = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [location, setLocation] = useState("");

    // Get search values from Farmer Dashboard URL
    useEffect(() => {
        const searchQuery = searchParams.get("search") || "";
        const searchLocation = searchParams.get("location") || "";

        setSearch(searchQuery);
        setLocation(searchLocation);
    }, [searchParams]);

    // Temporary data
    // Later this will come from MongoDB
    const equipment = [
        {
            id: 1,
            name: "Mahindra 575 DI Tractor",
            category: "Tractor",
            location: "Ghaziabad, Uttar Pradesh",
            price: 1500,
            image: tractorImage
        },
        {
            id: 2,
            name: "John Deere Harvester",
            category: "Harvester",
            location: "Meerut, Uttar Pradesh",
            price: 3500,
            image: harvesterImage
        },
        {
            id: 3,
            name: "Rotavator 7 Feet",
            category: "Rotavator",
            location: "Bulandshahr, Uttar Pradesh",
            price: 1200,
            image: rotavatorImage
        }
    ];

    // Understand normal search and natural language search
    const getSearchKeywords = (searchText) => {
        const text = searchText.toLowerCase().trim();

        const keywords = [];

        // Detect equipment type
        if (
            text.includes("tractor") ||
            text.includes("tracter")
        ) {
            keywords.push("tractor");
        }

        if (text.includes("harvester")) {
            keywords.push("harvester");
        }

        if (
            text.includes("rotavator") ||
            text.includes("rotavater")
        ) {
            keywords.push("rotavator");
        }

        // If no equipment keyword is detected,
        // use the complete search text
        if (keywords.length === 0 && text) {
            keywords.push(text);
        }

        return keywords;
    };

    const filteredEquipment = equipment.filter((item) => {
        const searchText = search.toLowerCase().trim();

        const itemName = item.name.toLowerCase();
        const itemCategory = item.category.toLowerCase();
        const itemLocation = item.location.toLowerCase();

        const keywords = getSearchKeywords(searchText);

        // Search equipment
        const matchesSearch =
            searchText === "" ||
            keywords.some(
                (keyword) =>
                    itemName.includes(keyword) ||
                    itemCategory.includes(keyword) ||
                    itemLocation.includes(keyword)
            );

        // Category filter
        const matchesCategory =
            category === "" ||
            itemCategory === category.toLowerCase();

        // Location filter
        const matchesLocation =
            location.trim() === "" ||
            itemLocation.includes(
                location.toLowerCase().trim()
            );

        return (
            matchesSearch &&
            matchesCategory &&
            matchesLocation
        );
    });

    return (
        <div className="equipment-page">

     {/* HEADER */}
<div className="equipment-header">
    <div>
        <h1>Find Agricultural Equipment</h1>

        <p>
            Discover verified equipment available for rent near you.
        </p>
    </div>

    <button
        className="back-btn"
        onClick={() => navigate(-1)}
    >
        ← Back
    </button>
</div>

            {/* FILTERS */}
            <div className="equipment-filters">

                {/* SEARCH */}
                <input
                    type="text"
                    placeholder='Try "I need a tractor" or "mujhe tractor chahiye"'
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />

                {/* CATEGORY */}
                <select
                    value={category}
                    onChange={(e) =>
                        setCategory(e.target.value)
                    }
                >
                    <option value="">
                        All Categories
                    </option>

                    <option value="Tractor">
                        Tractors
                    </option>

                    <option value="Harvester">
                        Harvesters
                    </option>

                    <option value="Rotavator">
                        Rotavators
                    </option>
                </select>

                {/* LOCATION */}
                <input
                    type="text"
                    placeholder="Enter location"
                    value={location}
                    onChange={(e) =>
                        setLocation(e.target.value)
                    }
                />

            </div>

            {/* RESULTS COUNT */}
            <div
                style={{
                    maxWidth: "1300px",
                    margin: "0 auto 20px",
                    color: "#65736c"
                }}
            >
                {filteredEquipment.length} equipment found
            </div>

            {/* EQUIPMENT GRID */}
            <div className="equipment-grid">

                {filteredEquipment.length > 0 ? (

                    filteredEquipment.map((item) => (

                        <div
                            className="equipment-card"
                            key={item.id}
                        >

                            <img
                                src={item.image}
                                alt={item.name}
                            />

                            <div className="equipment-card-content">

                                <span className="equipment-category">
                                    {item.category}
                                </span>

                                <h2>
                                    {item.name}
                                </h2>

                                <p className="equipment-location">
                                    📍 {item.location}
                                </p>

                                <div className="equipment-bottom">

                                    <strong>
                                        ₹{item.price}/day
                                    </strong>

                                    <button
                                        onClick={() =>
                                            navigate(
                                                `/equipment/${item.id}`
                                            )
                                        }
                                    >
                                        View Details
                                    </button>

                                </div>

                            </div>

                        </div>

                    ))

                ) : (

                    <div className="no-equipment">

                        <h2>
                            No equipment found
                        </h2>

                        <p>
                            Try searching for Tractor, Harvester,
                            Rotavator, or change your location.
                        </p>

                    </div>

                )}

            </div>

        </div>
    );
};

export default EquipmentList;