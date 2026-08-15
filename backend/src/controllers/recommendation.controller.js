const getRecommendations = async (req, res) => {
    try {
        const { requirement } = req.body;

        if (!requirement || requirement.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Please provide your farming requirement"
            });
        }

        const text = requirement.toLowerCase();

        const recommendations = [];

        if (
            text.includes("tractor") ||
            text.includes("plough") ||
            text.includes("plowing") ||
            text.includes("transport")
        ) {
            recommendations.push({
                name: "Tractor",
                match: 95,
                description:
                    "Suitable for ploughing, transportation and general farming work.",
                reason:
                    "Recommended based on your farming requirement.",
                price: 1500,
                category: "Tractor"
            });
        }

        if (
            text.includes("rotavator") ||
            text.includes("soil") ||
            text.includes("cultivation") ||
            text.includes("sowing")
        ) {
            recommendations.push({
                name: "Rotavator",
                match: 89,
                description:
                    "Useful for soil preparation and field cultivation.",
                reason:
                    "Recommended for land preparation before sowing.",
                price: 1000,
                category: "Rotavator"
            });
        }

        if (
            text.includes("harvester") ||
            text.includes("harvest") ||
            text.includes("harvesting")
        ) {
            recommendations.push({
                name: "Harvester",
                match: 92,
                description:
                    "Efficient equipment for harvesting crops.",
                reason:
                    "Recommended based on your harvesting requirement.",
                price: 4500,
                category: "Harvester"
            });
        }

        if (recommendations.length === 0) {
            recommendations.push({
                name: "Tractor",
                match: 85,
                description:
                    "Suitable for general farming and land preparation.",
                reason:
                    "Recommended as a versatile farming equipment option.",
                price: 1500,
                category: "Tractor"
            });
        }

        return res.status(200).json({
            success: true,
            recommendations
        });

    } catch (error) {
        console.error("Recommendation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate recommendations"
        });
    }
};

module.exports = {
    getRecommendations
};