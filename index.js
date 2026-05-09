const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

// =============================
// CONFIG & ENVIRONMENT VARIABLES
// =============================
const ROBLOX_API_KEY = process.env.ROBLOX_API_KEY; 
const MY_AUTH_KEY = process.env.AUTH_KEY; 

if (!ROBLOX_API_KEY || !MY_AUTH_KEY) {
	console.error("❌ Missing environment variables (ROBLOX_API_KEY or AUTH_KEY)");
	process.exit(1);
}

// =============================
// SETRANK ENDPOINT (OPEN CLOUD)
// =============================
app.post("/setrank", async (req, res) => {
    // 1. Basic Security Header Check
    const providedKey = req.headers["x-auth-key"];
    if (providedKey !== MY_AUTH_KEY) {
        return res.status(403).json({ ok: false, error: "Unauthorized: Invalid x-auth-key" });
    }

    // 2. Extract Data from Roblox
    const { userId, roleId, groupId } = req.body;

    if (!userId || !roleId || !groupId) {
        return res.status(400).json({ ok: false, error: "Missing userId, roleId, or groupId" });
    }

    try {
        // 3. Send request to Roblox Open Cloud API v2
        const url = `https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${userId}`;
        
        await axios.patch(url, 
            {
                // Open Cloud specifically requires this string format
                role: `groups/${groupId}/roles/${roleId}`
            }, 
            {
                headers: {
                    "x-api-key": ROBLOX_API_KEY,
                    "Content-Type": "application/json"
                }
            }
        );

        console.log(`✅ Successfully ranked User ${userId} to Role ${roleId} in Group ${groupId}`);
        return res.json({ ok: true, message: "Rank updated successfully!" });

    } catch (error) {
        console.error("❌ Roblox API Error:", error.response?.data || error.message);
        return res.status(500).json({ ok: false, error: "Failed to update rank", details: error.response?.data });
    }
});

// =============================
// ROOT
// =============================
app.get("/", (req, res) => {
	res.send("Open Cloud Rank API is Online");
});

// =============================
// START SERVER
// =============================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
	console.log(`🚀 API Running on port ${PORT}`);
});
