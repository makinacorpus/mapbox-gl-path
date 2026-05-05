import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import html from "@rollup/plugin-html";
import css from "rollup-plugin-css-only";
import serve from "rollup-plugin-serve";
import livereload from "rollup-plugin-livereload";

export default [
  {
    input: "src/index.ts",
    output: {
      dir: "dev",
      format: "es",
    },
    plugins: [
      resolve(),
      commonjs(),
      typescript(),
      html({
        fileName: "index.html",
        template: () => {
          const attribute = `lang="en"`;
          const meta = `<meta charset="utf-8">`;
          const title = `mapbox-gl-path`;
          const linkFavicon = `<link rel="shortcut icon" type="image/x-icon" href="https://makina-corpus.com/favicon.ico">`;
          const linkMapbox = `<link href="https://unpkg.com/maplibre-gl@2.4.0/dist/maplibre-gl.css" rel="stylesheet" />`;
          const linkPage = `<link href="./mapbox-gl-path.css" rel="stylesheet" />`;
          const links = `${linkFavicon}${linkMapbox}${linkPage}`;
          const content = `<div id="map" style="width: 100vw; height: 100vh;"></div>`;
          const scriptMapbox = `<script src="https://unpkg.com/maplibre-gl@2.4.0/dist/maplibre-gl.js"></script>`;
          const layersCustomisation = `{
            pointLayerList: [{
              paint: {
                "circle-radius": 10,
                "circle-color": "#FFFFFF",
                "circle-stroke-width": 1,
                "circle-stroke-color": "#0D47A1",
              },
            }, {
              paint: {
                "text-color": "#B71C1C"
              },
              type: "symbol",
              layout: {
                "text-field": ["to-string", ["+", ["get", "index"], 1]],
                "text-allow-overlap": true,
              },
            }],
            lineLayerList: [{
              paint: { "line-width": 4, "line-color": "#0D47A1" },
            }],
            phantomJunctionLineLayerList: [{
              paint: {
                "line-width": 4,
                "line-color": "#0D47A1",
                "line-dasharray": [1, 1],
              },
            }],
          }`;
          const featureCollection = `undefined`;
          const directionsThemes = `[
            { theme: "car", name: "Voiture" }, 
            { theme: "pedestrian", name: "Piéton", selected: true }
          ].map(({ theme, name, selected }, index) => ({
            id: index,
            name: "IGN " + name,
            selected,
            getPathByCoordinates: async (coordinates) => {
              const start = coordinates[0].join(',');
              const end = coordinates[coordinates.length - 1].join(',');
              return await fetch(
                'https://data.geopf.fr/navigation/itineraire?resource=bdtopo-osrm&profile=' + theme + '&start=' + start + '&end=' + end,
                {
                  method: "GET",
                  headers: { "Content-Type": "application/json" },
                }
              )
              .then((response) => response.json())
              .then((data) => data.geometry
                    ? { 
                        coordinates: data.geometry.coordinates, 
                        waypoints: { 
                          departure: data.start.split(',').map(Number), 
                          arrival: data.end.split(',').map(Number) 
                        }
                      }
                    : undefined
              );
            }
          }))`;
          const scriptPage = `
            <script type="module">
              import MapboxPathControl from "./index.js";
              var map = new maplibregl.Map({ container: "map", style: "https://demotiles.maplibre.org/style.json", center: [2.21, 46.22], zoom: 5, maxZoom: 20 });
              map.on('error', ({ error }) => {
                console.error(error)
              });
              map.on('load', () => {
                map.addSource('france-lines', {
                  type: 'geojson',
                  data: {
                    type: 'FeatureCollection',
                    features: [
                      {
                        type: 'Feature',
                        properties: { id: 1, name: 'Paris-Lyon-Marseille' },
                        geometry: {
                          type: 'LineString',
                          coordinates: [[2.35, 48.85], [4.83, 45.76], [5.36, 43.29]]
                        }
                      },
                      {
                        type: 'Feature',
                        properties: { id: 2, name: 'Paris-Bordeaux-Toulouse' },
                        geometry: {
                          type: 'LineString',
                          coordinates: [[2.35, 48.85], [-0.57, 44.83], [1.44, 43.60]]
                        }
                      },
                      {
                        type: 'Feature',
                        properties: { id: 3, name: 'Paris-Strasbourg' },
                        geometry: {
                          type: 'LineString',
                          coordinates: [[2.35, 48.85], [7.75, 48.57]]
                        }
                      }
                    ]
                  }
                });
                map.addLayer({
                  id: 'france-lines-layer',
                  type: 'line',
                  source: 'france-lines',
                  layout: {
                    'line-join': 'round',
                    'line-cap': 'round'
                  },
                  paint: {
                    'line-color': '#ff0000',
                    'line-width': 4,
                    'line-opacity': 0.5
                  }
                });
              });

              
              window.mapboxPathControl = new MapboxPathControl({
                // --- Core Data ---
                layersCustomisation: ${layersCustomisation}, // Custom styling for the drawn lines and points
                featureCollection: ${featureCollection},     // Load an existing GeoJSON path into the plugin
                directionsThemes: ${directionsThemes},       // Array of routing providers (Car, Pedestrian, etc.)
                
                // --- Core Configuration ---
                // interactive: true,                        // Enable interactive mode (editing) by default
                // useRightClickToHandleActionPanel: false,  // Open popup on right click instead of left click
                // translate: (text) => text,                // Custom translation function
                // lineString: undefined,                    // Initialize with a single LineString instead of FeatureCollection
                
                // --- Snapping Configuration ---
                snapLayers: ['france-lines-layer'],          // Layers to snap points to
                // snapMinZoom: 12,                           // Minimum zoom level required for snapping to work
                defaultSnapping: true,                       // Start with snapping enabled by default
                showSnapControl: false,                      // Show the magnet toggle button in the UI
                
                // --- Routing Configuration ---
                defaultRouting: true,                        // Start with directions (routing) enabled by default
                showDirectionsControl: false,                // Show the routing mode toggle buttons in the UI
              });
              map.addControl(window.mapboxPathControl, 'top-left');
            </script>
            `;
          const scripts = `${scriptMapbox}${scriptPage}`;
          return `<!DOCTYPE html><html ${attribute}><head>${meta}<title>${title}</title>${links}</head><body style="margin: 0">${content}${scripts}</body></html>`;
        },
      }),
      css({ output: "./dev/mapbox-gl-path.css" }),
      serve({ contentBase: "dev", port: 9000 }),
      livereload(),
    ],
  },
];
