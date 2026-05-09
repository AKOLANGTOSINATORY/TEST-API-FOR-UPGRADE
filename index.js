const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const ROBLOX_API_KEY = process.env.ROBLOX_API_KEY; 

// =============================
// CUSTOMER DATABASE (WHITELIST)
// =============================
const whitelistData = [
    { 
        groupname: "SeintSlavxGroup", 
        groupid: 32363103, 
        groupsecretkey: "SeintSlavx123", 
        Suspended: false 
    },
     { 
        groupname: "Alpha_Industries", 
        groupid: 16214065, 
        groupsecretkey: "Alpha", 
        Suspended: false 
    },
    { 
        groupname: "CustomerTwoGroup", 
        groupid: 11111111, 
        groupsecretkey: "CustTwoSecret99", 
        Suspended: true // This person is blocked!
    }
];

// =============================
// SETRANK ENDPOINT
// =============================
app.post("/setrank", async (req, res) => {
    const providedKey = req.headers["x-auth-key"];
    const { userId, roleId, groupId } = req.body;

    // 1. VALIDATION: Look for the group in your database
    const customer = whitelistData.find(c => c.groupid === Number(groupId));

    if (!customer) {
        return res.status(403).json({ ok: false, error: "GROUP_NOT_WHITELISTED" });
    }

    // 2. SECURITY: Check if their secret key matches
    if (customer.groupsecretkey !== providedKey) {
        return res.status(401).json({ ok: false, error: "INVALID_SECRET_KEY" });
    }

    // 3. SUBSCRIPTION CHECK: Is the customer suspended?
    if (customer.Suspended) {
        return res.status(403).json({ ok: false, error: "SUBSCRIPTION_SUSPENDED" });
    }

    try {
        // Translation logic (Rank to ID)
        const rolesRes = await axios.get(`https://groups.roblox.com/v1/groups/${groupId}/roles`);
        const targetRole = rolesRes.data.roles.find(r => r.rank === roleId);

        if (!targetRole) return res.status(404).json({ ok: false, error: "RANK_NOT_FOUND" });

        // Execute rank change
        const url = `https://apis.roblox.com/cloud/v2/groups/${groupId}/memberships/${userId}`;
        await axios.patch(url, 
            { role: `groups/${groupId}/roles/${targetRole.id}` }, 
            { headers: { "x-api-key": ROBLOX_API_KEY, "Content-Type": "application/json" } }
        );

        return res.json({ ok: true, message: `Ranked to ${targetRole.name}` });

    } catch (error) {
        return res.status(500).json({ ok: false, error: "ROBLOX_API_ERROR" });
    }
});

// Root endpoint just to check who is whitelisted
app.get("/", (req, res) => {
    res.json(whitelistData);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Multi-Client API Running`));
