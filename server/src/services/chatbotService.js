const { calculateTripBudget } = require('./budgetService');

const generateChatResponse = (message, trip) => {
  const text = (message || '').toLowerCase();
  const budget = calculateTripBudget(trip);
  const dest = trip.destination || 'your destination';
  const activityCount = trip.activities?.length || 0;

  // 1. Budget-related queries
  if (text.includes('budget') || text.includes('cost') || text.includes('spend') || text.includes('money')) {
    const advice =
      budget.status === 'over-budget'
        ? `You are over budget by ${trip.currency} ${Math.abs(budget.remainingBudget)}. Consider swapping one paid attraction for a free walking tour.`
        : budget.status === 'near-limit'
        ? `Heads up — you've used ${budget.rawPercent}% of your ${trip.currency} ${budget.totalBudget} budget. Keep remaining meals/transport under ${trip.currency} ${budget.remainingBudget}.`
        : `You're in great shape! You have ${trip.currency} ${budget.remainingBudget} remaining out of ${trip.currency} ${budget.totalBudget} (${budget.rawPercent}% used).`;

    return {
      reply: `**Budget Check for ${trip.name}:**\n• Planned (Estimated): ${trip.currency} ${budget.totalEstimated}\n• Actual Spent: ${trip.currency} ${budget.totalActual}\n• ${advice}`,
      suggestedActivity: null,
    };
  }

  // 2. Food / restaurant recommendations
  if (text.includes('food') || text.includes('eat') || text.includes('restaurant') || text.includes('dinner')) {
    const baseLat = trip.activities?.[0]?.lat || 48.8566;
    const baseLng = trip.activities?.[0]?.lng || 2.3522;
    return {
      reply: `For **${dest}**, I recommend adding a local culinary stop to experience regional flavors without breaking your budget. Click **"Add to Itinerary"** below to pin it directly!`,
      suggestedActivity: {
        title: `Local Street Food & Bistro Tour`,
        locationName: `${dest} Old Town Market`,
        address: `Central District, ${dest}`,
        lat: Number((baseLat + 0.008).toFixed(4)),
        lng: Number((baseLng + 0.006).toFixed(4)),
        rating: 4.7,
        dayNumber: Math.max(1, activityCount > 0 ? trip.activities[activityCount - 1].dayNumber : 1),
        date: trip.startDate,
        time: '19:30',
        category: 'Food',
        estimatedCost: 45,
        actualCost: 0,
        notes: 'Recommended by AI Travel Assistant — try local specialties.',
      },
    };
  }

  // 3. Suggest activity / itinerary help
  if (text.includes('suggest') || text.includes('idea') || text.includes('plan') || text.includes('do')) {
    const baseLat = trip.activities?.[0]?.lat || 48.8566;
    const baseLng = trip.activities?.[0]?.lng || 2.3522;
    return {
      reply: `Here's a top-rated sunset experience for **${dest}** that fits nicely into your schedule. You can add it to your timeline in one click:`,
      suggestedActivity: {
        title: `Sunset Viewpoint & Heritage Walk`,
        locationName: `${dest} Scenic Overlook`,
        address: `Historic Quarter, ${dest}`,
        lat: Number((baseLat - 0.006).toFixed(4)),
        lng: Number((baseLng + 0.009).toFixed(4)),
        rating: 4.8,
        dayNumber: 1,
        date: trip.startDate,
        time: '17:30',
        category: 'Sightseeing',
        estimatedCost: 25,
        actualCost: 0,
        notes: 'Best visited 45 minutes before sunset for photos.',
      },
    };
  }

  // 4. Packing / documents help
  if (text.includes('pack') || text.includes('doc') || text.includes('checklist')) {
    return {
      reply: `You currently have **${trip.travelDocs?.length || 0} travel documents** stored and **${trip.packingList?.length || 0} packing items**. Open the **Docs & Packing Vault** tab to auto-generate a smart packing checklist tailored to ${dest}!`,
      suggestedActivity: null,
    };
  }

  // Default helpful response
  return {
    reply: `I'm your AI Travel Assistant for **${trip.name}** (${dest}). You currently have **${activityCount} activities** planned and **${trip.currency} ${budget.remainingBudget}** remaining.\n\nTry asking me:\n• *"Check my budget"*\n• *"Suggest a food spot"*\n• *"Give me an activity idea"*\n• *"What should I pack?"*`,
    suggestedActivity: null,
  };
};

const generateSmartPackingList = (trip) => {
  const baseItems = [
    'Passport / Government ID',
    'Flight & Hotel Confirmations',
    'Phone Charger & Power Bank',
    'Universal Travel Adapter',
    'Comfortable Walking Shoes',
    'Basic First-Aid & Medications',
    'Reusable Water Bottle',
    'Daypack / Sling Bag',
  ];

  const categories = new Set((trip.activities || []).map((a) => a.category));
  if (categories.has('Activity') || categories.has('Sightseeing')) {
    baseItems.push('Sunglasses & Sunscreen', 'Camera / Extra Storage');
  }
  if (categories.has('Food')) {
    baseItems.push('Smart-Casual Dinner Outfit');
  }

  return baseItems.map((item) => ({ item, packed: false }));
};

module.exports = { generateChatResponse, generateSmartPackingList };