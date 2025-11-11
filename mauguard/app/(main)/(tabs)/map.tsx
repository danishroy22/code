import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

export default function MapScreen() {
  const mapContainer = useRef<any>(null);
  const webViewRef = useRef<any>(null);

  const markers = [
    {
      id: 1,
      title: "Faulty Wire",
      description: "Royal Rd, Ernest Florent",
      latitude: -20.2403,
      longitude: 57.4952,
      color: "red",
    },
    {
      id: 2,
      title: "Leaky Pipe",
      description: "Poupard Street, Paines Verte",
      latitude: -20.2431,
      longitude: 57.4793,
      color: "yellow",
    },
  ];

  // HTML content for the map
  const mapHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset='utf-8' />
      <title>Incident Map</title>
      <meta name='viewport' content='initial-scale=1,maximum-scale=1,user-scalable=no' />
      <script src='https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js'></script>
      <link href='https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css' rel='stylesheet' />
      <style>
        body { margin: 0; padding: 0; }
        #map { position: absolute; top: 0; bottom: 0; width: 100%; }
      </style>
    </head>
    <body>
      <div id='map'></div>
      <script>
        mapboxgl.accessToken = 'pk.eyJ1Ijoib3dlaXNzZyIsImEiOiJjbWh1cmowMzYwMnhkMmxzYm92bTg4a3BvIn0.bBRZq9gPE8U7oGdby0LQkA';
        const map = new mapboxgl.Map({
          container: 'map',
          style: 'mapbox://styles/mapbox/streets-v12',
          center: [57.4952, -20.2403],
          zoom: 12
        });

        const markers = ${JSON.stringify(markers)};
        markers.forEach(m => {
          const el = document.createElement('div');
          el.style.backgroundColor = m.color;
          el.style.width = '20px';
          el.style.height = '20px';
          el.style.borderRadius = '50%';
          el.style.border = '2px solid white';
          el.style.cursor = 'pointer';
          
          new mapboxgl.Marker({ element: el })
            .setLngLat([m.longitude, m.latitude])
            .setPopup(new mapboxgl.Popup({ offset: 25 })
              .setHTML('<div><strong>' + m.title + '</strong><p>' + m.description + '</p></div>')
            )
            .addTo(map);
        });
      </script>
    </body>
    </html>
  `;

  useEffect(() => {
    // Only run on web
    if (Platform.OS !== 'web' || !mapContainer.current) return;

    // Load mapbox-gl CSS
    const link = document.createElement("link");
    link.href = "https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Dynamically import mapbox-gl
    import("mapbox-gl").then((mapboxglModule: any) => {
      const mapboxgl = mapboxglModule.default || mapboxglModule;
      
      mapboxgl.accessToken = "pk.eyJ1Ijoib3dlaXNzZyIsImEiOiJjbWh1cmowMzYwMnhkMmxzYm92bTg4a3BvIn0.bBRZq9gPE8U7oGdby0LQkA";

      try {
        const map = new mapboxgl.Map({
          container: mapContainer.current!,
          style: "mapbox://styles/mapbox/streets-v12",
          center: [57.4952, -20.2403],
          zoom: 12,
        });

        // Add markers
        markers.forEach((m) => {
          const el = document.createElement("div");
          el.className = "marker";
          el.style.backgroundColor = m.color;
          el.style.width = "20px";
          el.style.height = "20px";
          el.style.borderRadius = "50%";
          el.style.border = "2px solid white";
          el.style.cursor = "pointer";

          new mapboxgl.Marker({ element: el })
            .setLngLat([m.longitude, m.latitude])
            .setPopup(
              new mapboxgl.Popup({ offset: 25 }).setHTML(
                `<div><strong>${m.title}</strong><p>${m.description}</p></div>`
              )
            )
            .addTo(map);
        });
      } catch (error) {
        console.error("Map initialization error:", error);
      }
    }).catch((error: any) => {
      console.error("Failed to import mapbox-gl:", error);
    });

    return () => {
      const link = document.querySelector("link[href*='mapbox-gl.css']");
      if (link) link.remove();
    };
  }, []);

  // On native, show WebView
  if (Platform.OS !== 'web') {
    return (
      <SafeAreaView style={styles.container}>
        <WebView
          ref={webViewRef}
          style={styles.webView}
          source={{ html: mapHTML }}
          originWhitelist={['*']}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
        />
      </SafeAreaView>
    );
  }

  // On web, show map
  return (
    <View style={styles.container}>
      <div ref={mapContainer} style={styles.mapContainer as any} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  mapContainer: {
    flex: 1,
    width: "100%",
    height: "100%",
  } as any,
});

