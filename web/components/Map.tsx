'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import * as turf from '@turf/turf';
import { supabase } from '@/lib/supabaseClient';
import { mockIncidents } from '@/data/mockIncidents';

mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN_HERE';

/* ===================== BASE LOCATIONS ===================== */
const BASES = {
  CWA: [
    { name: 'CWA Port Louis', coords: [57.498, -20.164] },
    { name: 'CWA Pamplemousses', coords: [57.5702, -20.1005] },
    { name: 'CWA Flacq', coords: [57.717, -20.189] },
    { name: 'CWA Rose Belle', coords: [57.604, -20.409] },
    { name: 'CWA Souillac', coords: [57.526, -20.519] },
  ],
  CEB: [
    { name: 'CEB Curepipe', coords: [57.526, -20.319] },
    { name: 'CEB Flacq', coords: [57.715, -20.187] },
    { name: 'CEB Goodlands', coords: [57.644, -20.037] },
    { name: 'CEB Port Louis', coords: [57.494, -20.164] },
    { name: 'CEB Mahebourg', coords: [57.695, -20.411] },
  ],
  RDA: [
    { name: 'RDA Terre Rouge', coords: [57.526, -20.125] },
    { name: 'RDA Flacq', coords: [57.716, -20.189] },
    { name: 'RDA Rose Belle', coords: [57.605, -20.408] },
    { name: 'RDA Phoenix', coords: [57.491, -20.288] },
  ],
} as const;

type Organization = keyof typeof BASES;

const ORG_COLOR: Record<Organization, string> = {
  CWA: '#00C4FF',
  CEB: '#FFD43B',
  RDA: '#FF4D4D',
};

/* ===================== TYPES ===================== */
interface Incident {
  id: string;
  type: string;
  title: string;
  coordinates: [number, number];
  image: string;
  location: string;
  reportCount: number;
  upvotes: number;
  age: string;
  status: string;
}

interface RouteInfo {
  incident: string;
  org: Organization;
  base: string;
  distance: number;
  duration: number;
  geometry?: any;
  steps?: any[];
  routeId?: string;
}

interface NavigationState {
  activeRouteId: string | null;
  watchId: number | null;
  currentIndex: number;
  isAnimating: boolean;
}

/* ===================== HELPERS ===================== */
function detectOrg(type: string): Organization | null {
  const t = type.toLowerCase();
  if (t.includes('water') || t.includes('leak') || t.includes('pipe')) return 'CWA';
  if (t.includes('electric') || t.includes('power') || t.includes('cable')) return 'CEB';
  if (t.includes('pothole') || t.includes('road') || t.includes('rda')) return 'RDA';
  return null;
}

