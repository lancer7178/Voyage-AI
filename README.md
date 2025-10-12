# 🌍 VoyageAI – Conversational Travel Planner

> **VoyageAI** is a modern, AI-powered travel planning web app. Chat with VoyageAI to generate personalized itineraries, get destination tips, and save your dream journeys—all in a beautiful, responsive interface.

---

## ✨ Features

- **Conversational Planning:** Natural chat interface for building and refining your travel plans.
- **AI Itinerary Generation:** Uses Hugging Face models to create detailed, day-by-day travel itineraries.
- **Preferences Form:** Specify destinations, dates, budget, interests, and more.
- **Instant Previews:** See your generated itinerary, highlights, and local tips in real time.
- **Save & Recall Journeys:** Store your favorite plans for future reference.
- **Modern UI:** Built with Next.js 15, React 19, and Tailwind CSS 4 for a seamless experience.

---

## 🚀 Getting Started

1. **Clone the repository:**

   ```bash
   git clone https://github.com/lancer7178/Voyage-AI.git
   cd Voyage-AI/my-app
   ```

2. **Install dependencies:**

   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure environment variables:**

   - Copy `.env.example` to `.env.local` and add your Hugging Face API key:
     ```env
     HUGGINGFACE_API_KEY=your_huggingface_token
     HUGGINGFACE_MODEL=meta-llama/Meta-Llama-3.1-8B-Instruct
     ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛠️ Tech Stack

- [Next.js 15](https://nextjs.org/)
- [React 19](https://react.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Hugging Face Inference API](https://huggingface.co/inference-api)

---

## 📁 Project Structure

- `src/app/` – Main app, API routes, and UI components
- `src/components/` – Shared UI and layout components
- `public/` – Static assets and images
- `.env.example` – Environment variable template

---

## 🤖 AI Model Info

- Default model: `meta-llama/Meta-Llama-3.1-8B-Instruct` (configurable via `.env.local`)
- Uses Hugging Face's chat completion endpoint for itinerary generation

---

## 📜 License

MIT License. See [LICENSE](../LICENSE) for details.

---

## 💡 Credits

- Built by [lancer7178](https://github.com/lancer7178)
- Powered by [Hugging Face](https://huggingface.co/) and the open-source community
