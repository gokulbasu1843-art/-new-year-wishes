import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.YOUTUBE_API_KEY;
const allowedOrigin = "https://gokulbasu1843-art.github.io";
const CACHE_TTL = 6 * 60 * 60 * 1000;
let cachedVideos = [];
let cacheExpiresAt = 0;

app.use(cors({ origin: allowedOrigin }));
app.get("/api/random-music", async (_req, res) => {
  if (cachedVideos.length && Date.now() < cacheExpiresAt) {
    return res.json({ videos: cachedVideos, cached: true });
  }
  if (!API_KEY) {
    if (cachedVideos.length) return res.json({ videos: cachedVideos, cached: true });
    return res.status(503).json({ error: "Music service is not configured yet." });
  }
  try {
    const queries = [
      "popular music official video -kids -children -nursery -rhymes -cartoon -baby",
      "popular songs music video -kids -children -nursery -rhymes -cartoon -baby",
      "new songs official video -kids -children -nursery -rhymes -cartoon -baby",
      "Bodo language song Boro music official video -kids -children -nursery -rhymes -cartoon -baby",
      "Assamese song Axomiya music official video -kids -children -nursery -rhymes -cartoon -baby",
      "Assamese latest song music video -kids -children -nursery -rhymes -cartoon -baby",
      "world music songs official -kids -children -nursery -rhymes -cartoon -baby",
      "live music official video -kids -children -nursery -rhymes -cartoon -baby"
    ];
    const q = queries[Math.floor(Math.random() * queries.length)];
    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.search = new URLSearchParams({
      part: "snippet",
      type: "video",
      videoEmbeddable: "true",
      maxResults: "25",
      order: "viewCount",
      q,
      key: API_KEY
    }).toString();
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
      if (cachedVideos.length) return res.json({ videos: cachedVideos, cached: true });
      const quotaExceeded = data.error?.errors?.some(item => item.reason === "quotaExceeded");
      return res.status(quotaExceeded ? 503 : response.status).json({
        error: quotaExceeded
          ? "YouTube daily search quota is used up. Please try again after Google's quota reset."
          : (data.error?.message || "Music search failed.")
      });
    }
    const videos = (data.items || [])
      .filter(item => item.id?.videoId)
      .map(item => ({ videoId: item.id.videoId, title: item.snippet?.title || "YouTube music" }));
    if (!videos.length && cachedVideos.length) return res.json({ videos: cachedVideos, cached: true });
    for (let i = videos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [videos[i], videos[j]] = [videos[j], videos[i]];
    }
    cachedVideos = videos;
    cacheExpiresAt = Date.now() + CACHE_TTL;
    res.json({ videos, cached: false });
  } catch (_error) {
    if (cachedVideos.length) return res.json({ videos: cachedVideos, cached: true });
    res.status(500).json({ error: "Unable to fetch music right now. Please try again later." });
  }
});
app.get("/", (_req, res) => res.send("New Year Music API is running."));
app.listen(PORT, () => console.log("Music API listening on " + PORT));
