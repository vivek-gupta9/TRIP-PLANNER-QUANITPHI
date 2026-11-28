/**
 * Server-side Budget vs. Actual computation engine
 */
const calculateTripBudget = (trip) => {
  const totalBudget = Number(trip.totalBudget) || 0;
  const activities = trip.activities || [];

  let totalEstimated = 0;
  let totalActual = 0;
  const categoryBreakdown = {};

  for (const act of activities) {
    const est = Number(act.estimatedCost) || 0;
    const actual = Number(act.actualCost) || 0;
    const cat = act.category || 'Other';

    totalEstimated += est;
    totalActual += actual;

    if (!categoryBreakdown[cat]) {
      categoryBreakdown[cat] = { estimated: 0, actual: 0, count: 0 };
    }
    categoryBreakdown[cat].estimated += est;
    categoryBreakdown[cat].actual += actual;
    categoryBreakdown[cat].count += 1;
  }

  // Use actual if spent, otherwise track against estimated for progress
  const activeSpend = totalActual > 0 ? totalActual : totalEstimated;
  const remainingBudget = totalBudget - activeSpend;
  const variance = totalActual - totalEstimated;
  const percentUsed =
    totalBudget > 0 ? Math.min(Math.round((activeSpend / totalBudget) * 100), 100) : 0;
  const rawPercent =
    totalBudget > 0 ? Math.round((activeSpend / totalBudget) * 100) : 0;

  let status = 'on-track';
  if (rawPercent > 100) status = 'over-budget';
  else if (rawPercent >= 80) status = 'near-limit';

  return {
    totalBudget,
    totalEstimated: Number(totalEstimated.toFixed(2)),
    totalActual: Number(totalActual.toFixed(2)),
    remainingBudget: Number(remainingBudget.toFixed(2)),
    variance: Number(variance.toFixed(2)),
    percentUsed,
    rawPercent,
    status,
    categoryBreakdown,
  };
};

module.exports = { calculateTripBudget };