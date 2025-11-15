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
  incidentId: string;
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
  const [notStartedIncidents, setNotStartedIncidents] = useState<Incident[]>([]);
  const [inProgressIncidentsState, setInProgressIncidentsState] = useState<Incident[]>([]);
  const [doneIncidentsState, setDoneIncidentsState] = useState<RouteInfo[]>([]);
  const [routes, setRoutes] = useState<RouteInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [navigationProgress, setNavigationProgress] = useState(0);
  const [isArrived, setIsArrived] = useState(false);
  const [showRoutesModal, setShowRoutesModal] = useState(false);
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

  /* ---------- CLIENT MOUNT ---------- */
  useEffect(() => {
    setMounted(true);
  }, []);

  /* ---------- HELPER FUNCTIONS ---------- */
  async function updateIncidentStatus(incident: Incident, newStatus: string) {
    const { error } = await supabase
      .from('incident')
      .update({ status: newStatus })
      .eq('incident_id', incident.id);

    if (!error) {
      moveIncidentBetweenSections(incident, newStatus);
      updateMarkerForIncident(incident.id, newStatus);
    } else {
      console.error('Error updating status:', error);
    }
  }

  function moveIncidentBetweenSections(incident: Incident, newStatus: string) {
    const updatedIncident: Incident = { ...incident, status: newStatus };

    // 1) Remove from all groups
    setNotStartedIncidents((prev) => prev.filter((i) => i.id !== incident.id));
    setInProgressIncidentsState((prev) => prev.filter((i) => i.id !== incident.id));
    setDoneIncidentsState((prev) => prev.filter((i) => i.incidentId !== incident.id));

    // 2) If done → remove from routes
    if (newStatus === 'done') {
      setRoutes((prev) => prev.filter((r) => r.incidentId !== incident.id));
    }

    // 3) Add into new category
    if (newStatus === 'not_started') {
      setNotStartedIncidents((prev) => [...prev, updatedIncident]);
    } else if (newStatus === 'in_progress') {
      setInProgressIncidentsState((prev) => [...prev, updatedIncident]);
    } else if (newStatus === 'done') {
      const routeInfo: RouteInfo = {
        incident: updatedIncident.title,
        incidentId: updatedIncident.id,
        org: detectOrg(updatedIncident.type) || 'CWA',
        base: '',
        distance: 0,
        duration: 0,
      };

      setDoneIncidentsState((prev) => {
        if (prev.some((i) => i.incidentId === updatedIncident.id)) return prev;
        return [...prev, routeInfo];
      });
    }
  }

  function updateMarkerForIncident(incidentId: string, status: string) {
    const marker = markersRef.current.find((m) => (m as any).incidentId === incidentId);
    if (!marker) return;

    if (status === 'done') {
      marker.remove();
      markersRef.current = markersRef.current.filter((m) => (m as any).incidentId !== incidentId);
    } else {
      // Recreate marker with new style
      const incident = notStartedIncidents.find((i) => i.id === incidentId) ||
                       inProgressIncidentsState.find((i) => i.id === incidentId);
      if (incident) {
        applyMarkerStyleBasedOnStatus(marker, status, incident);
      }
    }
  }

  function applyMarkerStyleBasedOnStatus(marker: mapboxgl.Marker, status: string, incident: Incident) {
    const org = detectOrg(incident.type);
    const color = org ? ORG_COLOR[org] : '#999';
    const isInProgress = status === 'in_progress';

    const el = document.createElement('div');
    const boxShadow = isInProgress ? `0 0 16px ${color}cc, inset 0 0 8px ${color}60` : `0 0 10px ${color}90`;
    el.style.cssText = `
      width: 22px; height: 22px; background:${color};
      border: ${isInProgress ? '3px' : '2px'} solid white; border-radius: 50%;
      box-shadow: ${boxShadow};
      cursor: pointer;
      ${isInProgress ? 'animation: pulse 1.5s infinite;' : ''}
    `;

    const element = (marker as any).getElement();
    if (element) {
      const parent = element.parentNode;
      if (parent) {
        parent.replaceChild(el, element);
      }
    }
  }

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
        const mockData = mockIncidents as any;
        console.log('Mock data length:', mockData.length);
        console.log('Mock data:', mockData);
        const notStarted = mockData.filter((i: any) => i.status === 'not_started');
        const inProgress = mockData.filter((i: any) => i.status === 'in_progress');
        const done = mockData.filter((i: any) => i.status === 'done');
        console.log('Filtered - notStarted:', notStarted.length, 'inProgress:', inProgress.length, 'done:', done.length);
        setNotStartedIncidents(notStarted);
        setInProgressIncidentsState(inProgress);
        setDoneIncidentsState(
          done.map((inc: any) => ({
            incident: inc.title,
            incidentId: inc.id,
            org: detectOrg(inc.type) || ('CWA' as Organization),
            base: '',
            distance: 0,
            duration: 0,
          }))
        );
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
        status: (() => {
          if (!r.status) return 'not_started';
          const s = String(r.status).toLowerCase();
          if (s === 'new' || s === 'pending') return 'not_started';
          if (s === 'in progress' || s === 'inprogress' || s === 'processing') return 'in_progress';
          if (s === 'completed' || s === 'complete' || s === 'resolved') return 'done';
          return r.status;
        })(),
      }));

      const notStarted = mapped.filter((i) => i.status === 'not_started');
      const inProgress = mapped.filter((i) => i.status === 'in_progress');
      const done = mapped.filter((i) => i.status === 'done');

      setNotStartedIncidents(notStarted);
      setInProgressIncidentsState(inProgress);
      setDoneIncidentsState((prev) => {
        const newOnes = done
          .map((inc) => ({
            incident: inc.title,
            incidentId: inc.id,
            org: detectOrg(inc.type) || ('CWA' as Organization),
            base: '',
            distance: 0,
            duration: 0,
          }))
          .filter((c) => !prev.some((p) => p.incidentId === c.incidentId));
        return [...prev, ...newOnes];
      });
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
    if (!mapReady || !map.current) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const allIncidents = [...notStartedIncidents, ...inProgressIncidentsState];

    if (allIncidents.length === 0) return;

    allIncidents.forEach((inc) => {
      const org = detectOrg(inc.type);
      const color = org ? ORG_COLOR[org] : '#999';
      const isInProgress = inc.status === 'in_progress';

      const el = document.createElement('div');
      const boxShadow = isInProgress ? `0 0 16px ${color}cc, inset 0 0 8px ${color}60` : `0 0 10px ${color}90`;
      el.style.cssText = `
        width: 22px; height: 22px; background:${color};
        border: ${isInProgress ? '3px' : '2px'} solid white; border-radius: 50%;
        box-shadow: ${boxShadow};
        cursor: pointer;
        ${isInProgress ? 'animation: pulse 1.5s infinite;' : ''}
      `;

      const popup = new mapboxgl.Popup({ offset: 24 }).setHTML(incidentPopup(inc));
      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(inc.coordinates)
        .setPopup(popup)
        .addTo(map.current!);
      (marker as any).incidentId = inc.id;
      markersRef.current.push(marker);
    });
  }, [mapReady, notStartedIncidents, inProgressIncidentsState]);

  /* ---------- COMPUTE OPTIMIZED ROUTES ---------- */
  async function computeRoutes() {
    if (!map.current) {
      console.warn('Map not ready');
      return;
    }
    console.log('notStartedIncidents:', notStartedIncidents.length);
    console.log('inProgressIncidentsState:', inProgressIncidentsState.length);
    console.log('notStartedIncidents data:', notStartedIncidents);
    console.log('inProgressIncidentsState data:', inProgressIncidentsState);
    
    if (!map.current) {
      console.warn('Map not ready');
      return;
    }
    console.log('notStartedIncidents:', notStartedIncidents.length);
    console.log('inProgressIncidentsState:', inProgressIncidentsState.length);
    console.log('notStartedIncidents data:', notStartedIncidents);
    console.log('inProgressIncidentsState data:', inProgressIncidentsState);
    
    setIsLoading(true);
    const allRoutes: RouteInfo[] = [];
    const allActiveIncidents = [...notStartedIncidents, ...inProgressIncidentsState];

    console.log('Computing routes for incidents:', allActiveIncidents.length);

    for (const inc of allActiveIncidents) {
      const org = detectOrg(inc.type);
      if (!org) {
        console.warn('Could not detect org for:', inc.type);
        continue;
      }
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
        console.log('OSRM response:', data.code);
        console.log('OSRM response:', data.code);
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
            incidentId: inc.id,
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

    console.log('Routes computed:', allRoutes.length);
    console.log('Routes computed:', allRoutes.length);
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
      {/* Floating Button - Only visible when drawer is closed */}
      {!showRoutesModal && (
        <button
          onClick={() => setShowRoutesModal(true)}
          style={{
            position: 'fixed',
            top: 100,
            right: 20,
            zIndex: 15,
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: '#FF9500',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'scale(1.1)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.4)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
          }}
          title="Routing Options"
        >
          🗺️
        </button>
      )}

      {/* Right Drawer - Fixed to screen */}
      <div
        id="routes-drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: typeof window !== 'undefined' && window.innerWidth < 768 ? '100%' : 380,
          height: '100vh',
          backgroundColor: '#1f2235',
          borderLeft: '1px solid rgba(255,255,255,0.1)',
          transform: showRoutesModal ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          zIndex: 20,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: 20,
          fontFamily: 'Figtree, sans-serif',
          color: '#fff',
        }}
      >
        {/* Close Button */}
        <button
          onClick={() => setShowRoutesModal(false)}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: 'rgba(255,255,255,0.1)',
            border: 'none',
            color: '#fff',
            fontSize: 24,
            cursor: 'pointer',
            width: 36,
            height: 36,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s',
            zIndex: 30,
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
          }}
        >
          ✕
        </button>

        <div style={{ marginTop: 40 }} />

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
            marginTop: 16,
            width: '100%',
            padding: '10px 14px',
            borderRadius: 6,
            fontWeight: 600,
            border: 'none',
            background: '#FF9500',
            color: '#1f2235',
            cursor: 'pointer',
            transition: 'opacity 0.2s',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.opacity = '0.9';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.opacity = '1';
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
            transition: 'all 0.2s',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(255,107,107,0.25)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'rgba(255,107,107,0.15)';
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
        {(inProgressIncidentsState.length > 0 || routes.length > 0 || doneIncidentsState.length > 0) && (
          <>
            {/* In Progress Section */}
            {inProgressIncidentsState.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <h4 style={{ color: '#FFC107', margin: '6px 0' }}>In Progress</h4>
                {inProgressIncidentsState.map((inc) => {
                  const route = routes.find((r) => r.incidentId === inc.id);
                  return (
                    <div
                      key={inc.id}
                      style={{
                        marginBottom: 12,
                        lineHeight: 1.4,
                        padding: 10,
                        background: 'rgba(255, 193, 7, 0.15)',
                        borderRadius: 6,
                        border: '1px solid #FFC107',
                      }}
                    >
                      <b style={{ color: '#fff' }}>{inc.title}</b>
                      <div style={{ fontSize: 13, marginTop: 4 }}>
                        <span style={{ color: route ? ORG_COLOR[route.org] : '#999' }}>
                          {route ? route.org : 'N/A'}
                        </span>{' '}
                        → {route ? route.base : 'N/A'}
                      </div>
                      {route && (
                        <div style={{ fontSize: 12, color: '#bbb', marginBottom: 8 }}>
                          {route.distance.toFixed(1)} km • {route.duration.toFixed(1)} min
                        </div>
                      )}

                      {/* Shareable directions buttons */}
                      {route && (() => {
                        const baseCoords = BASES[route.org][0];
                        const incidentCoords = route.geometry?.coordinates[route.geometry?.coordinates.length - 1];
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
                                background: '#2B3150',
                                border: `1px solid ${ORG_COLOR[route.org]}`,
                                color: '#fff',
                                fontWeight: 600,
                                fontSize: 11,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                              onMouseOver={(e) => {
                                e.currentTarget.style.background = ORG_COLOR[route.org];
                                e.currentTarget.style.color = '#2B3150';
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.background = '#2B3150';
                                e.currentTarget.style.color = '#fff';
                              }}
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

                      {/* Status Dropdown */}
                      <select
                        value={inc.status}
                        onChange={(e) => updateIncidentStatus(inc, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '6px 10px',
                          borderRadius: 4,
                          background: '#2B3150',
                          border: '1px solid rgba(255,255,255,0.2)',
                          color: '#fff',
                          cursor: 'pointer',
                          marginTop: 10,
                          fontSize: 12,
                        }}
                      >
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Assigned Routes Section */}
            {routes.filter((r) => r.incidentId && !doneIncidentsState.some((d) => d.incidentId === r.incidentId)).length > 0 && (
              <div style={{ marginTop: 14 }}>
                <h4 style={{ color: '#FF9500', margin: '6px 0' }}>Assigned Routes</h4>
                {routes
                  .filter((r) => r.incidentId && !doneIncidentsState.some((d) => d.incidentId === r.incidentId))
                  .map((r, i) => {
                    const isActive = navigationRef.current.activeRouteId === r.routeId;
                    const incidentData = [...notStartedIncidents, ...inProgressIncidentsState].find((inc) => inc.id === r.incidentId);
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
                          const baseCoords = BASES[r.org][0];
                          const incidentCoords = r.geometry?.coordinates[r.geometry?.coordinates.length - 1];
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
                                  background: '#2B3150',
                                  border: `1px solid ${ORG_COLOR[r.org]}`,
                                  color: '#fff',
                                  fontWeight: 600,
                                  fontSize: 11,
                                  cursor: 'pointer',
                                  transition: 'all 0.2s',
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.background = ORG_COLOR[r.org];
                                  e.currentTarget.style.color = '#2B3150';
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.background = '#2B3150';
                                  e.currentTarget.style.color = '#fff';
                                }}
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

                        {/* Status Dropdown */}
                        <select
                          value={incidentData?.status || 'not_started'}
                          onChange={(e) => updateIncidentStatus(incidentData || { id: r.incidentId, status: 'not_started' } as Incident, e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px 10px',
                            borderRadius: 4,
                            background: '#2B3150',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: '#fff',
                            cursor: 'pointer',
                            marginTop: 10,
                            fontSize: 12,
                          }}
                        >
                          <option value="not_started">Not Started</option>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        )}

        {/* Completed Incidents Section */}
        {doneIncidentsState.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h4 style={{ color: '#00FF88', margin: '6px 0' }}>Completed Incidents</h4>
            {doneIncidentsState.map((c: RouteInfo, i: number) => (
              <div
                key={i}
                style={{
                  marginBottom: 12,
                  lineHeight: 1.4,
                  padding: 10,
                  background: 'rgba(0,255,100,0.12)',
                  borderRadius: 6,
                  border: '1px solid #00FF88',
                }}
              >
                <b style={{ color: '#00FF88' }}>{c.incident}</b>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  <span style={{ color: ORG_COLOR[c.org] }}>{c.org}</span> → {c.base}
                </div>
                <div style={{ fontSize: 12, color: '#bbb', marginBottom: 8 }}>
                  {c.distance.toFixed(1)} km • {c.duration.toFixed(1)} min
                </div>
                <div style={{ fontSize: 12, color: '#00FF88', fontWeight: 600 }}>
                  ✔ Completed
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Completed Incidents Section */}
        {doneIncidentsState.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h4 style={{ color: '#00FF88', margin: '6px 0' }}>Completed Incidents</h4>
            {doneIncidentsState.map((c: RouteInfo, i: number) => (
              <div
                key={i}
                style={{
                  marginBottom: 12,
                  lineHeight: 1.4,
                  padding: 10,
                  background: 'rgba(0,255,100,0.12)',
                  borderRadius: 6,
                  border: '1px solid #00FF88',
                }}
              >
                <b style={{ color: '#00FF88' }}>{c.incident}</b>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  <span style={{ color: ORG_COLOR[c.org] }}>{c.org}</span> → {c.base}
                </div>
                <div style={{ fontSize: 12, color: '#bbb', marginBottom: 8 }}>
                  {c.distance.toFixed(1)} km • {c.duration.toFixed(1)} min
                </div>
                <div style={{ fontSize: 12, color: '#00FF88', fontWeight: 600 }}>
                  ✔ Completed
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div ref={mapContainer} className="mapbox-container" />

      <style jsx global>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }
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
