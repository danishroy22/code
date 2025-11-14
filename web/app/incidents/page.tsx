'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Incident } from '@/types/incident';
import SimpleTable from '@/components/SimpleTable';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchIncidents() {
      const { data, error } = await supabase
        .from('incident')
        .select('*')
        .order('report_date', { ascending: false });

      if (!error && data) {
        setIncidents(data as Incident[]);
      }
      setLoading(false);
    }

    fetchIncidents();
  }, []);

  if (loading) {
    return (
      <div className="px-8 py-6 w-full space-y-8">
        <h1 className="text-3xl font-bold text-white">Incidents</h1>
        <p className="text-slate-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">All Incidents</h1>
        <p className="text-slate-400">Manage and track all reported incidents</p>
      </div>

      {incidents.length > 0 ? (
        <div className="rounded-lg border overflow-hidden" style={{
          backgroundColor: '#2B3150',
          borderColor: 'rgba(255,255,255,0.1)',
        }}>
          <SimpleTable incidents={incidents} showStatus={true} />
        </div>
      ) : (
        <div className="rounded-lg border p-8 text-center" style={{
          backgroundColor: '#2B3150',
          borderColor: 'rgba(255,255,255,0.1)',
        }}>
          <p className="text-slate-400">No incidents found</p>
        </div>
      )}
    </div>
  );
}
