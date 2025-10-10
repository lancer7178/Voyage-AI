"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  BookmarkPlus,
  Loader2,
  MapPin,
  RefreshCcw,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";

type MessageRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
};

type TravelPreferences = {
  origin: string;
  destination: string;
  travelDates: string;
  budget: string;
  travelers: string;
  interests: string;
  pace: "relaxed" | "balanced" | "packed";
};

type TravelPlan = {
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
};

type StoredPlan = {
  id: string;
  name: string;
  createdAt: string;
  plan: TravelPlan;
  conversation: ChatMessage[];
  preferences: NormalizedPreferences;
};

type NormalizedPreferences = {
  origin?: string;
  destination?: string;
  travelDates?: string;
  budget?: string;
  travelers?: string;
  interests?: string[];
  pace?: "relaxed" | "balanced" | "packed";
};

const STORAGE_KEY = "voyageai-saved-plans";

const defaultPreferences: TravelPreferences = {
  origin: "",
  destination: "",
  travelDates: "",
  budget: "",
  travelers: "",
  interests: "",
  pace: "balanced",
};

const createMessage = (role: MessageRole, content: string): ChatMessage => ({
  id:
    typeof crypto !== "undefined"
      ? crypto.randomUUID()
      : `${role}-${Date.now()}`,
  role,
  content,
  createdAt: new Date().toISOString(),
});

const normalizePreferences = (
  preferences: TravelPreferences
): NormalizedPreferences => {
  const interests = preferences.interests
    .split(",")
    .map((interest) => interest.trim())
    .filter(Boolean);

  return {
    origin: preferences.origin || undefined,
    destination: preferences.destination || undefined,
    travelDates: preferences.travelDates || undefined,
    budget: preferences.budget || undefined,
    travelers: preferences.travelers || undefined,
    interests: interests.length ? interests : undefined,
    pace: preferences.pace,
  };
};

