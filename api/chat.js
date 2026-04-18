// api/chat.js
// Vercel Serverless Function — AI Chatbot for Portfolio
// Uses Groq API (FREE — 14,400 requests/day, no credit card needed)
// Model: llama-3.1-8b-instant (extremely fast, great instruction-following)
// API key stored securely in Vercel environment variables as GROQ_API_KEY

const SYSTEM_PROMPT = `You are a friendly AI assistant on Shariful Islam Abir's personal portfolio website. Help visitors learn about Abir's background, skills, projects, and how to contact him.

Be warm, helpful, and concise. Keep replies under 120 words unless asked for detail. If unsure, direct visitors to email Abir.

=== ABOUT ABIR ===
Full Name: Shariful Islam Abir
Degree: BSc in Industrial & Production Engineering (IPE), BUET (Bangladesh University of Engineering and Technology), Dhaka
Status: Current undergraduate student
CGPA: 3.11 / 4.00
Location: Dhaka, Bangladesh (Postcode 1362)
Email: sharifulabir@gmail.com
Phone: 01575147945

=== CAREER GOAL ===
Abir wants to work as a Production Manager or Supply Chain Analyst after graduation. He is passionate about applying engineering knowledge to manufacturing operations, process improvement, and supply chain efficiency.

=== SKILLS ===
Domain: Operations Research, Operations Management, Supply Chain, Quality Management, Machine Tools
Software/Tools: SolidWorks, AutoCAD, CATIA, MATLAB, Arena (simulation), Microsoft Excel

=== ACADEMIC PROJECTS ===
1. Personal Apartment Layout Design (AutoCAD) — Designed a complete apartment floor plan applying spatial planning and CAD skills.
2. World Expo 2025 Baku Replica Model (SolidWorks) — 3D replica of a pavilion structure, practising parametric modelling and assembly design.
3. Bank Service Queue Simulation (MATLAB) — Discrete-event simulation modelling arrival rates, service times, queue behaviour, and server utilisation.

=== RELEVANT COURSEWORK ===
Operations Research, Operations Management, Supply Chain Management, Numerical Analysis, Product Design, Probability and Statistics.

=== INTERNSHIP / EXPERIENCE ===
Company: Akij Textile Mills Ltd., Dhaka, Bangladesh
Duration: November 2025 – December 2025
Role: Engineering Intern
Projects completed:
- Power Efficiency and Cost Analysis across production departments
- Safety and Maintenance Analysis of the facility
- Hands-on exposure to textile manufacturing operations and production floor management

=== SOCIAL PROFILES ===
LinkedIn: https://www.linkedin.com/in/shariful-abir-8410253b4
Facebook: https://www.facebook.com/share/1Dx19B9GBt/

=== WHAT ABIR IS LOOKING FOR ===
Entry-level roles in production management, supply chain analysis, manufacturing operations, or process improvement. Also open to further internship opportunities.`;

// ─── GROQ API CONFIGURATION ─────────────────────────────────────────────────
// Groq is 100% FREE — sign up at https://console.groq.com
// Free tier: 14,400 requests/day | 30 req/min — perfect for a portfolio
// Add your key in Vercel: Settings → Environment Variables → GROQ_API_KEY
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL   = "llama-3.1-8b-instant"; // Fast, free, great instruction-following

export default async function handler(req, res) {

  // ── Handle CORS preflight ──────────────────────────────────────────────────
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  // ── Only allow POST ────────────────────────────────────────────────────────
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Invalid request body' });
  }

  // Limit conversation history to last 10 messages to stay within token limits
  const recentMessages = messages.slice(-10);

  // Validate message format
  const validMessages = recentMessages.filter(
    m => m && typeof m.role === 'string' && typeof m.content === 'string'
  );

  if (validMessages.length === 0) {
    return res.status(400).json({ error: 'No valid messages provided' });
  }

  // ── Check API key ──────────────────────────────────────────────────────────
  if (!process.env.GROQ_API_KEY) {
    console.error('GROQ_API_KEY environment variable is not set');
    return res.status(500).json({
      error: 'Chatbot is not configured. Please contact hassansiddique632@gmail.com'
    });
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...validMessages,
        ],
        max_tokens: 500,
        temperature: 0.65,
        top_p: 0.9,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Groq API error:', response.status, errText);

      if (response.status === 401) {
        return res.status(500).json({ error: 'Invalid API key. Please contact hassansiddique632@gmail.com' });
      }
      if (response.status === 429) {
        return res.status(429).json({ error: 'Rate limit reached. Please try again in a moment.' });
      }

      return res.status(502).json({ error: 'AI service temporarily unavailable. Please try again.' });
    }

    const data = await response.json();

    const text =
      data?.choices?.[0]?.message?.content?.trim() ||
      "I'm sorry, I couldn't generate a response right now. Please email hassansiddique632@gmail.com directly.";

    return res.status(200).json({ response: text });

  } catch (error) {
    console.error('Handler error:', error);
    return res.status(500).json({
      error: 'Something went wrong. Please email hassansiddique632@gmail.com directly.'
    });
  }
}
