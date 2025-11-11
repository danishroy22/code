'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { mockIncidents, getSeverityColor } from '@/data/mockIncidents';

// You need to set your MapBox access token here
// Get one for free at https://www.mapbox.com/
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || 'YOUR_MAPBOX_TOKEN_HERE';

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure component only renders on client
  useEffect(() => {
    setMounted(true);
  }, []);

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

  useEffect(() => {
    if (map.current || !mounted) return; // Initialize map only once and only on client
    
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

      // Wait for map to load before adding markers
      map.current.on('load', () => {
        setMapLoaded(true);
        
        // Add markers for each incident
        mockIncidents.forEach((incident) => {
          // Get marker color based on severity
          const markerColor = getSeverityColor(incident.severity);
          
          // Create popup
          const popup = new mapboxgl.Popup({
            offset: 25,
            closeButton: true,
            closeOnClick: false,
            maxWidth: 'none',
            className: 'incident-popup-container'
          }).setHTML(createPopupContent(incident));
          
          // Create marker using default MapBox marker with custom color
          const marker = new mapboxgl.Marker({
            color: markerColor,
            scale: 1.0
          })
            .setLngLat(incident.coordinates)
            .setPopup(popup)
            .addTo(map.current!);
          
          markersRef.current.push(marker);
        });
      });
    }

    return () => {
      // Clean up markers
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
      
      if (map.current) {
        map.current.remove();
      }
    };
  }, [mounted]);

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
