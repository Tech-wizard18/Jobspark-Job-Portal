import React from 'react';

export default function MatchScoreBadge({ score }) {
  if (score === null || score === undefined) return null;

  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444';
  const label = score >= 70 ? 'Great Match' : score >= 40 ? 'Partial Match' : 'Low Match';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        border: `3px solid ${color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: 13, color
      }}>
        {score}%
      </div>
      <span style={{ color, fontWeight: 600, fontSize: 13 }}>{label}</span>
    </div>
  );
}
