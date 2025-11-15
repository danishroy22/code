import React, { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { supabase } from "../../../lib/supabase"; 

interface Incident {
  id: string;
  title: string;
  type: string;
  latitude: number;
  longitude: number;
  image: string;
  location: string;
  reportCount: number;
  upvotes: number;
  age: string;
  status: string;
}

export default function MapScreen() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  /* ============================================================
     FETCH INCIDENTS
  ============================================================ */
  useEffect(() => {
    async function loadIncidents() {
      const { data, error } = await supabase.from("incident").select("*");

      if (error || !data) {
        console.error("Supabase Error:", error);
        return;
      }

      const formatted = data.map((i: any) => ({
        id: i.incident_id,
        title: i.title,
        type: i.type || "Incident",
        latitude: Number(i.latitude),
        longitude: Number(i.longitude),
        image: i.thumbnail || "",
        location: i.address || "",
        reportCount: i.number_of_reports || 0,
        upvotes: i.no_of_upvotes || 0,
        age: i.report_date
          ? new Date(i.report_date).toLocaleDateString()
          : "Unknown",
        status: i.status || "not_started",
      }));

      setIncidents(formatted);
    }

    loadIncidents();
  }, []);

  /* ============================================================
     MAP HTML FOR WEBVIEW
  ============================================================ */
  const getMapHTML = () => {
    const json = JSON.stringify(incidents);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script src="https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js"></script>
        <link href="https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css" rel="stylesheet" />

        <style>
          body, html { margin:0; padding:0; height:100%; }
          #map { width:100%; height:100%; }

          /* Popup container */
          .popup-card {
            width: 300px;
            max-width: 90vw;
            background: #fff;
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 8px 24px rgba(0,0,0,0.35);
            font-family: 'Figtree', sans-serif;
          }

          .popup-img {
            width: 100%;
            height: 170px;
            object-fit: cover;
          }

          .popup-body {
            padding: 12px 16px;
          }

          .popup-title {
            margin: 0 0 6px;
            font-size: 16px;
            font-weight: 600;
            color: #222;
          }

          .popup-sub {
            margin: 0;
            color: #777;
            font-size: 12px;
          }

          .popup-location {
            margin: 8px 0 4px;
            font-size: 14px;
            color: #333;
          }

          .popup-row {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            margin-top: 6px;
            color: #444;
          }

          .mapboxgl-popup-tip {
            display: none !important;
          }

          .mapboxgl-popup-content {
            padding: 0 !important;
            border-radius: 14px !important;
          }
        </style>
      </head>

      <body>
        <div id="map"></div>
        <script>
          mapboxgl.accessToken =
            "pk.eyJ1Ijoib3dlaXNzZyIsImEiOiJjbWh1cmowMzYwMnhkMmxzYm92bTg4a3BvIn0.bBRZq9gPE8U7oGdby0LQkA";

          const incidents = ${json};

          const map = new mapboxgl.Map({
            container: "map",
            style: "mapbox://styles/mapbox/dark-v11",
            center: [57.55, -20.25],
            zoom: 10
          });

          map.on("load", () => {
            incidents.forEach(inc => {
              const html = \`
                <div class="popup-card">
                  <img src="\${inc.image}" class="popup-img" />
                  <div class="popup-body">
                    <h3 class="popup-title">\${inc.title}</h3>
                    <p class="popup-sub">\${inc.age} • \${inc.status}</p>
                    <p class="popup-location">📍 \${inc.location}</p>
                    <div class="popup-row">
                      <span>📊 \${inc.reportCount} reports</span>
                      <span>👍 \${inc.upvotes} upvotes</span>
                    </div>
                  </div>
                </div>
              \`;

              const popup = new mapboxgl.Popup({
                offset: 40,
                anchor: "bottom",
                closeButton: true,
                closeOnClick: true,
                maxWidth: "90vw"
              }).setHTML(html);

              new mapboxgl.Marker({ color: "#00C4FF" })
                .setLngLat([inc.longitude, inc.latitude])
                .setPopup(popup)
                .addTo(map);
            });
          });
        </script>
      </body>
      </html>
    `;
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        originWhitelist={["*"]}
        source={{ html: getMapHTML() }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webview: { flex: 1 },
});
