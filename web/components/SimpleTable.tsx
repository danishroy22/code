'use client';

import { Incident } from '@/types/incident';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

interface SimpleTableProps {
  incidents: Incident[];
  showStatus?: boolean;
}

export default function SimpleTable({
  incidents,
  showStatus = true,
}: SimpleTableProps) {
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (
    incidentId: number,
    newStatus: string
  ) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('incident')
        .update({ status: newStatus })
        .eq('incident_id', incidentId);

      if (!error) {
        // Refetch or update local state as needed
        window.location.reload();
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overflow-x-auto rounded-lg border" style={{
      backgroundColor: '#1B2030',
      borderColor: 'rgba(255,255,255,0.08)',
    }}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b" style={{
            backgroundColor: '#1F2335',
            borderColor: 'rgba(255,255,255,0.08)',
          }}>
            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300">
              Title
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300">
              Address
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300">
              Reports
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300">
              Upvotes
            </th>
            {showStatus && (
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300">
                Status
              </th>
            )}
            <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300">
              Date
            </th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((inc) => (
            <tr
              key={inc.incident_id}
              className="border-b transition-colors hover:bg-[#2B3150]"
              style={{
                borderColor: 'rgba(255,255,255,0.08)',
              }}
            >
              <td className="px-6 py-4 text-white font-medium">{inc.title}</td>
              <td className="px-6 py-4 text-slate-400">{inc.address}</td>
              <td className="px-6 py-4 text-slate-400">{inc.number_of_reports}</td>
              <td className="px-6 py-4 text-slate-400">{inc.no_of_upvotes}</td>
              {showStatus && (
                <td className="px-6 py-4">
                  <select
                    value={inc.status}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                      handleStatusChange(inc.incident_id, e.target.value)
                    }
                    disabled={loading}
                    className="rounded px-2 py-1 text-xs border transition-colors disabled:opacity-50 text-white font-medium"
                    style={{
                      backgroundColor: '#1F2335',
                      borderColor: 'rgba(255,255,255,0.15)',
                    }}
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </td>
              )}
              <td className="px-6 py-4 text-slate-400 text-xs">
                {new Date(inc.report_date).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
