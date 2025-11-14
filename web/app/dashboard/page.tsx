'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Incident } from '@/types/incident';
import StatCard from '@/components/StatCard';

export default function DashboardPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchIncidents() {
      const { data, error } = await supabase
        .from('incident')
        .select('*');

      if (!error && data) {
        setIncidents(data as Incident[]);
      }
      setLoading(false);
    }

    fetchIncidents();
  }, []);

  const totalIncidents = incidents.length;
  const activeIncidents = incidents.filter(i => i.status === 'in_progress').length;
  const completedIncidents = incidents.filter(i => i.status === 'done').length;
  const criticalCount = incidents.filter(i => i.severity >= 8).length;

  if (loading) {
    return (
      <div className="px-8 py-6 w-full space-y-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400">Overview of infrastructure incidents</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard
          label="Total Incidents"
          value={totalIncidents}
          color="blue"
        />
        <StatCard
          label="Active"
          value={activeIncidents}
          color="amber"
        />
        <StatCard
          label="Completed"
          value={completedIncidents}
          color="green"
        />
        <StatCard
          label="Critical"
          value={criticalCount}
          color="red"
        />
      </div>

      <div className="rounded-lg p-8" style={{
        backgroundColor: '#2B3150',
        borderColor: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        <h2 className="text-xl font-semibold text-white mb-6">Key Metrics</h2>
        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="text-slate-400">Avg Reports per Incident</p>
            <p className="text-2xl font-bold text-white mt-2">
              {incidents.length > 0 
                ? (incidents.reduce((sum, i) => sum + i.number_of_reports, 0) / incidents.length).toFixed(1)
                : '0'
              }
            </p>
          </div>
          <div>
            <p className="text-slate-400">Total Reports</p>
            <p className="text-2xl font-bold text-white mt-2">
              {incidents.reduce((sum, i) => sum + i.number_of_reports, 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
