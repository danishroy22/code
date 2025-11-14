'use client';

import { supabase } from '@/lib/supabaseClient';
import { Incident } from '@/types/incident';
import SimpleTable from '@/components/SimpleTable';
import StatCard from '@/components/StatCard';
import { useEffect, useState } from 'react';

export default function ReportsPage() {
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

  // Calculate metrics
  const totalReports = incidents.reduce(
    (sum: number, inc: Incident) => sum + inc.number_of_reports,
    0
  );

  // Categorize by address type (simple heuristic)
  const water = incidents.filter((i: Incident) =>
    i.address?.toLowerCase().includes('water')
  ).length;
  const electricity = incidents.filter((i: Incident) =>
    i.address?.toLowerCase().includes('electric')
  ).length;
  const pothole = incidents.filter((i: Incident) =>
    i.address?.toLowerCase().includes('pothole') ||
    i.address?.toLowerCase().includes('road') ||
    i.address?.toLowerCase().includes('rda')
  ).length;

  // Average reports per day
  const avgReportsPerDay =
    incidents.length > 0
      ? (totalReports / Math.max(incidents.length, 1)).toFixed(1)
      : '0';

  const downloadCSV = () => {
    const headers = [
      'Title',
      'Address',
      'Latitude',
      'Longitude',
      'Reports',
      'Upvotes',
      'Status',
      'Date',
    ];
    const rows = incidents.map((inc) => [
      inc.title,
      inc.address,
      inc.latitude,
      inc.longitude,
      inc.number_of_reports,
      inc.no_of_upvotes,
      inc.status,
      new Date(inc.report_date).toLocaleDateString(),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row: any[]) =>
        row
          .map((cell: any) =>
            typeof cell === 'string' && cell.includes(',')
              ? `"${cell}"`
              : cell
          )
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mauguard-incidents-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="px-8 py-6 w-full space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Reports</h1>
          <p className="text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 w-full space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Reports</h1>
        <p className="text-slate-400">Metrics and incident analysis</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard
          label="Total Reports"
          value={totalReports}
          color="blue"
        />
        <StatCard
          label="Water Issues"
          value={water}
          color="blue"
        />
        <StatCard
          label="Electricity Issues"
          value={electricity}
          color="amber"
        />
        <StatCard
          label="Pothole Issues"
          value={pothole}
          color="red"
        />
      </div>

      {/* Download Button */}
      <div className="flex gap-4">
        <button
          onClick={downloadCSV}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          Download CSV
        </button>
      </div>

      {/* All Incidents Table */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-6">All Incidents</h2>
        {incidents.length > 0 ? (
          <div className="rounded-lg border overflow-hidden" style={{
            backgroundColor: '#2B3150',
            borderColor: 'rgba(255,255,255,0.1)',
          }}>
            <SimpleTable incidents={incidents} showStatus={false} />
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
    </div>
  );
}
