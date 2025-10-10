// src/app/api/travel-plan/route.ts
import { NextResponse } from "next/server";
import { HfInference } from "@huggingface/inference";

// --- Helper functions from your code (they are well-written) ---
type TravelPreferences = {
    destination?: string;
    travelDates?: string;
    budget?: string;
    interests?: string[];
};

const systemPrompt = `You are VoyageAI, a meticulous travel planning assistant. Output only a single JSON object that matches this TypeScript type exactly:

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

Rules:
1. Always include every property, even if you must provide a thoughtful placeholder.
2. Return valid JSON only—no markdown, no prose.
3. Tailor the plan to the traveler preferences and chat history provided.`;

type BudgetBreakdown = {
    estimatedCost: string;
    currency: string;
    notes: string[];
};

type DayPlan = {
    day: string;
    theme: string;
    morning: string;
    afternoon: string;
    evening: string;
    meals: string[];
    transportTips: string;
};

type TravelPlan = {
    title: string;
    summary: string;
    highlights: string[];
    recommendedDuration: string;
    bestSeason: string;
    budgetBreakdown: BudgetBreakdown;
    dayByDay: DayPlan[];
    lodgingIdeas: string[];
    localTips: string[];
    packingSuggestions: string[];
};

const defaultTravelPlan = (): TravelPlan => ({
    title: "VoyageAI Adventure",
    summary: "VoyageAI could not determine a summary.",
    highlights: [],
    recommendedDuration: "3 days",
    bestSeason: "Year-round",
    budgetBreakdown: {
        estimatedCost: "N/A",
        currency: "USD",
        notes: [],
    },
    dayByDay: [],
    lodgingIdeas: [],
    localTips: [],
    packingSuggestions: [],
});

const normalizeStringArray = (input: unknown): string[] =>
    Array.isArray(input) ? input.map(String) : [];

const normalizeDayPlan = (day: any): DayPlan => ({
    day: day?.day ? String(day.day) : "Day",
    theme: day?.theme ? String(day.theme) : "Highlights",
    morning: day?.morning ? String(day.morning) : "Open morning for exploration.",
    afternoon: day?.afternoon ? String(day.afternoon) : "Flexible afternoon activities.",
    evening: day?.evening ? String(day.evening) : "Relax and enjoy local cuisine.",
    meals: normalizeStringArray(day?.meals),
    transportTips: day?.transportTips ? String(day.transportTips) : "Use local transit or rideshare as needed.",
});

const hydratePlan = (plan: any): TravelPlan => {
    const fallback = defaultTravelPlan();
    return {
        title: plan?.title ? String(plan.title) : fallback.title,
        summary: plan?.summary ? String(plan.summary) : fallback.summary,
        highlights: normalizeStringArray(plan?.highlights),
        recommendedDuration: plan?.recommendedDuration ? String(plan.recommendedDuration) : fallback.recommendedDuration,
        bestSeason: plan?.bestSeason ? String(plan.bestSeason) : fallback.bestSeason,
        budgetBreakdown: {
            estimatedCost: plan?.budgetBreakdown?.estimatedCost ? String(plan.budgetBreakdown.estimatedCost) : fallback.budgetBreakdown.estimatedCost,
            currency: plan?.budgetBreakdown?.currency ? String(plan.budgetBreakdown.currency) : fallback.budgetBreakdown.currency,
            notes: normalizeStringArray(plan?.budgetBreakdown?.notes),
        },
        dayByDay: Array.isArray(plan?.dayByDay) ? plan.dayByDay.map(normalizeDayPlan) : fallback.dayByDay,
        lodgingIdeas: normalizeStringArray(plan?.lodgingIdeas),
        localTips: normalizeStringArray(plan?.localTips),
        packingSuggestions: normalizeStringArray(plan?.packingSuggestions),
    };
};

const buildUserContext = (preferences: TravelPreferences | undefined) => {
    if (!preferences) return "";
    const parts: string[] = [];
    if (preferences.destination) parts.push(`Primary destination(s): ${preferences.destination}`);
    if (preferences.travelDates) parts.push(`Travel dates or season: ${preferences.travelDates}`);
    if (preferences.budget) parts.push(`Budget info: ${preferences.budget}`);
    if (preferences.interests && preferences.interests.length > 0) {
        parts.push(`Interests: ${preferences.interests.join(", ")}`);
    }
    return parts.length ? `Traveler profile — ${parts.join("; ")}.` : "";
};

const extractJsonPayload = (text: string) => {
    const match = text.match(/\{[\s\S]*\}/);
    return match ? match[0] : null;
};

// --- Main API Handler ---
export async function POST(request: Request) {
    const token = process.env.HUGGINGFACE_TOKEN || process.env.HUGGINGFACE_API_KEY;
    const baseUrl = process.env.HUGGINGFACE_API_URL;

    if (!token) {
        return NextResponse.json({ error: "Missing HUGGINGFACE_TOKEN or HUGGINGFACE_API_KEY" }, { status: 500 });
    }

    // Initialize the official HF client
    const hf = baseUrl ? new HfInference(token, { endpointUrl: baseUrl }) : new HfInference(token);

    try {
        const body = await request.json();
        const { preferences, messages } = body as { preferences?: TravelPreferences, messages?: any[] };

        if (!messages || messages.length === 0) {
            return NextResponse.json({ error: "Chat messages are required" }, { status: 400 });
        }

        // Combine system prompt and user context into messages consumable by chat models
        const userContext = buildUserContext(preferences);
        const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
            { role: "system", content: systemPrompt },
            {
                role: "user",
                content: userContext || "Traveler profile not provided.",
            },
        ];

        for (const msg of messages) {
            const role = msg.role === "assistant" ? "assistant" : "user";
            const content = typeof msg.content === "string" ? msg.content : JSON.stringify(msg.content);
            chatMessages.push({ role, content });
        }

        chatMessages.push({
            role: "user",
            content: "Respond with only one valid JSON object that matches the TravelPlan schema.",
        });

        const model = process.env.HUGGINGFACE_MODEL || "meta-llama/Meta-Llama-3.1-8B-Instruct";

        const chatResponse = await hf.chatCompletion({
            model,
            temperature: 0.7,
            max_tokens: 1500,
            response_format: { type: "json_object" },
            messages: chatMessages,
        });

        const choice = chatResponse.choices?.[0];
        const assistantMessage = choice?.message?.content;

        if (!assistantMessage) {
            return NextResponse.json({ error: "Model response was empty", meta: chatResponse }, { status: 502 });
        }

        const jsonText = extractJsonPayload(assistantMessage) ?? assistantMessage;

        if (!jsonText) {
            return NextResponse.json({ error: "Could not extract JSON from AI response", raw: assistantMessage }, { status: 502 });
        }

        const parsed = JSON.parse(jsonText);
        const plan = hydratePlan(parsed);
        return NextResponse.json({ plan });

    } catch (error) {
        console.error("Error in travel plan generation:", error);

        if (error instanceof Error && "response" in error) {
            const err = error as Error & { response?: { status?: number; data?: unknown } };
            return NextResponse.json(
                {
                    error: "Failed to generate travel plan",
                    details: err.message,
                    status: err.response?.status,
                    payload: err.response?.data,
                    model: process.env.HUGGINGFACE_MODEL || "meta-llama/Meta-Llama-3.1-8B-Instruct",
                },
                { status: err.response?.status ?? 500 },
            );
        }

        return NextResponse.json({ error: "Failed to generate travel plan", details: (error as Error).message }, { status: 500 });
    }
}