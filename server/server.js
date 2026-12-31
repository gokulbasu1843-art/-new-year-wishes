import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.YOUTUBE_API_KEY;
const allowedOrigin = "https://gokulbasu1843-art.github.io";

app.use(cors({ origin: allowedOrigin }));
app.get("/api/random-music", async (req, res) => {
  if (!API_KEY) return res.status(503).json({ error: "YouTube API key is not configured." });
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
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || "YouTube search failed." });
    const videos = (data.items || [])
      .filter(item => item.id?.videoId)
      .map(item => ({ videoId: item.id.videoId, title: item.snippet?.title || "YouTube music" }));
    for (let i = videos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [videos[i], videos[j]] = [videos[j], videos[i]];
    }
    res.json({ videos });
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch music right now." });
  }
});
app.get("/", (_req, res) => res.send("New Year Music API is running."));
app.listen(PORT, () => console.log("Music API listening on " + PORT));
