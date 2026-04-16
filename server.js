const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// Simpan donasi di memory (max 50 terakhir)
let donations = [];
let newDonations = []; // antrian untuk Roblox

// ✅ Endpoint 1: Saweria kirim ke sini saat ada donasi
app.post("/webhook", (req, res) => {
  const body = req.body;
  console.log("📩 Donasi masuk:", JSON.stringify(body, null, 2));

  // Format data Saweria
  const donation = {
    id: Date.now(),
    name: body.donator_name || body.data?.donator_name || "Anonymous",
    amount: body.amount || body.data?.amount || 0,
    message: body.message || body.data?.message || "",
    timestamp: new Date().toISOString(),
  };

  donations.unshift(donation);
  newDonations.push(donation);

  // Batasi max 50 donasi
  if (donations.length > 50) donations = donations.slice(0, 50);

  console.log(`✅ Donasi dari ${donation.name} sebesar Rp${donation.amount.toLocaleString("id-ID")}`);
  res.json({ success: true });
});

// ✅ Endpoint 2: Roblox polling untuk donasi baru
app.get("/new-donations", (req, res) => {
  const result = [...newDonations];
  newDonations = []; // kosongkan setelah diambil
  res.json({ donations: result });
});

// ✅ Endpoint 3: Roblox ambil leaderboard (top 10)
app.get("/leaderboard", (req, res) => {
  // Hitung total per donatur
  const totals = {};
  donations.forEach((d) => {
    if (!totals[d.name]) totals[d.name] = 0;
    totals[d.name] += d.amount;
  });

  const leaderboard = Object.entries(totals)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);

  res.json({ leaderboard });
});

// ✅ Endpoint 4: Test manual (untuk debugging)
app.post("/test-donation", (req, res) => {
  const donation = {
    id: Date.now(),
    name: req.body.name || "Tester",
    amount: req.body.amount || 10000,
    message: req.body.message || "Test donasi!",
    timestamp: new Date().toISOString(),
  };

  donations.unshift(donation);
  newDonations.push(donation);
  console.log("🧪 Test donation:", donation);
  res.json({ success: true, donation });
});

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "online",
    total_donations: donations.length,
    pending_for_roblox: newDonations.length,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di port ${PORT}`);
  console.log(`📡 Webhook URL: http://localhost:${PORT}/webhook`);
});
