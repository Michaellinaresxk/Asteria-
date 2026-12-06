# weight-on-space

Take a look at your weight on other planets to learn more about how gravity works and be amazed at how much, or how little, you weigh on other worlds.

## Live preview

<https://weight-on-space.web.app/>

## Project setup

```
npm install
```

### Compiles and hot-reloads for development

```
npm run dev
```

### Compiles and minifies for production

```
npm run build
```

### Preview production build

```
npm run preview
```

### Lints and fixes files

```
npm run lint
```

## NASA API key (recommended)

The astronomy calendar (near-Earth asteroids) and the photo gallery use public NASA APIs. Without configuration they use `DEMO_KEY`, which is limited to **10 requests per hour per IP**. For a reliable experience, get a free key at <https://api.nasa.gov/> and create a `.env.local` file (git-ignored):

```
VITE_NASA_API_KEY=your_key_here
```

The photo gallery also uses Wikimedia Commons, which needs no key. Near-Earth asteroid data is requested one week at a time and cached, so normal browsing stays well below the `DEMO_KEY` limit.

## Sky map

The `/cielo` view calculates the Sun, Moon, planet, star and constellation positions locally with [astronomy-engine](https://github.com/astronexus/AstronomyEngine), using the observer's location and time. No API key or network request is needed. Star positions and constellation lines come from compact catalogs in `src/assets/catalogs/` (derived from [d3-celestial](https://github.com/ofrohn/d3-celestial)); see the README in that folder. The time slider simulates other moments, and the constellation guide can link to a highlighted constellation in the map.

## Observing conditions

The dashboard's "Condiciones para observar" card combines three keyless sources: [NOAA SWPC](https://services.swpc.noaa.gov/) (planetary K index and OVATION aurora probability at the observer's nearest grid cell) and [Open-Meteo](https://open-meteo.com/) (current cloud cover). Each source fails independently; the raw aurora grid is cached for 15 minutes and the combined results for 10 minutes.

The location card can also search for cities using Open-Meteo's keyless geocoding API. The dashboard's observing guide uses the locally calculated sky positions and current cloud cover to suggest visible targets; it only recommends night-sky objects after civil twilight.

## Launches

`/lanzamientos` shows upcoming launches from [The Space Devs · Launch Library 2](https://thespacedevs.com/llapi) (no key). The dashboard includes a live countdown card and the launches view can play available YouTube webcasts inside the app. Responses are cached for 5 minutes.
