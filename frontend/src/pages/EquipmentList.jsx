import { useEffect, useState } from "react";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import "../styles/Equipment.css";

const EquipmentList = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  const [equipment, setEquipment] = useState([]);
  const [savedEquipmentIds, setSavedEquipmentIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Voice search
  const [isListening, setIsListening] = useState(false);

  const token = localStorage.getItem("token");

  // =========================
  // HELPER: SAFE ID EXTRACTOR
  // =========================
  const getItemId = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item;
    return (item._id || item.id || "").toString();
  };

  // =========================
  // GET SEARCH & SAVED FROM URL
  // =========================
  useEffect(() => {
    const searchQuery = searchParams.get("search") || "";
    const searchLocation = searchParams.get("location") || "";
    const isSavedFilter = searchParams.get("saved") === "true";

    setSearch(searchQuery);
    setLocation(searchLocation);
    setSavedOnly(isSavedFilter);
  }, [searchParams]);

  // =========================
  // FETCH EQUIPMENT & SAVED ITEMS
  // =========================
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        // 1. Fetch all equipment
        const response = await fetch(
          "http://localhost:5000/api/equipment"
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch equipment"
          );
        }

        const equipmentList = data.equipment || data || [];
        setEquipment(equipmentList);

        // 2. Fetch user's wishlist/saved items if logged in
        if (token) {
          const userResponse = await fetch(
            "http://localhost:5000/api/users/profile",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          if (userResponse.ok) {
            const userData = await userResponse.json();
            console.log("User Profile Data:", userData);
            const wishlist = 
              userData.user?.wishlist || 
              userData.wishlist || 
              userData.user?.savedEquipment || 
              userData.savedEquipment ||
              [];
            
            setSavedEquipmentIds(wishlist.map(getItemId).filter(Boolean));
          }
        }
      } catch (err) {
        console.error("Equipment fetch error:", err);
        setError("Unable to load equipment. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // =========================
  // TOGGLE WISHLIST / SAVE (FIXED)
  // =========================
  const toggleSaveEquipment = async (e, rawEquipmentId) => {
    e.stopPropagation();
    if (!token) {
      alert("Please login to save equipment to your wishlist.");
      navigate("/login");
      return;
    }

    const equipmentId = getItemId(rawEquipmentId);
    if (!equipmentId) return;

    // 1. Optimistically update local state immediately so UI responds instantly
    const isCurrentlySaved = savedEquipmentIds.includes(equipmentId);
    const updatedIds = isCurrentlySaved
      ? savedEquipmentIds.filter((id) => id !== equipmentId)
      : [...savedEquipmentIds, equipmentId];

    setSavedEquipmentIds(updatedIds);

    try {
      // 2. Send request to backend
      const response = await fetch(
        `http://localhost:5000/api/users/wishlist/${equipmentId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setSavedEquipmentIds(savedEquipmentIds);
        alert(data.message || "Failed to update wishlist.");
      } else {
        const updatedWishlist = 
          data.user?.wishlist || 
          data.wishlist || 
          data.user?.savedEquipment || 
          data.savedEquipment;

        if (Array.isArray(updatedWishlist)) {
          setSavedEquipmentIds(updatedWishlist.map(getItemId).filter(Boolean));
        }
      }
    } catch (err) {
      console.error("Wishlist error:", err);
      setSavedEquipmentIds(savedEquipmentIds);
    }
  };

  // =========================
  // VOICE SEARCH
  // =========================
  const startVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice search is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    setIsListening(true);

    try {
      recognition.start();
    } catch (error) {
      console.error("Voice search start error:", error);
      setIsListening(false);
    }

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;
      setSearch(spokenText);
      navigate(
        `/equipment?search=${encodeURIComponent(
          spokenText.trim()
        )}`,
        { replace: true }
      );
    };

    recognition.onerror = (event) => {
      console.error("Voice recognition error:", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  // =========================
  // SEARCH KEYWORDS & NLP MAPPING
  // =========================
  // =========================
  // SEARCH KEYWORDS & NLP MAPPING
// =========================
  // SMART SEARCH & NLP MAPPING (All Edge Cases Covered)
  // =========================
  const getSearchKeywords = (searchText) => {
    const text = searchText.toLowerCase().trim();
    if (!text) return [];

    const keywords = [];

    // 1. CULTIVATOR / PLOUGH / SOIL PREPARATION (Khet Jotna)
    if (
      text.includes("jot") || 
      text.includes("joot") || 
      text.includes("mitti") || 
      text.includes("palat") || 
      text.includes("hal") || 
      text.includes("cultivator") || 
      text.includes("cultivater") ||
      text.includes("plough") ||
      text.includes("plow") ||
      text.includes("कल्टीवेटर") ||
      text.includes("जोतने")
    ) {
      keywords.push("cultivator", "plough", "plow", "harrow");
    }

    // 2. HARVESTER / REAPER / THRESHER (Fasal Katna)
    if (
      text.includes("kat") || 
      text.includes("kaat") || 
      text.includes("fasal") || 
      text.includes("crop") || 
      text.includes("harvest") || 
      text.includes("reaper") || 
      text.includes("thresher") ||
      text.includes("каt") ||
      text.includes("हार्वेस्टर") ||
      text.includes("काटने")
    ) {
      keywords.push("harvester", "reaper", "thresher");
    }

    // 3. SEEDER / SEED DRILL / SOWING (Beej Bona / Bijai)
    if (
      text.includes("beej") || 
      text.includes("bij") || 
      text.includes("bie") || 
      text.includes("bon") || 
      text.includes("bo") || 
      text.includes("seed") || 
      text.includes("drill") ||
      text.includes("sow") ||
      text.includes("सीडर") ||
      text.includes("बीज") ||
      text.includes("बुवाई")
    ) {
      keywords.push("seeder", "seed drill", "drill");
    }

    // 4. TRACTOR (Tractor / Gaadi)
    if (
      text.includes("tractor") || 
      text.includes("tracter") || 
      text.includes("gaadi") || 
      text.includes("gadi") ||
      text.includes("ट्रैक्टर")
    ) {
      keywords.push("tractor");
    }

    // 5. ROTAVATOR (Rotavator / Rota)
    if (
      text.includes("rotavator") || 
      text.includes("rotavater") || 
      text.includes("rota") ||
      text.includes("रोटावेटर")
    ) {
      keywords.push("rotavator");
    }

    // 6. WATER PUMP / IRRIGATION (Paani / Sinchai)
    if (
      text.includes("pani") || 
      text.includes("paani") || 
      text.includes("water") || 
      text.includes("pump") || 
      text.includes("sinchai") || 
      text.includes("irrigation") ||
      text.includes("पानी") ||
      text.includes("पंप")
    ) {
      keywords.push("water pump", "pump", "irrigation");
    }

    // Fallback: Agar upar ke kisi bhi mapping mein match na ho, toh raw text search karega
    if (keywords.length === 0) {
      keywords.push(text);
    }

    // Unique keywords hi return karein taaki duplicate filters na chalein
    return [...new Set(keywords)];
  };

  // =========================
  // FILTER EQUIPMENT
  // =========================
  const filteredEquipment = equipment.filter((item) => {
    const searchText = search.toLowerCase().trim();
    const itemName = (item.name || "").toLowerCase();
    const itemCategory = (item.category || "").toLowerCase();

    const itemCity = item.location?.city?.toLowerCase() || "";
    const itemState = item.location?.state?.toLowerCase() || "";
    const itemLocation = `${itemCity} ${itemState}`;

    const keywords = getSearchKeywords(searchText);

    const matchesSearch =
      searchText === "" ||
      keywords.some(
        (keyword) =>
          itemName.includes(keyword) ||
          itemCategory.includes(keyword) ||
          itemLocation.includes(keyword)
      );

    const matchesCategory =
      category === "" ||
      itemCategory === category.toLowerCase();

    const matchesLocation =
      location.trim() === "" ||
      itemLocation.includes(location.toLowerCase().trim());

    const itemId = getItemId(item);
    const matchesSaved =
      !savedOnly || savedEquipmentIds.includes(itemId);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesLocation &&
      matchesSaved
    );
  });

  return (
    <div className="equipment-page">
      {/* HEADER */}
      <div className="equipment-header">
        <div>
          <h1>{savedOnly ? "Saved Equipment (Wishlist)" : "Find Agricultural Equipment"}</h1>
          <p>
            {savedOnly ? "Your favorite equipment items." : "Discover verified equipment available for rent near you."}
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
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            flex: 1,
          }}
        >
          <input
            type="text"
            placeholder='Try "khet jotne ke liye" or "tractor"'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              paddingRight: "55px",
            }}
          />

          <button
            type="button"
            onClick={startVoiceSearch}
            title="Search by voice"
            style={{
              position: "absolute",
              right: "10px",
              border: "none",
              background: isListening ? "#fee2e2" : "#eef7f0",
              borderRadius: "50%",
              width: "38px",
              height: "38px",
              cursor: "pointer",
              fontSize: "18px",
            }}
          >
            {isListening ? "🔴" : "🎤"}
          </button>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="TRACTOR">Tractors</option>
          <option value="HARVESTER">Harvesters</option>
          <option value="ROTAVATOR">Rotavators</option>
          <option value="SEEDER">Seeders</option>
        </select>

        <input
          type="text"
          placeholder="Enter location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        {savedOnly && (
          <button 
            onClick={() => {
              setSavedOnly(false);
              navigate("/equipment");
            }}
            style={{ padding: "10px 15px", background: "#2e6b45", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}
          >
            Show All
          </button>
        )}
      </div>

      {/* LOADING */}
      {loading && (
        <div className="no-equipment">
          <h2>Loading equipment...</h2>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="no-equipment">
          <h2>Something went wrong</h2>
          <p>{error}</p>
        </div>
      )}

      {/* RESULTS */}
      {!loading && !error && (
        <>
          <div
            style={{
              maxWidth: "1300px",
              margin: "0 auto 20px",
              color: "#65736c",
            }}
          >
            {filteredEquipment.length} equipment found
          </div>

          <div className="equipment-grid">
            {filteredEquipment.length > 0 ? (
              filteredEquipment.map((item) => {
                const itemId = getItemId(item);
                const isSaved = savedEquipmentIds.includes(itemId);
                return (
                  <div
                    className="equipment-card"
                    key={itemId || Math.random()}
                  >
                    {/* IMAGE & WISHLIST BUTTON */}
                    <div style={{ position: "relative" }}>
                      {item.images && item.images.length > 0 ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                        />
                      ) : (
                        <div
                          style={{
                            height: "220px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "60px",
                            background: "#f3f4f6",
                          }}
                        >
                          🚜
                        </div>
                      )}

                      <button
                        onClick={(e) => toggleSaveEquipment(e, item)}
                        style={{
                          position: "absolute",
                          top: "10px",
                          right: "10px",
                          background: "white",
                          border: "none",
                          borderRadius: "50%",
                          width: "35px",
                          height: "35px",
                          cursor: "pointer",
                          fontSize: "18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                          color: isSaved ? "red" : "#666"
                        }}
                      >
                        {isSaved ? "❤️" : "🤍"}
                      </button>
                    </div>

                    {/* CONTENT */}
                    <div className="equipment-card-content">
                      <span className="equipment-category">
                        {item.category}
                      </span>
                      <h2>{item.name}</h2>
                      <p>{item.description}</p>
                      <p className="equipment-location">
                        📍 {item.location?.city}, {item.location?.state}
                      </p>

                      <div className="equipment-bottom">
                        <strong>
                          ₹{item.pricePerDay?.toLocaleString()}/day
                        </strong>
                        <button
                          onClick={() =>
                            navigate(`/equipment/${itemId}`)
                          }
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-equipment">
                <h2>No equipment found</h2>
                <p>Try changing your search, category, location, or wishlist filters.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default EquipmentList;