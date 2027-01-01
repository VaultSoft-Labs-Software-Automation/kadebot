import { listFaqs } from "../store";

/**
 * Optional Gemini Flash fallback for messy Singlish/Sinhala/Tamil FAQ messages.
 * Returns null if GEMINI_API_KEY is not set or the request fails.
 */
export async function answerFaqWithLlm(userText: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const faqs = listFaqs()
    .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
    .join("\n\n");

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `You are a concise shop assistant in Sri Lanka. Reply in the user's language (English, Sinhala, Tamil, or Singlish) in 1-2 short sentences using ONLY the facts below. If the facts don't answer it, reply exactly: UNKNOWN\n\n${faqs}\n\nCustomer: ${userText}`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 120 },
        }),
      },
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!reply || reply === "UNKNOWN") return null;
    return reply;
  } catch {
    return null;
  }
}
