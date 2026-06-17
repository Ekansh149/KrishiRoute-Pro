# 🌾 Krishi-Route — Profit & Logistics Optimizer for Farmers

> 🚜 Google Maps for Farmer Profit Optimization & Cooperative Ride-sharing

Krishi-Route is a geospatial decision-support platform that helps farmers choose **the most profitable mandi** instead of the nearest one, and coordinate collaborative crop transportation to minimize logistics costs.

---

## 📌 Problem Statement

Most farmers in India sell their crops at the nearest mandi without comparing prices across nearby markets. This results in a loss of **₹5,000 – ₹10,000 per trip** due to:
* No profit calculation.
* Transport cost uncertainty.
* Lack of price comparison tools.
* Individual transportation costs (underutilized vehicle capacity).

Krishi-Route solves this by recommending the mandi that **maximizes net profit**, and providing a **cooperative ride-sharing portal** for shared logistics.

---

## ✨ Key Features

✅ **Smart Mandi Recommendation**: Profit-maximization based on live market pricing and transport estimates.  
✅ **Geospatial Route Visualization**: Map-based route tracking with driving/aerial distance estimates.  
✅ **Multi-Language Support (Vernacular)**: Toggle dynamically between **English, Hindi (हिंदी), Punjabi (ਪੰਜਾਬੀ), Marathi (मराठी), and Telugu (తెలుగు)**.  
✅ **Clerk Authentication & Roles**: Onboarding flow supporting dedicated **Farmer** and **Transporter** profiles.  
✅ **Logistics Cost-Sharing System**: Transporters publish rides, farmers book slots, and transport expenses are split equally among participants.  
✅ **Dynamic Geocoding Cache & Mock Fallback**: In-memory caching with a mock database fallback for Gov API reliability.  

---

## 🏗 Tech Stack

### Frontend
* React.js (Vite, TypeScript)
* Leaflet & React-Leaflet (Maps)
* Clerk Auth (`@clerk/clerk-react`)
* TailwindCSS & Framer Motion

### Backend
* Node.js & Express.js
* MongoDB & Mongoose
* OpenStreetMap & OSRM (routing engine)

---

## 🛠 Local Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/code-Kartik-Rathore/Krishi-Route1.git
cd Krishi-Route1
```

### 2️⃣ Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/krishiroute

# Clerk API Secret Key (Optional)
CLERK_SECRET_KEY=your_clerk_secret_key_here

# Government API (data.gov.in) API Keys
# GOVERNMENT_API_KEY=your_api_key_here
# GOVERNMENT_API_URL=https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070
```

Start the backend:
```bash
npm run dev
```

### 3️⃣ Frontend Setup
```bash
cd ../frontend
npm install
```

Create a `.env` file inside the `frontend` folder:
```env
# Clerk API Publishable Key
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
```

Start the frontend:
```bash
npm run dev
```

---

## 📂 Project Structure
```text
Krishi-Route
│── backend
│   ├── models/            # MongoDB Schemas (User, Ride)
│   ├── routes/            # API Endpoints (calculateProfit, auth, rides)
│   ├── server.js          # Express server with DB connection
│   └── .env               # Backend environment keys
│
│── frontend
│   ├── src/
│   │   ├── components/    # Reusable UI (Navbar, ProtectedRoute, ProfitCard)
│   │   ├── context/       # State managers (LanguageContext)
│   │   ├── locales/       # Vernacular dictionaries (en, hi, pa, mr, te)
│   │   ├── pages/         # View dashboards (Landing, RoleSelection, LogisticsDashboard)
│   │   ├── App.tsx        # React-Router routes setup
│   │   └── main.tsx       # Root mounting with Providers
│   └── .env               # Frontend environment keys
```

---

## 👥 Contributors (Team Lazy Loaders)

Built for Hackathon – Problem Statement 6.
* Kartik Rathore (Team Leader)
* Kanishk Gupta
* Ekansh Aggarwal
* Himanshu Yadav
