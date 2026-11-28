# WanderSync — Interactive Travel Planner

A full-stack trip-planning web application built with **React (Vite)**, **Node.js/Express**, **MongoDB**, and **Google Maps & Places APIs**.

## Core Features
- **Interactive Map**: Pins all itinerary locations with Google Maps integration and quick pin switching.
- **Chronological Itinerary Timeline**: Vertical, day-by-day activity timeline with ratings, categories, and editable notes.
- **Server-Side Budget vs. Actual Tracker**: All budget totals, variances, remaining funds, and status thresholds (`on-track`, `near-limit`, `over-budget`) are computed on the backend and reflected in a live top progress bar.
- **Google Places Integration**: Backend service fetches place coordinates, addresses, and ratings (with graceful fallback for key-free demos).

## Two Additional Features Implemented
1. **Context-Aware AI Travel Assistant**: Server-side chatbot that inspects the user's live trip budget and schedule, answers queries, and offers one-click activity additions to the itinerary.
2. **Travel Documents Vault & Smart Packing Checklist**: Stores flight/hotel/ID references in MongoDB and auto-generates a tailored packing checklist based on trip activity categories.

## Setup & Run
1. **Backend**:
   ```bash
   cd server
   npm install
   # Configure .env (PORT, MONGO_URI, GOOGLE_MAPS_API_KEY)
   npm start