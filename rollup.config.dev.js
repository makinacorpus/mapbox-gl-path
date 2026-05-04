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
              var map = new maplibregl.Map({ container: "map", style: "https://demotiles.maplibre.org/style.json", center: [2.21, 46.22], zoom: 5 });
              map.on('error', ({ error }) => {
                console.error(error)
              });
              window.mapboxPathControl = new MapboxPathControl({
                layersCustomisation: ${layersCustomisation},
                featureCollection: ${featureCollection},
                directionsThemes: ${directionsThemes},
              });
              map.addControl(window.mapboxPathControl);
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
