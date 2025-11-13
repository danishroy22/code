'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { mockIncidents, getSeverityColor } from '@/data/mockIncidents';
import { supabase } from '@/lib/supabaseClient';
import Supercluster from 'supercluster';
import { calculatePriority, getPriorityColor } from '@/lib/priorityCalculator';

// You need to set your MapBox access token here
// Get one for free at https://www.mapbox.com/
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN_HERE';

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const clusterRef = useRef<Supercluster | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [incidents, setIncidents] = useState<typeof mockIncidents>([]);

  // Ensure component only renders on client
  useEffect(() => {
    setMounted(true);
  }, []);

  // Try to fetch incidents from Supabase (client-side anon key expected)
  useEffect(() => {
    if (!mounted) return;

    async function fetchIncidents() {
      try {
        console.log('Attempting to fetch incidents from Supabase...');
        console.log('Supabase client configured:', !!supabase);
        
        // If supabase client wasn't configured, this will fail silently and we'll keep mockIncidents
        // @ts-ignore
        if (!supabase || !supabase.from) {
          console.warn('Supabase client not configured - using mock data');
          return;
        }

        const { data, error } = await supabase
          .from('incident')
          .select('*')
          .limit(100);

        if (error) {
          console.error('Supabase fetch error (incidents):', error);
          return;
        }

        console.log('Fetched incidents from Supabase:', data?.length || 0, 'rows');

        if (!data || data.length === 0) {
          console.warn('No incidents found in database - using mock data');
          return;
        }

        // Map DB rows to the shape used by the map markers
        const rows = data.map((r: any) => ({
          id: r.incident_id ?? r.id ?? 0,
          type: r.type ?? 'unknown',
          title: r.title ?? r.name ?? 'Incident',
          severity: Number(r.severity) || 0,
          // Mapbox expects [lng, lat] as a tuple
          coordinates: [Number(r.longitude ?? r.lng ?? r.lon ?? 0), Number(r.latitude ?? r.lat ?? 0)] as [number, number],
          image: r.thumbnail ?? r.image ?? '',
          location: r.address ?? r.location ?? '',
          reportCount: Number(r.number_of_reports ?? r.no_of_reports ?? r.report_count ?? 0),
          upvotes: Number(r.no_of_upvotes ?? r.no_of_upvotes ?? r.upvotes ?? 0),
          age: r.report_date ? new Date(r.report_date).toLocaleString() : 'Unknown',
          status: r.status ?? 'reported'
        }));

        console.log('Mapped incidents:', rows);
        setIncidents(rows);
      } catch (err) {
        console.error('Error fetching incidents from Supabase:', err);
      }
    }

    fetchIncidents();
  }, [mounted]);

  // Create custom popup content
  const createPopupContent = (incident: typeof mockIncidents[0]) => {
    return `
      <div class="incident-popup" style="width: 310px; font-family: 'Figtree', sans-serif;">
        <div style="border-radius: 8px; overflow: hidden; margin-bottom: 15px;">
          <img 
            src="${incident.image}" 
            alt="${incident.title}"
            style="width: 100%; height: 160px; object-fit: cover; display: block;"
          />
        </div>
        
        <div style="display: flex; justify-content: space-between; align-items: flex-end;">
          <div style="flex: 1;">
            <div style="margin-bottom: 19px;">
              <h3 style="
                margin: 0 0 2px 0;
                font-size: 20px;
                font-weight: 600;
                color: #111111;
                letter-spacing: -0.6px;
              ">${incident.title}</h3>
              <p style="
                margin: 0;
                font-size: 12px;
                font-weight: 500;
                color: #737373;
                letter-spacing: -0.36px;
              ">${incident.age} old</p>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="flex-shrink: 0;">
                  <path d="M8 8.66667C8.73638 8.66667 9.33333 8.06971 9.33333 7.33333C9.33333 6.59695 8.73638 6 8 6C7.26362 6 6.66667 6.59695 6.66667 7.33333C6.66667 8.06971 7.26362 8.66667 8 8.66667Z" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M8 14C10 11.3333 13.3333 9.07619 13.3333 7.33333C13.3333 4.38781 10.9455 2 8 2C5.05448 2 2.66667 4.38781 2.66667 7.33333C2.66667 9.07619 6 11.3333 8 14Z" stroke="#111111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span style="
                  font-size: 14px;
                  font-weight: 500;
                  color: #111111;
                  letter-spacing: -0.42px;
                ">${incident.location}</span>
              </div>
              
              <div style="display: flex; align-items: center; gap: 6px;">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style="flex-shrink: 0;">
                  <rect x="2" y="2.66667" width="12" height="10.6667" rx="2" stroke="#111111" stroke-width="1.5"/>
                  <path d="M10.6667 2.66667V4.66667" stroke="#111111" stroke-width="1.5" stroke-linecap="round"/>
                  <path d="M5.33333 2.66667V4.66667" stroke="#111111" stroke-width="1.5" stroke-linecap="round"/>
                  <path d="M2 7.33333H14" stroke="#111111" stroke-width="1.5"/>
                </svg>
                <span style="
                  font-size: 14px;
                  font-weight: 500;
                  color: #111111;
                  letter-spacing: -0.42px;
                ">${incident.reportCount} Reports</span>
              </div>
            </div>
          </div>
          
          <div style="
            background-color: #2b3150;
            padding: 8px;
            border-radius: 8px;
            box-shadow: 0px 1px 6.1px 0px rgba(0,0,0,0.25);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-width: 48px;
          ">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M8 20L16 12L24 20" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span style="
              font-size: 14px;
              font-weight: 500;
              color: white;
              letter-spacing: -0.42px;
              margin-top: 4px;
            ">${incident.upvotes}</span>
          </div>
        </div>
      </div>
    `;
  };

  // Initialize map once
  useEffect(() => {
    if (map.current || !mounted) return;
    
    if (mapContainer.current) {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [57.5424, -20.3235], // Curepipe, Mauritius coordinates [longitude, latitude]
        zoom: 11.52,
        attributionControl: false // Remove attribution for cleaner look
      });

      // Add navigation controls (zoom buttons)
      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

      map.current.on('load', () => {
        setMapLoaded(true);
      });
    }

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [mounted]);

  // Update markers whenever incidents change
  useEffect(() => {
    if (!mapLoaded || !map.current || incidents.length === 0) return;

    // Initialize supercluster
    const cluster = new Supercluster({
      radius: 60,
      maxZoom: 16,
    });

    // Convert incidents to GeoJSON features
    const points = incidents.map((incident) => ({
      type: 'Feature' as const,
      properties: { incident },
      geometry: {
        type: 'Point' as const,
        coordinates: incident.coordinates,
      },
    }));

    cluster.load(points);
    clusterRef.current = cluster;

    const updateMarkers = () => {
      if (!map.current || !clusterRef.current) return;

      const bounds = map.current.getBounds();
      if (!bounds) return;
      
      const bbox: [number, number, number, number] = [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth(),
      ];
      const zoom = Math.floor(map.current.getZoom());

      // Get clusters and points for current view
      const clusters = clusterRef.current.getClusters(bbox, zoom);

      // Clear existing markers
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];

      clusters.forEach((cluster) => {
        const [lng, lat] = cluster.geometry.coordinates;
        const properties = cluster.properties;

        if (properties.cluster) {
          // This is a cluster
          const count = properties.point_count;
          
          // Create cluster marker
          const el = document.createElement('div');
          el.className = 'cluster-marker';
          el.style.width = '50px';
          el.style.height = '50px';
          el.style.borderRadius = '50%';
          el.style.backgroundColor = '#FF6B6B';
          el.style.color = 'white';
          el.style.display = 'flex';
          el.style.alignItems = 'center';
          el.style.justifyContent = 'center';
          el.style.fontSize = '16px';
          el.style.fontWeight = 'bold';
          el.style.cursor = 'pointer';
          el.style.border = '3px solid white';
          el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
          el.textContent = count.toString();

          const marker = new mapboxgl.Marker({ element: el })
            .setLngLat([lng, lat])
            .addTo(map.current!);

          // Zoom in on cluster click
          el.addEventListener('click', () => {
            const expansionZoom = clusterRef.current!.getClusterExpansionZoom(properties.cluster_id);
            map.current!.flyTo({
              center: [lng, lat],
              zoom: expansionZoom,
            });
          });

          markersRef.current.push(marker);
        } else {
          // This is a single point
          const incident = properties.incident;
          
          // Calculate priority score for this incident
          const priority = calculatePriority({
            severity: incident.severity || 5,
            reportCount: incident.upvotes || 1,
            latitude: incident.coordinates[1],
            longitude: incident.coordinates[0],
            reportDate: incident.reportDate || new Date().toISOString(),
          });
          
          const markerColor = getPriorityColor(priority.priorityScore);

          const popup = new mapboxgl.Popup({
            offset: 25,
            closeButton: true,
            closeOnClick: false,
            maxWidth: 'none',
            className: 'incident-popup-container',
          }).setHTML(createPopupContent(incident));

          const marker = new mapboxgl.Marker({
            color: markerColor,
            scale: 1.0,
          })
            .setLngLat([lng, lat])
            .setPopup(popup)
            .addTo(map.current!);

          markersRef.current.push(marker);
        }
      });
    };

    // Update markers on load
    updateMarkers();

    // Update markers when map moves or zooms
    map.current.on('moveend', updateMarkers);
    map.current.on('zoomend', updateMarkers);

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      if (map.current) {
        map.current.off('moveend', updateMarkers);
        map.current.off('zoomend', updateMarkers);
      }
    };
  }, [mapLoaded, incidents]);

  return (
    <>
      {/* Map Container */}
      <div 
        ref={mapContainer} 
        className="w-full h-screen"
        suppressHydrationWarning
      />
      
      {/* Custom CSS for popup */}
      <style jsx global suppressHydrationWarning>{`
        .mapboxgl-popup-content {
          padding: 20px !important;
          border-radius: 4px !important;
          border: 1px solid #31385b !important;
          box-shadow: 0 2px 12px rgba(0,0,0,0.2) !important;
        }
        
        .mapboxgl-popup-close-button {
          font-size: 20px !important;
          padding: 0 8px !important;
          color: #111111 !important;
        }
        
        .mapboxgl-popup-close-button:hover {
          background-color: rgba(0,0,0,0.05) !important;
        }
        
        .mapboxgl-popup-tip {
          border-top-color: white !important;
        }
      `}</style>
    </>
  );
}
