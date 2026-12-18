// backend/server.cjs
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "CareerCraft API" });
});

app.post("/api/analyze-resume", async (req, res) => {
  const { name, summary, skills, experience = [], education = [], projects = [] } = req.body;

  if (!name || !summary) {
    return res.status(400).json({ error: "Name and summary are required for analysis." });
  }

  const skillList = Array.isArray(skills)
    ? skills
    : typeof skills === "string"
      ? skills.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

  let score = 25;
  const suggestions = [];

  if (summary.trim().length >= 60) score += 15;
  else suggestions.push("Expand your professional summary to at least 60 characters.");

  if (skillList.length >= 5) score += 20;
  else {
    score += skillList.length * 3;
    suggestions.push("Add at least 5 relevant technical or domain skills.");
  }

  if (Array.isArray(experience) && experience.length > 0) score += 20;
  else suggestions.push("Include work experience or internships with measurable outcomes.");

  if (Array.isArray(education) && education.length > 0) score += 10;
  else suggestions.push("Add your education details.");

  if (Array.isArray(projects) && projects.length > 0) score += 10;
  else suggestions.push("Include at least 1 key project demonstrating your skills.");

  return res.json({
    score: Math.min(100, score),
    suggestions: suggestions.length > 0 ? suggestions : ["Strong resume structure! Tailor keywords to your target job description."],
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`CareerCraft backend running on port ${PORT}`)
);