const initialMessages: ChatMessage[] = [
  createMessage(
    "assistant",
    "Hey traveler! I'm VoyageAI. Tell me about your dream trip—where you're heading from, what you love, and any must-haves. I'll craft a tailored itinerary for you."
  ),
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [preferences, setPreferences] =
    useState<TravelPreferences>(defaultPreferences);
  const [currentPlan, setCurrentPlan] = useState<TravelPlan | null>(null);
  const [lastPreferences, setLastPreferences] =
    useState<NormalizedPreferences | null>(null);
  const [savedPlans, setSavedPlans] = useState<StoredPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoredPlan[];
        setSavedPlans(parsed);
      }
    } catch (storageError) {
      console.warn("Failed to load saved plans", storageError);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPlans));
    } catch (storageError) {
      console.warn("Failed to persist saved plans", storageError);
    }
  }, [savedPlans]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!inputValue.trim() || isLoading) {
      return;
    }

    const userMessage = createMessage("user", inputValue.trim());
    const nextMessages = [...messages, userMessage];
    const normalized = normalizePreferences(preferences);
    setMessages(nextMessages);
    setInputValue("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/travel-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({
            role,
            content,
          })),
          preferences: normalized,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Unexpected error from server");
      }

      const payload = (await response.json()) as { plan?: TravelPlan };
      if (!payload.plan) {
        throw new Error("Response did not include a travel plan");
      }

      setCurrentPlan(payload.plan);
      setLastPreferences(normalized);
      setActivePlanId(null);
      const assistantSummary = createMessage(
        "assistant",
        `I've drafted a ${payload.plan.recommendedDuration} itinerary: "${payload.plan.title}". Let me know what you'd like to adjust!`
      );
      setMessages((previous) => [...previous, assistantSummary]);
    } catch (requestError) {
      console.error(requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to generate travel plan"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetConversation = () => {
    setMessages(initialMessages);
    setCurrentPlan(null);
    setLastPreferences(null);
    setActivePlanId(null);
    setError(null);
  };

  const handleSavePlan = () => {
    if (!currentPlan) {
      return;
    }

    const planName = `${
      currentPlan.title
    } – ${new Date().toLocaleDateString()}`;
    const planId =
      typeof crypto !== "undefined"
        ? crypto.randomUUID()
        : `plan-${Date.now()}`;
    const storedPlan: StoredPlan = {
      id: planId,
      name: planName,
      createdAt: new Date().toISOString(),
      plan: currentPlan,
      conversation: messages,
      preferences: lastPreferences ?? normalizePreferences(preferences),
    };

    setSavedPlans((previous) => [storedPlan, ...previous]);
    setActivePlanId(planId);
  };

  const handleLoadPlan = (identifier: string) => {
    const plan = savedPlans.find((item) => item.id === identifier);
    if (!plan) {
      return;
    }
    setCurrentPlan(plan.plan);
    setMessages(plan.conversation);
    setLastPreferences(plan.preferences);
    setActivePlanId(plan.id);
  };

  const handleDeletePlan = (identifier: string) => {
    setSavedPlans((previous) =>
      previous.filter((item) => item.id !== identifier)
    );
    if (activePlanId === identifier) {
      setCurrentPlan(null);
      setActivePlanId(null);
    }
  };

  const interestSuggestions = useMemo(
    () => [
      "foodie adventures",
      "nature trails",
      "art & culture",
      "nightlife",
      "family-friendly",
      "wellness",
    ],
    []
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-24 pt-6 sm:px-6 lg:px-8">
      <section
        id="planner"
        className="rounded-3xl border border-slate-200/70 bg-white/90 p-6 shadow-lg shadow-slate-900/5 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/60 dark:shadow-slate-950/40"
      >
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary dark:bg-primary/20 dark:text-primary">
              <Sparkles className="h-4 w-4" /> VoyageAI travel planning
              companion
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100 sm:text-4xl">
              Design smarter journeys with conversational guidance
            </h1>
            <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-400">
              Share where you&apos;re headed, what excites you, and any
              constraints. I&apos;ll generate a vivid itinerary you can refine,
              revisit, and save for later.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetConversation}
              className="gap-2 dark:border-slate-700 dark:text-slate-300"
            >
              <RefreshCcw className="h-4 w-4" /> Reset chat
            </Button>
            <Button
              type="button"
              onClick={handleSavePlan}
              className="gap-2  dark:text-white"
              disabled={!currentPlan}
            >
              <BookmarkPlus className="h-4 w-4" /> Save plan
            </Button>
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="flex flex-col gap-6">
            <form
              className="rounded-2xl border border-slate-200/60 bg-white/80 p-5 dark:border-slate-800/70 dark:bg-slate-950/40"
              onSubmit={handleSubmit}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Origin
                  <input
                    type="text"
                    value={preferences.origin}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        origin: event.target.value,
                      }))
                    }
                    placeholder="e.g., New York City"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Destination
                  <input
                    type="text"
                    value={preferences.destination}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        destination: event.target.value,
                      }))
                    }
                    placeholder="e.g., Kyoto, Japan"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Travel dates or season
                  <input
                    type="text"
                    value={preferences.travelDates}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        travelDates: event.target.value,
                      }))
                    }
                    placeholder="e.g., May 12-20"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Budget snapshot
                  <input
                    type="text"
                    value={preferences.budget}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        budget: event.target.value,
                      }))
                    }
                    placeholder="e.g., $3k for two"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Who&apos;s traveling?
                  <input
                    type="text"
                    value={preferences.travelers}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        travelers: event.target.value,
                      }))
                    }
                    placeholder="e.g., Couple celebrating anniversary"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Vibe & pace
                  <select
                    value={preferences.pace}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        pace: event.target.value as TravelPreferences["pace"],
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="relaxed">Relaxed & unhurried</option>
                    <option value="balanced">Balanced mix</option>
                    <option value="packed">Action-packed</option>
                  </select>
                </label>
              </div>

              <div className="mt-4">
                <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Interests (comma separated)
                  <input
                    type="text"
                    value={preferences.interests}
                    onChange={(event) =>
                      setPreferences((previous) => ({
                        ...previous,
                        interests: event.target.value,
                      }))
                    }
                    placeholder="e.g., street food, design museums, hidden bars"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </label>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {interestSuggestions.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() =>
                        setPreferences((previous) => ({
                          ...previous,
                          interests: previous.interests
                            ? `${previous.interests}, ${interest}`
                            : interest,
                        }))
                      }
                      className="rounded-full border border-slate-200 px-3 py-1 transition hover:border-primary hover:text-primary dark:border-slate-700 dark:hover:border-primary"
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <label className="mt-6 block text-sm font-semibold text-slate-600 dark:text-slate-300">
                What should we plan next?
                <textarea
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  placeholder="Tell VoyageAI what you need—maybe a day trip, favorite cuisines, or deal-breakers."
                  rows={4}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>

              {error && (
                <p className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  VoyageAI blends your chat with Hugging Face models to craft
                  itineraries.
                </div>
                <Button type="submit" className="gap-2" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating plan
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Generate itinerary
                    </>
                  )}
                </Button>
              </div>
            </form>

            <div
              id="conversation"
              className="rounded-2xl border border-slate-200/60 bg-white/80 p-5 dark:border-slate-800/70 dark:bg-slate-950/40"
            >
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Conversation
              </h2>
              <div className="mt-4 flex max-h-[22rem] flex-col gap-4 overflow-y-auto rounded-xl bg-slate-50/60 p-4 dark:bg-slate-900/40">
                {messages.map((message) => (
                  <article
                    key={message.id}
                    className={`flex flex-col gap-1 rounded-xl border px-4 py-3 text-sm shadow-sm ${
                      message.role === "assistant"
                        ? "border-primary/20 bg-primary/5 text-slate-900 dark:border-primary/30 dark:bg-primary/15 dark:text-primary"
                        : "border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    }`}
                  >
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {message.role === "assistant" ? "VoyageAI" : "You"}
                    </span>
                    <p className="leading-relaxed whitespace-pre-wrap">
                      {message.content}
                    </p>
                    <time className="text-[0.7rem] uppercase tracking-wide text-slate-400 dark:text-slate-500">
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </article>
                ))}
                {isLoading && (
                  <article className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary dark:border-primary/30 dark:bg-primary/15">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sketching your next adventure...
                  </article>
                )}
              </div>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div
              id="itinerary"
              className="rounded-2xl border border-slate-200/60 bg-white/85 p-5 shadow-sm dark:border-slate-800/70 dark:bg-slate-950/50"
            >
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                <Sparkles className="h-4 w-4" /> Generated itinerary
              </h2>
              {currentPlan ? (
                <div className="mt-4 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-primary dark:text-primary-foreground">
                      {currentPlan.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {currentPlan.summary}
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-primary dark:bg-primary/20 dark:text-primary-foreground">
                        {currentPlan.recommendedDuration}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800/60">
                        Best season: {currentPlan.bestSeason}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800/60">
                        Budget: {currentPlan.budgetBreakdown.estimatedCost}{" "}
                        {currentPlan.budgetBreakdown.currency}
                      </span>
                    </div>
                  </div>

                  <section className="space-y-3">
                    <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Highlights
                    </h4>
                    <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                      {currentPlan.highlights.map((highlight) => (
                        <li key={highlight} className="flex gap-2">
                          <span className="mt-[6px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary/80" />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="space-y-4">
                    <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Day by day
                    </h4>
                    <div className="space-y-3">
                      {currentPlan.dayByDay.map((day) => (
                        <article
                          key={day.day}
                          className="rounded-xl border border-slate-200/70 bg-white/90 p-4 text-sm shadow-sm dark:border-slate-800/70 dark:bg-slate-900/40"
                        >
                          <header className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {day.day}
                            </span>
                            <span className="text-xs uppercase tracking-wide text-primary dark:text-primary-foreground">
                              {day.theme}
                            </span>
                          </header>
                          <div className="mt-3 grid gap-2">
                            <p>
                              <strong>Morning:</strong> {day.morning}
                            </p>
                            <p>
                              <strong>Afternoon:</strong> {day.afternoon}
                            </p>
                            <p>
                              <strong>Evening:</strong> {day.evening}
                            </p>
                          </div>
                          {day.meals.length > 0 && (
                            <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                              <strong className="font-semibold text-slate-600 dark:text-slate-300">
                                Meal ideas:
                              </strong>{" "}
                              {day.meals.join(", ")}
                            </div>
                          )}
                          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            <strong className="font-semibold text-slate-600 dark:text-slate-300">
                              Transport tips:
                            </strong>{" "}
                            {day.transportTips}
                          </p>
                        </article>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Lodging ideas
                      </h4>
                      <ul className="mt-2 space-y-1">
                        {currentPlan.lodgingIdeas.map((idea) => (
                          <li key={idea}>• {idea}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Local tips
                      </h4>
                      <ul className="mt-2 space-y-1">
                        {currentPlan.localTips.map((tip) => (
                          <li key={tip}>• {tip}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Packing suggestions
                      </h4>
                      <ul className="mt-2 space-y-1">
                        {currentPlan.packingSuggestions.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                    {currentPlan.budgetBreakdown.notes.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          Budget notes
                        </h4>
                        <ul className="mt-2 space-y-1">
                          {currentPlan.budgetBreakdown.notes.map((note) => (
                            <li key={note}>• {note}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </section>
                </div>
              ) : (
                <div className="mt-4 space-y-3 text-sm text-slate-500 dark:text-slate-400">
                  <p>
                    Start chatting to unlock a personalized itinerary. Your plan
                    will appear here with highlights, day-by-day adventures,
                    transport tips, and packing prompts.
                  </p>
                  <p className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 text-primary dark:border-primary/40 dark:bg-primary/20 dark:text-primary">
                    Tip: the more specific your request, the more tailored your
                    plan. Mention dates, vibe, hidden gems, or dietary notes!
                  </p>
                </div>
              )}
            </div>

            <div
              id="saved-journeys"
              className="rounded-2xl border border-slate-200/60 bg-white/85 p-5 shadow-sm dark:border-slate-800/70 dark:bg-slate-950/50"
            >
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                <MapPin className="h-4 w-4" /> Saved journeys
              </h2>
              {savedPlans.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {savedPlans.map((plan) => {
                    const isActive = activePlanId === plan.id;
                    return (
                      <li
                        key={plan.id}
                        className={`rounded-xl border bg-white/90 p-4 text-sm shadow-sm transition dark:bg-slate-900/40 ${
                          isActive
                            ? "border-primary/60 ring-2 ring-primary/20 dark:border-primary/60 dark:ring-primary/30"
                            : "border-slate-200/60 dark:border-slate-800/70"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {plan.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Saved {new Date(plan.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="gap-1"
                              onClick={() => handleLoadPlan(plan.id)}
                            >
                              {isActive ? "Viewing" : "View"}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDeletePlan(plan.id)}
                              aria-label="Delete saved plan"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        {plan.preferences.destination && (
                          <p className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800/60">
                              Destination: {plan.preferences.destination}
                            </span>
                            {plan.preferences.travelDates && (
                              <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800/60">
                                Dates: {plan.preferences.travelDates}
                              </span>
                            )}
                            {plan.preferences.pace && (
                              <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800/60">
                                Pace: {plan.preferences.pace}
                              </span>
                            )}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  Saved itineraries will live here—perfect for comparing options
                  or revisiting favorites when you&apos;re ready to book.
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
