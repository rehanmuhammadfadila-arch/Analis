const ALLOWED = new Set([
  "fixtures",
  "leagues",
  "standings",
  "teams",
  "teams/statistics",
  "fixtures/headtohead",
  "fixtures/statistics",
  "fixtures/lineups"
]);

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=120");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Metode tidak diizinkan." });
  }

  const key = process.env.API_FOOTBALL_KEY;
  if (!key) {
    return res.status(500).json({
      error: "API key belum dipasang. Tambahkan API_FOOTBALL_KEY di Environment Variables Vercel."
    });
  }

  const endpoint = String(req.query.endpoint || "");
  if (!ALLOWED.has(endpoint)) {
    return res.status(400).json({ error: "Endpoint tidak diizinkan." });
  }

  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(req.query)) {
    if (name === "endpoint" || value == null || value === "") continue;
    if (!/^[a-zA-Z0-9_-]+$/.test(name)) continue;
    params.set(name, String(value));
  }

  try {
    const url = `https://v3.football.api-sports.io/${endpoint}?${params.toString()}`;
    const response = await fetch(url, {
      headers: { "x-apisports-key": key }
    });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || "Permintaan ke penyedia data gagal.",
        details: data.errors || null
      });
    }
    if (data.errors && Object.keys(data.errors).length) {
      return res.status(400).json({
        error: "API mengembalikan pesan kesalahan.",
        details: data.errors
      });
    }
    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({ error: "Tidak dapat menghubungi layanan data sepak bola." });
  }
};
