const express = require("express");

const app = express();

const PORT = 3000;

// Serve frontend files
app.use(express.static(__dirname));

// Test route
app.get("/api/health", (req, res) => {
    res.json({
        message: "SmartJobs backend is running successfully!"
    });
});

// Fetch internship jobs from Himalayas API
app.get("/api/jobs", async (req, res) => {
    try {
        const apiUrl = new URL(
            "https://himalayas.app/jobs/api/search"
        );

        apiUrl.searchParams.set("country", "IN");
        apiUrl.searchParams.set("employment_type", "Intern");
        apiUrl.searchParams.set("sort", "recent");
        apiUrl.searchParams.set("page", "1");

        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error(`Himalayas API error: ${response.status}`);
        }

        const data = await response.json();

        res.json(data);

    } catch (error) {
        console.error("Error fetching jobs:", error.message);

        res.status(500).json({
            message: "Unable to fetch jobs right now."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});