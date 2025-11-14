'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Incident } from '@/types/incident';
import StatCard from '@/components/StatCard';

export default function Dashboard() {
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
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400">Overview of infrastructure incidents</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

      <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
        <p className="text-slate-400">Monitor incidents from the Incidents page</p>
      </div>
    </div>
  );
}
