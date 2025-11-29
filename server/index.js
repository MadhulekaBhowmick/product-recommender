import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.warn("OPENAI_API_KEY not set. Backend will error if /recommend is called.");
}

app.post("/recommend", async (req, res) => {
  try {
    const { preference, products } = req.body;
    if (!preference || !products) {
      return res.status(400).json({ error: "preference and products required" });
    }

    const system = `You are an assistant that recommends products from a provided product list.
    When given a user preference, return ONLY a single JSON array of product IDs.
    No commentary, no explanations.`;

    const user = `User preference: ${preference}
    Products: ${JSON.stringify(products)}

    Rules:
    1. Match category first.
    2. Match features & keywords.
    3. Respect price limits like "under $500".
    4. Return ONLY JSON array of product IDs.`;

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        max_tokens: 250,
        temperature: 0.0
      }),
    });

    if (!r.ok) {
      const text = await r.text();
      return res.status(500).json({ error: "OpenAI error", detail: text });
    }

    const data = await r.json();
    const reply = data.choices?.[0]?.message?.content ?? "";

    let ids = [];
    try {
      ids = JSON.parse(reply);
      if (!Array.isArray(ids)) throw new Error("Not array");
    } catch (err) {
      const m = reply.match(/\[(.*?)\]/s);
      if (m) {
        try {
          ids = JSON.parse(m[0]);
        } catch (e) {
          return res.json({ error: "no_ids", raw: reply });
        }
      } else {
        return res.json({ error: "no_ids", raw: reply });
      }
    }

    // ✅ REPLACEMENT DONE HERE
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.json({ error: "no_ids" });
    }

    return res.json({ ids });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "server error", detail: err.message });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server listening on ${port}`));
