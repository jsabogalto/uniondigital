// /robots.txt — Les abre la puerta a los buscadores y a las IA, y les muestra el mapa del sitio.
// No escribas aquí la ruta del panel: este archivo es público y la revelaría. El panel ya tiene noindex.
import { SITIO } from "@/lib/blog/config";

const IA = [
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", // ChatGPT
  "Claude-SearchBot", "Claude-User", "ClaudeBot", // Claude
  "PerplexityBot", "Perplexity-User", // Perplexity
  "Google-Extended", // Gemini
  "Applebot", "Applebot-Extended", // Siri y Apple
  "Bingbot", // Bing y Copilot
];

export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: IA, allow: "/" },
    ],
    sitemap: `${SITIO}/sitemap.xml`,
  };
}