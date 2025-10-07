import { NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

type MessageRole = "system" | "user" | "assistant";

type ChatMessage = {
    role: MessageRole;
    content: string;
};

type TravelPreferences = {
    origin?: string;
    destination?: string;
    travelDates?: string;
    budget?: string;
    travelers?: string;
    interests?: string[];
    pace?: "relaxed" | "balanced" | "packed";
};

const systemPrompt = `You are VoyageAI, an enthusiastic and detail-driven travel planning assistant. You design thoughtful, actionable itineraries based on a short chat with the traveler. Always respond with clean JSON matching this TypeScript type:

interface TravelPlan {
  title: string;
  summary: string;
  highlights: string[];
  recommendedDuration: string;
  bestSeason: string;
  budgetBreakdown: {
    estimatedCost: string;
    currency: string;
    notes: string[];
  };
  dayByDay: Array<{
    day: string;
    theme: string;
    morning: string;
    afternoon: string;
    evening: string;
    meals: string[];
    transportTips: string;
  }>;
  lodgingIdeas: string[];
  localTips: string[];
  packingSuggestions: string[];
}

Guidelines:
- Reference traveler preferences and chat context.
- Keep explanations vivid yet concise.
- Offer realistic transport connections and timing.
- Balance must-see landmarks with authentic local experiences.
- If information is missing, make reasonable assumptions and note them in localTips.`;

const buildUserContext = (preferences: TravelPreferences | undefined) => {
    if (!preferences) {
        return "";
    }

    const parts: string[] = [];

    if (preferences.origin) {
        parts.push(`Origin: ${preferences.origin}`);
    }
    if (preferences.destination) {
        parts.push(`Primary destination(s): ${preferences.destination}`);
    }
    if (preferences.travelDates) {
        parts.push(`Travel dates or season: ${preferences.travelDates}`);
    }
    if (preferences.budget) {
        parts.push(`Budget info: ${preferences.budget}`);
    }
    if (preferences.travelers) {
        parts.push(`Travel party: ${preferences.travelers}`);
    }
    if (preferences.interests && preferences.interests.length > 0) {
        parts.push(`Interests: ${preferences.interests.join(", ")}`);
    }
    if (preferences.pace) {
        parts.push(`Preferred pace: ${preferences.pace}`);
    }

    return parts.length ? `Traveler profile — ${parts.join("; ")}.` : "";
};

const safeParsePlan = (payload: string) => {
    try {
        const plan = JSON.parse(payload);
        if (plan && typeof plan === "object") {
            return plan;
        }
    } catch (error) {
        console.error("Failed to parse travel plan", error);
    }
    return null;
};

export async function POST(request: Request) {
    if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json(
            { error: "Missing OPENAI_API_KEY environment variable" },
            { status: 500 }
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch (error) {
        return NextResponse.json(
            { error: "Invalid JSON body" },
            { status: 400 }
        );
    }

    const { messages, preferences } = body as {
        messages?: ChatMessage[];
        preferences?: TravelPreferences;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return NextResponse.json(
            { error: "Chat messages are required" },
            { status: 400 }
        );
    }

    const userContext = buildUserContext(preferences);

    const input = [
        {
            role: "system" as const,
            content: [{ type: "text" as const, text: systemPrompt }],
        },
        ...(userContext
            ? [
                {
                    role: "user" as const,
                    content: [
                        {
                            type: "text" as const,
                            text: `Context from traveler: ${userContext}`,
                        },
                    ],
                },
            ]
            : []),
        ...messages.map((message) => ({
            role: message.role,
            content: [{ type: "text" as const, text: message.content.trim() }],
        })),
    ];

    try {
        const response = await client.responses.create({
            model: "gpt-4.1-mini",
            input,
            temperature: 0.8,
            max_output_tokens: 2000,
        });

        const text = response.output_text?.trim();

        if (!text) {
            return NextResponse.json(
                { error: "OpenAI returned an empty response" },
                { status: 502 }
            );
        }

        const plan = safeParsePlan(text);

        if (!plan) {
            return NextResponse.json(
                {
                    error: "Could not parse travel plan",
                    raw: text,
                },
                { status: 502 }
            );
        }

        return NextResponse.json({ plan });
    } catch (error) {
        console.error("Error generating travel plan", error);
        return NextResponse.json(
            { error: "Failed to generate travel plan" },
            { status: 500 }
        );
    }
}
