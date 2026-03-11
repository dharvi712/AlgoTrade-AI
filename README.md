# AlgoTrade AI 📈🤖

AlgoTrade AI is a professional-grade paper trading platform powered by Gemini AI. It allows users to master the financial markets with AI-driven precision, real-time data, and automated trade execution in a risk-free environment.

![AlgoTrade AI Splash](https://picsum.photos/seed/trading/1200/600)

## 🚀 Features

- **AI-Driven Predictions**: Leverage Google's Gemini AI to analyze market trends and get instant trade signals.
- **Real-Time Paper Trading**: Execute trades with virtual currency using live market data from Yahoo Finance.
- **Portfolio Tracking**: Monitor your gains, losses, and asset allocation with interactive charts powered by Recharts.
- **Automated Trading**: Set up AI-powered bots to execute trades based on your strategy.
- **Secure Authentication**: Robust user accounts and data persistence powered by Firebase.
- **Modern UI**: A sleek, dark-themed interface built with Tailwind CSS and Framer Motion.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express.
- **Database & Auth**: Firebase (Firestore & Authentication).
- **AI Engine**: Google Gemini AI (@google/genai).
- **Market Data**: Yahoo Finance API.

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/algo-trade-ai.git
   cd algo-trade-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add your keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   # Add your Firebase config if not using firebase-applet-config.json
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

## 🌐 Deployment

### Vercel (Recommended)
This project is pre-configured for Vercel.
1. Push your code to GitHub.
2. Connect your repository to Vercel.
3. Add your environment variables in the Vercel dashboard.
4. Deploy!

### Cloud Run
You can also deploy this as a containerized application to Google Cloud Run.

## 📄 License

This project is licensed under the Apache-2.0 License.

---
Built with ❤️ using Google AI Studio.