function getManeuvierIcon(maneuver: string): string {
  if (!maneuver) return '▶';
  if (maneuver.includes('turn right')) return '↱';
  if (maneuver.includes('turn left')) return '↲';
  if (maneuver.includes('slight right')) return '↝';
  if (maneuver.includes('slight left')) return '↞';
  if (maneuver.includes('u-turn')) return '↩';
  if (maneuver.includes('arrive')) return '⛔';
  return '▶';
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

function incidentPopup(inc: Incident) {
  return `
    <div style="width:320px;font-family:'Figtree',sans-serif;
      background:#fff;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,0.25);overflow:hidden;">
      <img src="${inc.image}" alt="${inc.title}" style="width:100%;height:180px;object-fit:cover;">
      <div style="padding:12px 16px;">
        <h3 style="margin:0 0 6px;font-size:16px;font-weight:600;color:#222;">${inc.title}</h3>
        <p style="margin:0;color:#777;font-size:12px;">${inc.age} • ${inc.status}</p>
        <p style="margin:6px 0 4px 0;font-size:14px;color:#333;">📍 ${inc.location || inc.type}</p>
        <div style="display:flex;justify-content:space-between;font-size:13px;color:#444;margin-top:6px;">
          <span>📊 ${inc.reportCount} reports</span>
          <span>👍 ${inc.upvotes} upvotes</span>
        </div>
      </div>
    </div>
  `;
}

/* ===================== COMPONENT ===================== */
export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mounted, setMounted] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [routes, setRoutes] = useState<RouteInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [navigationProgress, setNavigationProgress] = useState(0);
  const [isArrived, setIsArrived] = useState(false);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const vehicleMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const navigationRef = useRef<NavigationState>({
    activeRouteId: null,
    watchId: null,
    currentIndex: 0,
    isAnimating: false,
  });
  const stepIndexRef = useRef(0);
  const lastZoomRef = useRef(0);
  const driverMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const currentLocationRef = useRef<[number, number] | null>(null);

  /* ---------- CLIENT-SIDE ONLY ---------- */
  useEffect(() => {
    setMounted(true);
  }, []);

  /* ---------- MAP INIT ---------- */
  useEffect(() => {
    if (!mounted || map.current || !mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11', // back to dark mode
      center: [57.55, -20.25],
      zoom: 9.3,
      attributionControl: false,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.on('load', () => setMapReady(true));
  }, [mounted]);

  /* ---------- FETCH INCIDENTS ---------- */
  useEffect(() => {
    async function fetchIncidents() {
      const { data, error } = await supabase
        .from('incident')
        .select('*')
        .limit(200);

      if (error || !data) {
        console.warn('Using mock incidents fallback');
        setIncidents(mockIncidents as any);
        return;
      }

      const mapped: Incident[] = data.map((r: any) => ({
        id: r.incident_id,
        type: r.address || 'Unknown',
        title: r.title,
        coordinates: [Number(r.longitude), Number(r.latitude)],
        image: r.thumbnail || '',
        location: r.address || r.type || '',
        reportCount: r.number_of_reports || 0,
        upvotes: r.no_of_upvotes || 0,
        age: r.report_date
          ? new Date(r.report_date).toLocaleDateString()
          : 'Unknown',
        status: 'reported',
      }));
      setIncidents(mapped);
    }
    fetchIncidents();
  }, []);

  /* ---------- DRAW BASE LOCATIONS ---------- */
  useEffect(() => {
    if (!mapReady || !map.current) return;

    for (const org of Object.keys(BASES) as Organization[]) {
      const color = ORG_COLOR[org];
      BASES[org].forEach((b) => {
        const el = document.createElement('div');
        el.style.cssText = `
          width: 14px; height: 14px; background:${color};
          border: 2px solid white; border-radius: 3px;
          box-shadow: 0 0 8px ${color}80; cursor: pointer;
        `;
        const popup = new mapboxgl.Popup({ offset: 10 }).setHTML(`
          <div style="width:260px;font-family:'Figtree',sans-serif;background:#fff;
            border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,0.25);padding:14px;">
            <h3 style="margin:0;font-size:15px;font-weight:600;color:#222;">${b.name}</h3>
            <p style="margin:4px 0 0 0;font-size:13px;color:#666;">${org} Branch</p>
          </div>
        `);
        new mapboxgl.Marker({ element: el })
          .setLngLat(b.coords as [number, number])
          .setPopup(popup)
          .addTo(map.current!);
      });
    }
  }, [mapReady]);

  /* ---------- DRAW INCIDENTS ---------- */
  useEffect(() => {
    if (!mapReady || !map.current || incidents.length === 0) return;

    // only add once
    if (markersRef.current.length > 0) return;

    incidents.forEach((inc) => {
      const org = detectOrg(inc.type);
      const color = org ? ORG_COLOR[org] : '#999';

      const el = document.createElement('div');
      el.style.cssText = `
        width: 22px; height: 22px; background:${color};
        border: 2px solid white; border-radius: 50%;
        box-shadow: 0 0 10px ${color}90;
        cursor: pointer;
      `;

      const popup = new mapboxgl.Popup({ offset: 24 }).setHTML(incidentPopup(inc));
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(inc.coordinates)
        .setPopup(popup)
        .addTo(map.current!);
      markersRef.current.push(marker);
    });
  }, [mapReady, incidents]);

  /* ---------- COMPUTE OPTIMIZED ROUTES ---------- */
  async function computeRoutes() {
    if (!map.current) return;
    setIsLoading(true);
    const allRoutes: RouteInfo[] = [];

    for (const inc of incidents) {
      const org = detectOrg(inc.type);
      if (!org) continue;
      const bases = BASES[org];

      let nearest: any = bases[0];
      let bestDist = Infinity;
      for (const b of bases) {
        const d = turf.distance(turf.point([b.coords[0], b.coords[1]]), turf.point([inc.coordinates[0], inc.coordinates[1]]));
        if (d < bestDist) {
          bestDist = d;
          nearest = b;
        }
      }

      const coords = `${nearest.coords[0]},${nearest.coords[1]};${inc.coordinates[0]},${inc.coordinates[1]}`;
      const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`;

      try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === 'Ok') {
          const route = data.routes[0];
          const id = `route-${org}-${inc.id}`;
          const color = ORG_COLOR[org];

          if (map.current.getLayer(id)) map.current.removeLayer(id);
          if (map.current.getSource(id)) map.current.removeSource(id);

          map.current.addSource(id, {
            type: 'geojson',
            data: { type: 'Feature', geometry: route.geometry, properties: {} },
          });

          map.current.addLayer({
            id,
            type: 'line',
            source: id,
            paint: {
              'line-color': color,
              'line-width': 5,
              'line-blur': 1.5,
              'line-opacity': 0.7,
            },
          });

          allRoutes.push({
            incident: inc.title,
            org,
            base: nearest.name,
            distance: route.distance / 1000,
            duration: route.duration / 60,
            geometry: route.geometry,
            steps: route.legs ? route.legs[0]?.steps || [] : [],
            routeId: id,
          });
        }
      } catch (err) {
        console.error('Route error:', err);
      }
    }

    setRoutes(allRoutes);
    setIsLoading(false);
  }

  function clearRoutes() {
    if (!map.current) return;
    stopNavigation();
    const layers = map.current.getStyle().layers;
    if (!layers) return;
    layers.forEach((l) => {
      if (l.id.startsWith('route-')) {
        if (map.current!.getLayer(l.id)) map.current!.removeLayer(l.id);
        if (map.current!.getSource(l.id)) map.current!.removeSource(l.id);
      }
    });
    setRoutes([]);
  }

  function startNavigation(routeId: string) {
    if (!map.current) return;
    const route = routes.find((r) => r.routeId === routeId);
    if (!route || !route.geometry) return;

    stopNavigation();
    setNavigationProgress(0);
    setIsArrived(false);

    const coords = route.geometry.coordinates;
    const steps = route.steps || [];
    navigationRef.current = {
      activeRouteId: routeId,
      watchId: null,
      currentIndex: 0,
      isAnimating: true,
    };
    stepIndexRef.current = 0;
    lastZoomRef.current = Date.now();

    const org = route.org;
    const color = ORG_COLOR[org];

    

    // Fade inactive routes
    const allLayers = map.current.getStyle().layers || [];
    allLayers.forEach((l) => {
      if (l.id.startsWith('route-') && l.id !== routeId) {
        try {
          map.current!.setPaintProperty(l.id, 'line-opacity', 0.2);
        } catch (e) {}
      } else if (l.id === routeId) {
        try {
          map.current!.setPaintProperty(l.id, 'line-opacity', 0.9);
          map.current!.setPaintProperty(l.id, 'line-width', 6);
        } catch (e) {}
      }
    });

    // Cinematic start animation
    map.current.flyTo({
      center: coords[0],
      zoom: 13,
      pitch: 45,
      bearing: 0,
      speed: 0.6,
      curve: 1.2,
      duration: 3000,
    });

    // Start GPS tracking
    if ('geolocation' in navigator) {
      const updateDriverPosition = (position: [number, number]) => {
        if (!navigationRef.current.isAnimating || !map.current) return;

        const [lng, lat] = position;
        const currentPoint = turf.point([lng, lat]);
        currentLocationRef.current = [lng, lat];

        
        // Calculate bearing from previous location
        let bearing = 0;
        if (currentLocationRef.current && coords[navigationRef.current.currentIndex]) {
          const prevCoord = coords[navigationRef.current.currentIndex];
          bearing = turf.bearing(turf.point([prevCoord[0], prevCoord[1]]), currentPoint);
        }

        // Smooth camera tracking
        map.current?.easeTo({
          center: [lng, lat],
          zoom: 16,
          pitch: 50,
          bearing,
          duration: 500,
        });

        // Find nearest point on route to calculate progress
        const routeLine = turf.lineString(coords);
        const nearest = turf.nearestPointOnLine(routeLine, currentPoint);
        const distToDestination = turf.distance(currentPoint, turf.point(coords[coords.length - 1]));

        // Update progress based on position on route
        const progress = Math.round(((coords.length - Math.ceil(distToDestination * 111)) / coords.length) * 100);
        setNavigationProgress(Math.min(100, Math.max(0, progress)));

        // Check for step-by-step zoom (auto-zoom on turns)
        if (steps.length > 0) {
          const nextStepIndex = stepIndexRef.current < steps.length ? stepIndexRef.current : steps.length - 1;
          const nextStep = steps[nextStepIndex];

          if (nextStep && nextStep.maneuver?.location) {
            const distToNext = turf.distance(currentPoint, turf.point(nextStep.maneuver.location));

            // If within 50m of maneuver, trigger zoom-in
            if (distToNext < 0.05 && Date.now() - lastZoomRef.current > 2500) {
              lastZoomRef.current = Date.now();
              stepIndexRef.current++;

              // Zoom in on turn
              map.current?.flyTo({
                center: [lng, lat],
                zoom: 17.5,
                bearing,
                pitch: 60,
                speed: 0.5,
                curve: 1.2,
                duration: 800,
              });

              // Zoom back out after 2 seconds
              setTimeout(() => {
                if (navigationRef.current.isAnimating && map.current) {
                  map.current.flyTo({
                    center: [lng, lat],
                    zoom: 16,
                    bearing,
                    pitch: 50,
                    speed: 0.6,
                    curve: 1.2,
                    duration: 600,
                  });
                }
              }, 2000);
            }
          }
        }

        // Check for arrival (within 50-100m)
        if (distToDestination < 0.1) {
          setIsArrived(true);
          setNavigationProgress(100);
          navigationRef.current.isAnimating = false;
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance('You have arrived at the destination');
            window.speechSynthesis.speak(utterance);
          }
          stopNavigation();
        }
      };

      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          updateDriverPosition([longitude, latitude]);
        },
        (err) => {
          console.error('GPS error:', err);
          alert('Location access denied. Please enable location permissions.');
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
      );

      navigationRef.current.watchId = watchId;
    } else {
      alert('Geolocation not supported on this device');
    }
  }

  function stopNavigation() {
    // Stop GPS tracking
    if (navigationRef.current.watchId !== null) {
      navigator.geolocation.clearWatch(navigationRef.current.watchId);
    }

    navigationRef.current.isAnimating = false;

    // Restore all route opacities
    if (map.current) {
      const allLayers = map.current.getStyle().layers || [];
      allLayers.forEach((l) => {
        if (l.id.startsWith('route-')) {
          try {
            map.current!.setPaintProperty(l.id, 'line-opacity', 0.7);
            map.current!.setPaintProperty(l.id, 'line-width', 5);
          } catch (e) {}
        }
      });
    }


    navigationRef.current.activeRouteId = null;
    navigationRef.current.watchId = null;
    stepIndexRef.current = 0;
    setNavigationProgress(0);
    setIsArrived(false);
  }

  /* ---------- UI ---------- */
  if (!mounted) {
    return <div className="w-full h-screen" />;
  }

  return (
    <>
      <div
        suppressHydrationWarning
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          zIndex: 10,
          backgroundColor: '#1f2235',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 10,
          padding: 16,
          minWidth: 340,
          fontFamily: 'Figtree, sans-serif',
          color: '#fff',
          boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 10,
              height: 10,
              backgroundColor: '#FF9500',
              borderRadius: '50%',
            }}
          />
          <h3 style={{ margin: 0, fontSize: 16 }}>Optimized Routing per Organization</h3>
        </div>

        <button
          onClick={computeRoutes}
          style={{
            marginTop: 10,
            width: '100%',
            padding: '10px 14px',
            borderRadius: 6,
            fontWeight: 600,
            border: 'none',
            background: '#FF9500',
            color: '#1f2235',
            cursor: 'pointer',
          }}
        >
          {isLoading ? 'Computing...' : 'Compute Routes'}
        </button>

        <button
          onClick={clearRoutes}
          style={{
            marginTop: 10,
            width: '100%',
            padding: '8px 12px',
            borderRadius: 6,
            background: 'rgba(255,107,107,0.15)',
            border: '1px solid rgba(255,107,107,0.3)',
            color: '#FF6B6B',
            cursor: 'pointer',
          }}
        >
          Clear Routes
        </button>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          {(['CWA', 'CEB', 'RDA'] as Organization[]).map((o) => (
            <div key={o} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '3px',
                  background: ORG_COLOR[o],
                  border: '1px solid #fff',
                }}
              />
              <span style={{ fontSize: 12 }}>{o}</span>
            </div>
          ))}
        </div>

        {/* Summary */}
        {routes.length > 0 && (
          <div style={{ marginTop: 10 }} suppressHydrationWarning>
            <h4 style={{ color: '#FF9500', margin: '6px 0' }}>Incident Assignments</h4>
            {routes.map((r, i) => {
              const isActive = navigationRef.current.activeRouteId === r.routeId;
              return (
                <div
                  key={i}
                  style={{
                    marginBottom: 12,
                    lineHeight: 1.4,
                    padding: 10,
                    background: isActive ? 'rgba(255, 149, 0, 0.15)' : 'rgba(255,255,255,0.05)',
                    borderRadius: 6,
                    border: isActive ? '1px solid #FF9500' : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <b style={{ color: '#fff' }}>{r.incident}</b>
                  <div style={{ fontSize: 13, marginTop: 4 }}>
                    <span style={{ color: ORG_COLOR[r.org] }}>{r.org}</span> → {r.base}
                  </div>
                  <div style={{ fontSize: 12, color: '#bbb', marginBottom: 8 }}>
                    {r.distance.toFixed(1)} km • {r.duration.toFixed(1)} min
                  </div>

                  {/* Shareable directions buttons */}
                  {(() => {
                    // Get base coordinates
                    const baseCoords = BASES[r.org][0];
                    const incidentCoords = routes.find(rt => rt.routeId === r.routeId)?.geometry?.coordinates[routes.find(rt => rt.routeId === r.routeId)?.geometry?.coordinates.length - 1];
                    
                    if (!baseCoords || !incidentCoords) return null;

                    const originLat = baseCoords.coords[1];
                    const originLng = baseCoords.coords[0];
                    const destLat = incidentCoords[1];
                    const destLng = incidentCoords[0];

                    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;

                    return (
                      <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                        <button
                          onClick={() => window.open(googleMapsUrl, '_blank')}
                          style={{
                            flex: 1,
                            minWidth: 'calc(50% - 3px)',
                            padding: '6px 10px',
                            borderRadius: 4,
                            background: ORG_COLOR[r.org],
                            border: 'none',
                            color: '#1f2235',
                            fontWeight: 600,
                            fontSize: 11,
                            cursor: 'pointer',
                            transition: 'opacity 0.2s',
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.opacity = '0.8')}
                          onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
                        >
                          🌐 Google Maps
                        </button>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(googleMapsUrl);
                            alert('✅ Directions link copied to clipboard');
                          }}
                          style={{
                            flex: 1,
                            minWidth: 'calc(50% - 3px)',
                            padding: '6px 10px',
                            borderRadius: 4,
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#fff',
                            fontWeight: 500,
                            fontSize: 11,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                          onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
                          onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                        >
                          📋 Copy Link
                        </button>

                        
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div ref={mapContainer} className="w-full h-screen" suppressHydrationWarning />

      <style jsx global suppressHydrationWarning>{`
        .mapboxgl-popup-content {
          padding: 0 !important;
          border: none !important;
          border-radius: 10px !important;
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25) !important;
        }
        .mapboxgl-popup-tip {
          display: none !important;
        }
      `}</style>
    </>
  );
}
