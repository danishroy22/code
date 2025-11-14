'use client';

interface StatCardProps {
  label: string;
  value: string | number;
  color?: 'blue' | 'amber' | 'green' | 'red';
}

export default function StatCard({
  label,
  value,
  color = 'blue',
}: StatCardProps) {
  const colorClasses = {
    blue: 'border-blue-500/30',
    amber: 'border-yellow-500/30',
    green: 'border-green-500/30',
    red: 'border-red-500/30',
  };

  return (
    <div
      className={`rounded-lg border p-6 ${colorClasses[color]}`}
      style={{
        backgroundColor: '#1F2335',
        borderColor: 'rgba(255,255,255,0.08)',
      }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="text-3xl font-bold text-white mt-2">{value}</p>
        </div>
      </div>
    </div>
  );
}
