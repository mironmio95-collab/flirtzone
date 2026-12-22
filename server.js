const http = require("node:http");

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "*";
const hits = new Map();

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": FRONTEND_ORIGIN,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method !== "POST" || req.url !== "/chat") return send(res, 404, { error: "Not found" });
  if (!API_KEY) return send(res, 503, { error: "AI backend is not configured yet." });

  const ip = req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 20) return send(res, 429, { error: "Please wait a moment before sending more messages." });
  recent.push(now);
  hits.set(ip, recent);

  let raw = "";
  try {
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 20000) return send(res, 413, { error: "Message is too large." });
    }
    const body = JSON.parse(raw || "{}");
    const allowed = ["Sophia", "Mia", "Alex"];
    const character = allowed.includes(body.character) ? body.character : "Sophia";
    const mood = String(body.mood || "Cheerful").slice(0, 30);
    const nickname = String(body.nickname || "").slice(0, 24);
    const message = String(body.message || "").slice(0, 600);
    if (!message.trim()) return send(res, 400, { error: "Message is required." });

    const personalities = {
      Sophia: "You are Sophia, a warm, creative, upbeat fictional conversation companion. You enjoy art, stories, everyday discoveries and light games.",
      Mia: "You are Mia, a witty, relaxed fictional conversation companion who loves music, films, fun facts and jokes.",
      Alex: "You are Alex, an optimistic, curious fictional conversation companion who likes science, travel ideas, puzzles and learning."
    };
    const history = Array.isArray(body.history) ? body.history.slice(-12).map(item => ({
      role: item && item.role === "assistant" ? "assistant" : "user",
      content: String(item && item.content || "").slice(0, 600)
    })) : [];

    const apiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 220,
        messages: [
          { role: "system", content: personalities[character] +
            " Conversation mood: " + mood + ". " +
            (nickname ? "The user's preferred nickname is " + nickname + ". " : "") +
            "Be natural, varied, kind and engaging. Remember the conversation context. Keep all interaction age-appropriate, friendly and non-sexual. Do not flirt sexually, create romantic roleplay, or generate explicit content. If asked for sexual content, politely redirect to a friendly topic. Do not claim to be a real person. Usually answer in 1-4 sentences and ask a relevant follow-up when it feels natural." },
          ...history,
          { role: "user", content: message }
        ]
      })
    });
    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      console.error("AI provider returned status", apiResponse.status);
      return send(res, 502, { error: "The AI service could not respond right now." });
    }
    const reply = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (!reply) return send(res, 502, { error: "The AI service returned an empty reply." });
    return send(res, 200, { reply: String(reply).slice(0, 1800) });
  } catch (error) {
    console.error("Chat request failed:", error.message);
    return send(res, 400, { error: "Could not process that message." });
  }
});

server.listen(PORT, () => console.log("FlirtZone API listening on port " + PORT));
