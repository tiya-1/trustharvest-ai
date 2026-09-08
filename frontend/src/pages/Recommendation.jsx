import {
  useState
} from "react";

import {
  useNavigate
} from "react-router-dom";

import "../styles/Recommendation.css";


const Recommendation = () => {

  const navigate = useNavigate();


  // =========================
  // FORM STATE
  // =========================

  const [requirement, setRequirement] =
    useState("");

  const [crop, setCrop] =
    useState("");

  const [farmSize, setFarmSize] =
    useState("");

  const [budget, setBudget] =
    useState("");

  const [isListening, setIsListening] =
    useState(false);

  const [recommendations, setRecommendations] =
    useState([]);

  const [showResults, setShowResults] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [detectedCrop, setDetectedCrop] =
    useState("");


  // =========================
  // VOICE SEARCH
  // =========================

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


    const recognition =
      new SpeechRecognition();


    recognition.continuous = false;

    recognition.interimResults = false;

    // Better for Hindi + English
    recognition.lang = "hi-IN";


    setIsListening(true);


    recognition.start();


    recognition.onresult = (event) => {

      const spokenText =
        event.results[0][0].transcript;


      setRequirement(
        spokenText
      );

    };


    recognition.onerror = (event) => {

      console.error(
        "Voice error:",
        event.error
      );


      if (
        event.error ===
        "not-allowed"
      ) {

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


  // =========================
  // GET RECOMMENDATION
  // =========================

  const handleRecommendation =
    async () => {

      if (
        !requirement.trim() &&
        !crop
      ) {

        alert(
          "Please describe your farming requirement or select a crop."
        );

        return;

      }


      try {

        setLoading(true);

        setError("");

        setShowResults(false);


        const response =
          await fetch(
            "http://localhost:5000/api/recommendations",
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify({
                requirement,
                crop,
                farmSize,
                budget,
              }),
            }
          );


        const data =
          await response.json();


        if (!response.ok) {

          throw new Error(
            data.message ||
            "Failed to get recommendations"
          );

        }


        setRecommendations(
          data.recommendations || []
        );


        setDetectedCrop(
          data.detectedCrop || ""
        );


        setShowResults(true);


        setTimeout(() => {

          document
            .getElementById(
              "recommendation-results"
            )
            ?.scrollIntoView({
              behavior:
                "smooth",
            });

        }, 100);


      } catch (error) {

        console.error(
          "Recommendation error:",
          error
        );


        setError(
          error.message ||
          "Unable to get recommendations."
        );


      } finally {

        setLoading(false);

      }

    };


  // =========================
  // CLEAR FORM
  // =========================

  const clearForm = () => {

    setRequirement("");

    setCrop("");

    setFarmSize("");

    setBudget("");

    setRecommendations([]);

    setShowResults(false);

    setDetectedCrop("");

    setError("");

  };


  // =========================
  // VIEW SPECIFIC EQUIPMENT
  // =========================

  const viewEquipment =
    (equipmentId) => {

      navigate(
        `/equipment/${equipmentId}`
      );

    };


  return (

    <div className="recommendation-page">


      {/* HEADER */}

      <header
        className="recommendation-header"
      >

        <button
          className="recommendation-back-btn"
          onClick={() =>
            navigate(-1)
          }
        >
          ← Back
        </button>


        <div
          className="recommendation-header-content"
        >

          <div
            className="recommendation-icon"
          >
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


      <main
        className="recommendation-container"
      >


        {/* ERROR */}

        {error && (

          <div
            className="recommendation-error"
          >
            {error}
          </div>

        )}


        {/* FORM CARD */}

        <section
          className="recommendation-form-card"
        >


          <div
            className="form-heading"
          >

            <div
              className="form-heading-icon"
            >
              ✨
            </div>


            <div>

              <h2>
                Tell us what you need
              </h2>

              <p>
                You can type or speak in Hindi or English.
              </p>

            </div>

          </div>


          {/* REQUIREMENT */}

          <div
            className="form-group"
          >

            <label>
              What do you need help with?
            </label>


            <div
              className="requirement-input-wrapper"
            >

              <textarea
                value={requirement}
                onChange={(e) =>
                  setRequirement(
                    e.target.value
                  )
                }
                placeholder='Example: "I need to prepare 5 acres of land for wheat farming" or "मुझे गेहूं की खेती के लिए खेत तैयार करना है"'
              />


              <button
                type="button"
                className={
                  isListening
                    ? "voice-btn listening"
                    : "voice-btn"
                }
                onClick={
                  startVoiceSearch
                }
                title="Speak in Hindi or English"
              >

                {
                  isListening
                    ? "🔴 Listening..."
                    : "🎤 Speak"
                }

              </button>

            </div>


            <small
              className="input-help"
            >
              You can speak naturally in Hindi, Hinglish or English.
            </small>

          </div>


          {/* FARM DETAILS */}

          <div
            className="farm-details-grid"
          >


            {/* CROP */}

            <div
              className="form-group"
            >

              <label>
                🌾 Crop Type
              </label>


              <select
                value={crop}
                onChange={(e) =>
                  setCrop(
                    e.target.value
                  )
                }
              >

                <option value="">
                  Select crop
                </option>

                <option value="Wheat">
                  Wheat / गेहूं
                </option>

                <option value="Rice">
                  Rice / धान
                </option>

                <option value="Cotton">
                  Cotton / कपास
                </option>

                <option value="Sugarcane">
                  Sugarcane / गन्ना
                </option>

                <option value="Maize">
                  Maize / मक्का
                </option>

              </select>

            </div>


            {/* FARM SIZE */}

            <div
              className="form-group"
            >

              <label>
                📐 Farm Size
              </label>


              <div
                className="input-with-unit"
              >

                <input
                  type="number"
                  min="1"
                  placeholder="Example: 5"
                  value={farmSize}
                  onChange={(e) =>
                    setFarmSize(
                      e.target.value
                    )
                  }
                />

                <span>
                  Acres
                </span>

              </div>

            </div>


            {/* BUDGET */}

            <div
              className="form-group"
            >

              <label>
                💰 Daily Budget
              </label>


              <div
                className="input-with-unit"
              >

                <span>
                  ₹
                </span>


                <input
                  type="number"
                  min="0"
                  placeholder="Optional"
                  value={budget}
                  onChange={(e) =>
                    setBudget(
                      e.target.value
                    )
                  }
                />

              </div>

            </div>

          </div>


          {/* ACTIONS */}

          <div
            className="recommendation-actions"
          >

            <button
              type="button"
              className="clear-form-btn"
              onClick={
                clearForm
              }
            >
              Clear
            </button>


            <button
              type="button"
              className="get-recommendation-btn"
              onClick={
                handleRecommendation
              }
              disabled={
                loading
              }
            >

              {
                loading
                  ? "Finding Equipment..."
                  : "✨ Get Recommendation"
              }

            </button>

          </div>

        </section>


        {/* HOW IT WORKS */}

        <section
          className="how-it-works"
        >

          <h2>
            How it works
          </h2>


          <div
            className="steps-grid"
          >

            <div
              className="step-card"
            >

              <div
                className="step-number"
              >
                1
              </div>

              <div
                className="step-icon"
              >
                💬
              </div>

              <h3>
                Tell us your needs
              </h3>

              <p>
                Describe your farming requirement in Hindi,
                Hinglish or English.
              </p>

            </div>


            <div
              className="step-card"
            >

              <div
                className="step-number"
              >
                2
              </div>

              <div
                className="step-icon"
              >
                ⚙️
              </div>

              <h3>
                We analyze it
              </h3>

              <p>
                Your requirement, crop, farm size and budget
                are matched with available equipment.
              </p>

            </div>


            <div
              className="step-card"
            >

              <div
                className="step-number"
              >
                3
              </div>

              <div
                className="step-icon"
              >
                🚜
              </div>

              <h3>
                Get recommendations
              </h3>

              <p>
                See the actual equipment currently available
                on TrustHarvest.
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


            <div
              className="results-heading"
            >

              <div>

                <span
                  className="results-tag"
                >
                  ✨ Smart Recommendation
                </span>


                <h2>
                  Recommended for you
                </h2>


                <p>
                  Based on your farming requirement and
                  currently available equipment.
                </p>


                {detectedCrop && (

                  <p
                    className="detected-crop"
                  >
                    🌾 Detected crop:
                    {" "}
                    <strong>
                      {detectedCrop}
                    </strong>
                  </p>

                )}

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


            {recommendations.length === 0 ? (

              <div
                className="no-recommendations"
              >

                No matching equipment is currently available.

              </div>

            ) : (

              <div
                className="recommendations-grid"
              >

                {recommendations.map(
                  (recommendation) => (

                    <article
                      className="recommendation-card"
                      key={
                        recommendation.equipmentId
                      }
                    >


                      {/* IMAGE */}

                      <div
                        className="recommendation-image-wrapper"
                      >

                        {recommendation.image ? (

                          <img
                            src={
                              recommendation.image
                            }
                            alt={
                              recommendation.name
                            }
                            className="recommendation-equipment-image"
                          />

                        ) : (

                          <div
                            className="equipment-image-placeholder"
                          >
                            🚜
                          </div>

                        )}


                        <div
                          className={
                            recommendation.match >= 80
                              ? "match-badge excellent"
                              : "match-badge"
                          }
                        >
                          {recommendation.match}% Match
                        </div>

                      </div>


                      <div
                        className="recommendation-card-content"
                      >

                        <span
                          className="equipment-category"
                        >
                          {recommendation.category}
                        </span>


                        <h3>
                          {recommendation.name}
                        </h3>


                        <p
                          className="recommendation-description"
                        >
                          {
                            recommendation.description
                          }
                        </p>


                        <div
                          className="recommendation-reason"
                        >

                          <span>
                            💡
                          </span>


                          <p>
                            {
                              recommendation.reason
                            }
                          </p>

                        </div>


                        <div
                          className="recommendation-card-footer"
                        >

                          <strong>
                            ₹
                            {
                              recommendation.pricePerDay
                            }
                            /day
                          </strong>


                          <button
                            onClick={() =>
                              viewEquipment(
                                recommendation.equipmentId
                              )
                            }
                          >
                            View Equipment →
                          </button>

                        </div>

                      </div>

                    </article>

                  )
                )}

              </div>

            )}

          </section>

        )}

      </main>

    </div>

  );

};


export default Recommendation;