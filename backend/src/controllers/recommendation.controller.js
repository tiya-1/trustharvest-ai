const Equipment = require("../models/equipment.model");

// ========================================
// NORMALIZE TEXT
// Supports English + Hindi + Hinglish
// ========================================

const normalizeText = (text = "") => {
    return text
        .toLowerCase()
        .trim()
        .replace(/[.,!?;:]/g, " ")
        .replace(/\s+/g, " ");
};


// ========================================
// CATEGORY KEYWORDS
// English + Hindi + Hinglish
// ========================================

const categoryKeywords = {
    TRACTOR: [
        "tractor",
        "tractar",
        "ट्रैक्टर",
        "ट्रेक्टर",

        "plough",
        "plow",
        "ploughing",
        "plowing",

        "हल",
        "जुताई",
        "जोतना",
        "जोताई",

        "transport",
        "transportation",
        "ढुलाई",
        "सामान ले जाना",
        "लोड",
    ],

    ROTAVATOR: [
        "rotavator",
        "rotavater",
        "रोटावेटर",

        "soil preparation",
        "soil",
        "prepare land",
        "land preparation",

        "मिट्टी तैयार",
        "खेत तैयार",
        "खेत की तैयारी",
        "मिट्टी की तैयारी",

        "sowing preparation",
        "बुआई की तैयारी",
    ],

    CULTIVATOR: [
        "cultivator",
        "कल्टीवेटर",

        "cultivation",
        "cultivate",

        "जुताई",
        "गुड़ाई",
        "निराई",
        "खरपतवार",

        "weed",
        "weeding",
    ],

    HARVESTER: [
        "harvester",
        "harvest",
        "harvesting",

        "हार्वेस्टर",
        "कटाई",
        "फसल काटना",
        "फसल की कटाई",

        "कटवाना",
    ],

    SEEDER: [
        "seeder",
        "seed drill",
        "seed",

        "सीडर",
        "बीज",
        "बुआई",
        "बीज बोना",

        "sowing",
        "planting",
    ],
};


// ========================================
// CROP KEYWORDS
// ========================================

const cropKeywords = {
    Wheat: [
        "wheat",
        "गेहूं",
        "गेहूँ",
        "gehun",
        "gehu",
    ],

    Rice: [
        "rice",
        "धान",
        "dhan",
        "paddy",
    ],

    Cotton: [
        "cotton",
        "कपास",
        "kapas",
    ],

    Sugarcane: [
        "sugarcane",
        "गन्ना",
        "ganna",
    ],

    Maize: [
        "maize",
        "corn",
        "मक्का",
        "makka",
    ],
};


// ========================================
// GET MATCHING CROP FROM TEXT
// ========================================

const detectCropFromText = (text) => {
    for (const [crop, keywords] of Object.entries(
        cropKeywords
    )) {
        const found = keywords.some((keyword) =>
            text.includes(keyword)
        );

        if (found) {
            return crop;
        }
    }

    return "";
};


// ========================================
// SCORE EQUIPMENT
// ========================================

const calculateScore = (
    equipment,
    text,
    crop,
    farmSize,
    budget
) => {
    let score = 20;

    const category = equipment.category;

    // Category keyword match
    const keywords =
        categoryKeywords[category] || [];

    let matchedKeywords = 0;

    keywords.forEach((keyword) => {
        if (text.includes(keyword)) {
            matchedKeywords++;
        }
    });

    if (matchedKeywords > 0) {
        score += Math.min(
            matchedKeywords * 20,
            60
        );
    }

    // Crop bonus
    if (crop) {
        score += 5;
    }

    // Farm size bonus
    if (farmSize) {
        const size = Number(farmSize);

        if (size >= 5) {
            if (
                category === "TRACTOR" ||
                category === "HARVESTER"
            ) {
                score += 10;
            }
        } else {
            if (
                category === "CULTIVATOR" ||
                category === "ROTAVATOR" ||
                category === "SEEDER"
            ) {
                score += 10;
            }
        }
    }

    // Budget scoring
    if (
        budget &&
        Number(budget) > 0
    ) {
        if (
            equipment.pricePerDay <=
            Number(budget)
        ) {
            score += 10;
        } else {
            score -= 15;
        }
    }

    // Cap score
    score = Math.max(
        1,
        Math.min(score, 99)
    );

    return score;
};


