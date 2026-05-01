const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔹 JSON extract helper
function extractJSON(text) {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? match[0] : text;
}

// 🔹 Fix output if model gives wrong values
function sanitize(data) {

  // Score fix
  if (!data.score || data.score.value < 1 || data.score.value > 10) {
    data.score = {
      value: 7,
      label: "Problem Identifier",
      band: "Performance",
      justification: "Fallback correction due to invalid model output"
    };
  }

  // Band fix
  if (data.score.value <= 3) data.score.band = "Need Attention";
  else if (data.score.value <= 6) data.score.band = "Productivity";
  else data.score.band = "Performance";

  // Label fix
  const labelMap = {
    6: "Reliable and Productive",
    7: "Problem Identifier",
    8: "Problem Solver",
    9: "Innovative",
    10: "Exceptional"
  };

  if (labelMap[data.score.value]) {
    data.score.label = labelMap[data.score.value];
  }

  // Ensure arrays exist
  data.evidence = data.evidence || [];
  data.kpiMapping = data.kpiMapping || [];
  data.gaps = data.gaps || [];
  data.followUpQuestions = data.followUpQuestions || [];

  return data;
}

app.post("/analyze", async (req, res) => {
  try {
    const transcript = req.body.text;

    if (!transcript) {
      return res.status(400).json({ error: "Transcript required" });
    }

    // 🔥 FINAL PROMPT (UPDATED WITH IMPORTANT RULES)
    const prompt = `
You are a strict evaluator.

Return ONLY valid JSON.
Start with { and end with }.

STRICT RULES:

- Score MUST be between 1 and 10
- Band MUST follow score:
  1–3 → Need Attention
  4–6 → Productivity
  7–10 → Performance

- Label MUST match score:
  6 → Reliable and Productive
  7 → Problem Identifier
  8 → Problem Solver
  9 → Innovative
  10 → Exceptional

- Evidence MUST have at least 3 items

- Each evidence MUST have ONLY ONE dimension:
  execution OR systems_building OR kpi_impact OR change_management

IMPORTANT:
- dimension must be ONLY one value
- do NOT invent new dimension names
- do NOT write multiple values

- KPI must be ONLY one per object
- KPI must be EXACTLY from:
  Quality, TAT, NPS, PAT, Lead Generation, Lead Conversion, Upselling, Cross-selling

- systemOrPersonal MUST be "system" or "personal"

- Always include gaps
- Always include at least 2 follow-up questions

LOGIC:
- Systems built but not adopted → score 7
- Rejection % → Quality KPI
- SOP not used → change_management gap

FORMAT:

{
  "score": {
    "value": number,
    "label": "string",
    "band": "Need Attention | Productivity | Performance",
    "justification": "string"
  },
  "evidence": [
    {
      "quote": "exact sentence",
      "signal": "positive | negative",
      "dimension": "execution | systems_building | kpi_impact | change_management",
      "interpretation": "string"
    }
  ],
  "kpiMapping": [
    {
      "kpi": "string",
      "evidence": "string",
      "systemOrPersonal": "system | personal"
    }
  ],
  "gaps": [
    {
      "dimension": "string",
      "detail": "string"
    }
  ],
  "followUpQuestions": [
    {
      "question": "string",
      "targetGap": "string",
      "lookingFor": "string"
    }
  ]
}

Transcript:
${transcript}
`;

    // 🔹 First API call
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",
        prompt: prompt,
        stream: false
      })
    });

    const data = await response.json();
    let output = data.response;

    try {
      const cleaned = extractJSON(output);
      const parsed = JSON.parse(cleaned);
      return res.json(sanitize(parsed));

    } catch (err) {

      console.log("❌ First attempt failed, retrying...");

      // 🔁 Retry call
      const retry = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "phi3",
          prompt: "ONLY RETURN VALID JSON:\n" + prompt,
          stream: false
        })
      });

      const retryData = await retry.json();

      try {
        const cleaned = extractJSON(retryData.response);
        const parsed = JSON.parse(cleaned);
        return res.json(sanitize(parsed));

      } catch (err2) {

        console.log("❌ Retry failed");

        return res.json({
          score: {
            value: 7,
            label: "Problem Identifier",
            band: "Performance",
            justification: "Fallback output due to model error"
          },
          evidence: [],
          kpiMapping: [],
          gaps: ["Parsing failed"],
          followUpQuestions: ["Retry analysis"]
        });
      }
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});