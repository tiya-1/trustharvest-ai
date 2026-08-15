import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Recommendation.css";

const Recommendation = () => {
  const navigate = useNavigate();

  const [requirement, setRequirement] = useState("");
  const [crop, setCrop] = useState("");
  const [farmSize, setFarmSize] = useState("");
  const [budget, setBudget] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [showResults, setShowResults] = useState(false);

  const startVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice input is not supported in this browser. Please use Google Chrome."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-IN";

    setIsListening(true);

    recognition.start();

    recognition.onresult = (event) => {
      const spokenText =
        event.results[0][0].transcript;

      setRequirement(spokenText);
    };

    recognition.onerror = (event) => {
      console.error("Voice error:", event.error);

      if (event.error === "not-allowed") {
        alert(
          "Microphone permission was denied. Please allow microphone access."
        );
      }

      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  const handleRecommendation = () => {
    if (!requirement.trim() && !crop) {
      alert(
        "Please describe your farming requirement or select a crop."
      );
      return;
    }

    // TEMPORARY DATA
    // Later this will come from your backend + MongoDB

    const sampleRecommendations = [
      {
        id: 1,
        icon: "🚜",
        name: "Tractor",
        match: 95,
        price: "Starting from ₹1,500/day",
        description:
          "Suitable for ploughing, transporting and general farming work.",
        reason:
          "Recommended based on your farm requirement and land size.",
      },
      {
        id: 2,
        icon: "🌱",
        name: "Rotavator",
        match: 89,
        price: "Starting from ₹1,000/day",
        description:
          "Useful for soil preparation and field cultivation.",
        reason:
          "A good option for preparing your land before sowing.",
      },
      {
        id: 3,
        icon: "🌾",
        name: "Harvester",
        match: 82,
        price: "Starting from ₹4,500/day",
        description:
          "Efficient equipment for harvesting crops.",
        reason:
          "Suitable if your requirement involves crop harvesting.",
      },
    ];

    setRecommendations(sampleRecommendations);
    setShowResults(true);

    setTimeout(() => {
      document
        .getElementById("recommendation-results")
        ?.scrollIntoView({
          behavior: "smooth",
        });
    }, 100);
  };

  const clearForm = () => {
    setRequirement("");
    setCrop("");
    setFarmSize("");
    setBudget("");
    setRecommendations([]);
    setShowResults(false);
  };

  return (
    <div className="recommendation-page">

      {/* HEADER */}

      <header className="recommendation-header">

        <button
          className="recommendation-back-btn"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        <div className="recommendation-header-content">

          <div className="recommendation-icon">
            🌱
          </div>

          <div>
            <h1>
              AI Equipment Recommendation
            </h1>

            <p>
              Tell us about your farming needs and we'll help
              you find suitable equipment.
            </p>
          </div>

        </div>

      </header>


      <main className="recommendation-container">

        {/* FORM CARD */}

        <section className="recommendation-form-card">

          <div className="form-heading">

            <div className="form-heading-icon">
              ✨
            </div>

            <div>
              <h2>Tell us what you need</h2>

              <p>
                Describe your farming requirement or provide
                a few details below.
              </p>
            </div>

          </div>


          {/* REQUIREMENT */}

          <div className="form-group">

            <label>
              What do you need help with?
            </label>

            <div className="requirement-input-wrapper">

              <textarea
                value={requirement}
                onChange={(e) =>
                  setRequirement(e.target.value)
                }
                placeholder='Example: "I need equipment to prepare 5 acres of land for wheat farming"'
              />

              <button
                type="button"
                className={
                  isListening
                    ? "voice-btn listening"
                    : "voice-btn"
                }
                onClick={startVoiceSearch}
                title="Speak your requirement"
              >
                {isListening ? "🔴 Listening..." : "🎤 Speak"}
              </button>

            </div>

            <small className="input-help">
              You can type naturally, just like you would explain
              your requirement to a person.
            </small>

          </div>


          {/* FARM DETAILS */}

          <div className="farm-details-grid">

            <div className="form-group">

              <label>
                🌾 Crop Type
              </label>

              <select
                value={crop}
                onChange={(e) =>
                  setCrop(e.target.value)
                }
              >
                <option value="">
                  Select crop
                </option>

                <option value="Wheat">
                  Wheat
                </option>

                <option value="Rice">
                  Rice
                </option>

                <option value="Cotton">
                  Cotton
                </option>

                <option value="Sugarcane">
                  Sugarcane
                </option>

                <option value="Maize">
                  Maize
                </option>

                <option value="Other">
                  Other
                </option>

              </select>

            </div>


            <div className="form-group">

              <label>
                📐 Farm Size
              </label>

              <div className="input-with-unit">

                <input
                  type="number"
                  min="1"
                  placeholder="Example: 5"
                  value={farmSize}
                  onChange={(e) =>
                    setFarmSize(e.target.value)
                  }
                />

                <span>
                  Acres
                </span>

              </div>

            </div>


            <div className="form-group">

              <label>
                💰 Daily Budget
              </label>

              <div className="input-with-unit">

                <span>
                  ₹
                </span>

                <input
                  type="number"
                  min="0"
                  placeholder="Optional"
                  value={budget}
                  onChange={(e) =>
                    setBudget(e.target.value)
                  }
                />

              </div>

            </div>

          </div>


          {/* ACTIONS */}

          <div className="recommendation-actions">

            <button
              className="clear-form-btn"
              onClick={clearForm}
            >
              Clear
            </button>

            <button
              className="get-recommendation-btn"
              onClick={handleRecommendation}
            >
              ✨ Get Recommendation
            </button>

          </div>

        </section>


        {/* HOW IT WORKS */}

        <section className="how-it-works">

          <h2>
            How it works
          </h2>

          <div className="steps-grid">

            <div className="step-card">

              <div className="step-number">
                1
              </div>

              <div className="step-icon">
                💬
              </div>

              <h3>
                Tell us your needs
              </h3>

              <p>
                Describe your farming requirement or use voice input.
              </p>

            </div>


            <div className="step-card">

              <div className="step-number">
                2
              </div>

              <div className="step-icon">
                ⚙️
              </div>

              <h3>
                We analyze it
              </h3>

              <p>
                Your farming details are used to find suitable equipment.
              </p>

            </div>


            <div className="step-card">

              <div className="step-number">
                3
              </div>

              <div className="step-icon">
                🚜
              </div>

              <h3>
                Get recommendations
              </h3>

              <p>
                See equipment that best matches your farming needs.
              </p>

            </div>

          </div>

        </section>


        {/* RESULTS */}

        {showResults && (

          <section
            id="recommendation-results"
            className="recommendation-results"
          >

            <div className="results-heading">

              <div>

                <span className="results-tag">
                  ✨ AI Recommendation
                </span>

                <h2>
                  Recommended for you
                </h2>

                <p>
                  Based on the farming information you provided.
                </p>

              </div>

              <button
                className="view-all-btn"
                onClick={() =>
                  navigate("/equipment")
                }
              >
                View All Equipment →
              </button>

            </div>


            <div className="recommendations-grid">

              {recommendations.map(
                (recommendation) => (

                  <article
                    className="recommendation-card"
                    key={recommendation.id}
                  >

                    <div className="recommendation-card-top">

                      <div className="equipment-recommendation-icon">
                        {recommendation.icon}
                      </div>

                      <div
                        className={
                          recommendation.match >= 90
                            ? "match-badge excellent"
                            : "match-badge"
                        }
                      >
                        {recommendation.match}% Match
                      </div>

                    </div>


                    <h3>
                      {recommendation.name}
                    </h3>

                    <p className="recommendation-description">
                      {recommendation.description}
                    </p>


                    <div className="recommendation-reason">

                      <span>
                        💡
                      </span>

                      <p>
                        {recommendation.reason}
                      </p>

                    </div>


                    <div className="recommendation-card-footer">

                      <strong>
                        {recommendation.price}
                      </strong>

                      <button
                        onClick={() =>
                          navigate("/equipment")
                        }
                      >
                        View Equipment →
                      </button>

                    </div>

                  </article>

                )
              )}

            </div>

          </section>

        )}

      </main>

    </div>
  );
};

export default Recommendation;