// ========================================
// GENERATE REASON
// ========================================

const generateReason = (
    equipment,
    crop,
    farmSize,
    budget,
    score
) => {
    const reasons = [];

    reasons.push(
        `Matches your requirement for ${equipment.category.toLowerCase()}.`
    );

    if (crop) {
        reasons.push(
            `Suitable for your ${crop} farming requirement.`
        );
    }

    if (farmSize) {
        reasons.push(
            `Considered for your ${farmSize} acre farm.`
        );
    }

    if (
        budget &&
        equipment.pricePerDay <= Number(budget)
    ) {
        reasons.push(
            "This equipment is within your daily budget."
        );
    }

    if (score >= 80) {
        reasons.push(
            "It is one of the strongest matches for your requirement."
        );
    }

    return reasons.join(" ");
};


// ========================================
// GET RECOMMENDATIONS
// ========================================

const getRecommendations = async (
    req,
    res
) => {
    try {
        const {
            requirement = "",
            crop = "",
            farmSize = "",
            budget = "",
        } = req.body;

        // At least requirement or crop
        if (
            !requirement.trim() &&
            !crop.trim()
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Please provide your farming requirement or crop.",
            });
        }

        // Combine requirement + crop
        const normalizedRequirement =
            normalizeText(requirement);

        const normalizedCrop =
            normalizeText(crop);

        const fullText =
            `${normalizedRequirement} ${normalizedCrop}`;

        // Detect crop from requirement if dropdown is empty
        const detectedCrop =
            crop ||
            detectCropFromText(fullText);

        // Get real equipment from MongoDB
        const equipmentList =
            await Equipment.find({
                status: "APPROVED",
                availability: "AVAILABLE",
            })
                .populate(
                    "owner",
                    "name phone"
                )
                .lean();

        if (equipmentList.length === 0) {
            return res.status(404).json({
                success: false,
                message:
                    "No equipment is currently available.",
            });
        }

        // Score actual equipment
        const scoredRecommendations =
            equipmentList.map((equipment) => {
                const match =
                    calculateScore(
                        equipment,
                        fullText,
                        detectedCrop,
                        farmSize,
                        budget
                    );

                return {
                    equipmentId:
                        equipment._id,

                    name:
                        equipment.name,

                    category:
                        equipment.category,

                    match,

                    pricePerDay:
                        equipment.pricePerDay,

                    description:
                        equipment.description,

                    image:
                        equipment.images?.[0] ||
                        "",

                    location:
                        equipment.location,

                    reason:
                        generateReason(
                            equipment,
                            detectedCrop,
                            farmSize,
                            budget,
                            match
                        ),
                };
            });

        // Remove weak recommendations if good matches exist
        let recommendations =
            scoredRecommendations
                .filter(
                    (item) =>
                        item.match >= 40
                )
                .sort(
                    (a, b) =>
                        b.match - a.match
                );

        // If nothing matched, show top available equipment
        if (
            recommendations.length === 0
        ) {
            recommendations =
                scoredRecommendations
                    .sort(
                        (a, b) =>
                            b.match - a.match
                    )
                    .slice(0, 3);
        }

        // Return maximum 3
        recommendations =
            recommendations.slice(0, 3);

        return res.status(200).json({
            success: true,

            detectedCrop:
                detectedCrop || null,

            count:
                recommendations.length,

            recommendations,
        });

    } catch (error) {
        console.error(
            "Recommendation error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Unable to generate recommendations.",
        });
    }
};


module.exports = {
    getRecommendations,
};