import { useState } from 'react';
import { Wallet, Edit2, Check } from 'lucide-react';

export default function BudgetTracker({ trip, onUpdateBudget }) {
  const [editing, setEditing] = useState(false);
  const [budgetInput, setBudgetInput] = useState(trip.totalBudget);

  const summary = trip.budgetSummary || {
    totalBudget: trip.totalBudget,
    totalEstimated: 0,
    totalActual: 0,
    remainingBudget: trip.totalBudget,
    percentUsed: 0,
    rawPercent: 0,
    status: 'on-track',
  };

  const currency = trip.currency || 'USD';

  const statusConfig = {
    'on-track': { label: 'On Track', badge: 'badge-success', bar: 'linear-gradient(90deg, #10b981, #14b8a6)' },
    'near-limit': { label: 'Near Limit', badge: 'badge-warning', bar: 'linear-gradient(90deg, #f59e0b, #fbbf24)' },
    'over-budget': { label: 'Over Budget', badge: 'badge-danger', bar: 'linear-gradient(90deg, #ef4444, #f87171)' },
  }[summary.status] || { label: 'On Track', badge: 'badge-success', bar: '#10b981' };

  const handleSave = () => {
    onUpdateBudget(Number(budgetInput));
    setEditing(false);
  };

  return (
    <section className="budget-card">
      <div className="budget-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Wallet size={22} color="#818cf8" />
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              Trip Budget — {trip.name}
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              {trip.destination} • {trip.startDate} to {trip.endDate}
            </span>
          </div>
          <span className={`badge ${statusConfig.badge}`}>
            {statusConfig.label} ({summary.rawPercent}%)
          </span>
        </div>

        <div className="budget-stats">
          <div className="stat-item">
            <span>Total Budget</span>
            {editing ? (
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', marginTop: '2px' }}>
                <input
                  type="number"
                  className="inline-input"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                />
                <button className="btn btn-primary" style={{ padding: '5px 8px' }} onClick={handleSave}>
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {currency} {summary.totalBudget}
                <button
                  className="btn-ghost"
                  style={{ padding: '2px 4px' }}
                  onClick={() => {
                    setBudgetInput(trip.totalBudget);
                    setEditing(true);
                  }}
                  title="Edit Total Budget"
                >
                  <Edit2 size={13} />
                </button>
              </strong>
            )}
          </div>

          <div className="stat-item">
            <span>Estimated</span>
            <strong style={{ color: '#a5b4fc' }}>{currency} {summary.totalEstimated}</strong>
          </div>

          <div className="stat-item">
            <span>Actual Spent</span>
            <strong style={{ color: '#38bdf8' }}>{currency} {summary.totalActual}</strong>
          </div>

          <div className="stat-item">
            <span>Remaining</span>
            <strong style={{ color: summary.remainingBudget < 0 ? '#f87171' : '#34d399' }}>
              {currency} {summary.remainingBudget}
            </strong>
          </div>
        </div>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${summary.percentUsed}%`, background: statusConfig.bar }}
        />
      </div>
    </section>
  );
}