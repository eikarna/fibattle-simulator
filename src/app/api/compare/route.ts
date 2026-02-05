import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";

// Schema for the response
const battleSchema = z.object({
  winner: z.string().describe("The name of the winning character or 'Draw'"),
  probability: z.number().describe("Winning probability percentage (0-100)"),
  analysis: z
    .string()
    .describe(
      "A detailed, deep-dive analysis of the battle outcome. Use semi-paragraphs. Max 4-5 sentences. NO EM-DASHES.",
    ),
  keyFactors: z
    .array(z.string())
    .describe("List of 3-5 key factors that decided the battle"),
  statsComparison: z.object({
    strength: z.string().describe("Who has better strength"),
    speed: z.string().describe("Who has better speed"),
    durability: z.string().describe("Who has better durability"),
    stamina: z.string().describe("Who has better stamina"),
    range: z.string().describe("Who has better range"),
    intellect: z.string().describe("Who has better Battle IQ/Intelligence"),
    experience: z.string().describe("Who has more battle experience"),
    combatSkill: z.string().describe("Who is more skilled in combat"),
    abilities: z.string().describe("Who has better abilities/hax"),
    equipment: z.string().describe("Who has better equipment/weapons"),
  }),
  battleLog: z
    .array(z.string())
    .describe(
      "A 5-7 step chronological narrative of the battle. Include dialogue, named attacks, and dynamic action. Use anime/gaming slang (e.g., 'speedblitz', 'tanked it', 'one-shot') where appropriate to make it feel alive.",
    ),
  characterData: z
    .object({
      charA: z.object({
        tier: z.string(),
        attackPotency: z.string(),
        speed: z.string(),
        durability: z.string(),
        keyAbilities: z.array(z.string()),
      }),
      charB: z.object({
        tier: z.string(),
        attackPotency: z.string(),
        speed: z.string(),
        durability: z.string(),
        keyAbilities: z.array(z.string()),
      }),
    })
    .describe("The specific stats used for the simulation calculations"),
});

export async function POST(req: Request) {
  try {
    const { charA, charB } = await req.json();

    if (!charA || !charB) {
      return new Response("Missing characters", { status: 400 });
    }

    // 1. Fetch Data from Perplexity (Sourcing)
    const pp_response = await fetch(
      "https://api.perplexity.ai/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "sonar-reasoning-pro", // or sonar, using best available
          messages: [
            {
              role: "system",
              content:
                "You are a dedicated research assistant for a high-end fiction battle simulator. Your goal is to provide **verified, factual, and specific data** for the requested characters. Sourve heavily from VS Battles Wiki, Character Stats and Profiles Wiki, and original canonical material (Manga/Light Novel/Anime). prioritize FEATS over vague statements. \n\nRetrieve the following for each character:\n1. **Tier** & **Attack Potency** (with justification/feats)\n2. **Speed** (specific calculations if available)\n3. **Durability**\n4. **Stamina & Range**\n5. **Intelligence, Battle IQ, & Experience**\n6. **Hax & Abilities** (Explain how they work, don't just list them)\n7. **Cosmology & Dimensionality** (Does their verse have infinite dimensions? Layers of existence? Only relevant for high-tiers)\n8. **Weaknesses**\n\nReturn the data clearly formatted.",
            },
            {
              role: "user",
              content: `Analyze and extract battle data for: ${charA} vs ${charB}. Ensure all claims are backed by specific events or chapters if possible.`,
            },
          ],
          reasoning: {
            effort: "high",
          },
        }),
      },
    );

    let contextData = "";
    if (pp_response.ok) {
      const pp_data = await pp_response.json();
      contextData = pp_data.choices[0]?.message?.content || "";
    } else {
      // Fallback or error handling if key is missing/limit reached
      console.warn("Perplexity API failed, using internal knowledge fallback.");
      contextData = "Use your internal knowledge base as the primary source.";
    }

    // 2. Analyze with Gemini (Logic)
    const { object } = await generateObject({
      model: google("models/gemini-2.5-flash"), // fast and effective
      temperature: 0.1,
      providerOptions: {
        google: {
          safetySettings: [
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_NONE",
            },
            {
              category: "HARM_CATEGORY_CIVIC_INTEGRITY",
              threshold: "BLOCK_NONE",
            },
          ],
        },
      },
      schema: battleSchema,
      prompt: `
        You are the **Ultimate Arbiter of Fictional Battles**, an AI designed to determine the winner of hypothetical matchups with 99% accuracy.

        ### Context Data (Source: Perplexity/Wikis):
        ${contextData}

        ### Instructions:
        1. **Analyze Facts Deeply**: Compare Attack Potency, Speed, Durability, Stamina, Range, Battle IQ, Experience, Skill, and Hax/Abilities.
        2. **Cosmology & Dimensionality (CRITICAL)**: For Tier 0/Boundless characters (e.g., "The Creator", "I AM THAT I AM"), the winner is decided by the **Scale of their Cosmology**. A character transceding an infinite hierarchy of infinite dimensions beats a character transcending a single universe.
        3. **Determine the Winner**: Who wins and *exactly why*? Is it a speed blitz? A hax stomp? A stamina battle? or A Cosmology Gap?
        4. **Generate Battle Log**: Create a thrilling 5-7 step play-by-play. 
           - **Style**: Dynamic, intense, and character-accurate.
           - **Dialogue**: Include short, in-character lines or reaction shots.
           - **Slang**: Use terms like "no-sold", "blitzed", "hax", "diff", "neg-diff" naturally.
        5. **Extract Stats**: Fill the \`characterData\` field with the EXACT stats you used for the verdict (Tier, AP, Speed) so the user can see the transparency.
        6. **Writing Style Constraints**:
           - **Tone**: Formal, authoritative, yet natural and engaging (like a high-quality debate judge).
           - **Format**: Use semi-paragraphs. Do NOT use bullet points for the main analysis. Flow naturally from one point to the next.
           - **NO EM-DASHES (—)**: Do strictly NOT use em-dashes. Use commas, semicolons, or parentheses instead.
           - **No Hallucinations**: Do not invent feats. If data is unclear, mentioned it is ambiguous.
        
        ### Output Goal:
        Produce a "Analysis" that explains the outcome in a way that is difficult to debunk, citing specific counters (e.g., "Character A's time stop is countered by Character B's acausality").
      `,
    });

    return Response.json(object);
  } catch (error) {
    console.error("Battle Error:", error);
    return new Response("Failed to simulate battle", { status: 500 });
  }
}
