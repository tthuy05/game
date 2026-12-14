# Frame timings

## Growing fish on 314a320

On 14 December 2026, Chrome for Testing 160.0.8195.19 used an RTX 3050 Laptop through ANGLE D3D11 on Windows. At 1920 × 1080 the aquarium held six fish, with Mây selected and the growth panel visible. A development observer sampled 30 seconds of frame intervals per preset at the end of the aquarium update, after a 2.5 second warm-up. [Raw samples summary](benchmarks/care.jsonl)

| Preset | Mean FPS | Median ms | p95 ms | p99 ms | Selected carp, cm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Balanced | 59.57 | 16.7 | 22.6 | 26.0 | 54.13 → 55.63 |
| Low | 30.05 | 33.3 | 34.0 | 34.9 | 55.77 → 57.00 |

The second run continued the same meal, with Low capped at 30 FPS. On each update the observer compared all six mesh species and scales against the original catch lengths plus their individual growth rates. The model array remained the same throughout. No mismatches were observed.

## Aquarium on b0eef7c

On 14 December 2026, Chrome for Testing 160.0.8195.19 on Windows used an RTX 3050 Laptop through ANGLE D3D11. The development build displayed the tank with all six slots occupied at a viewport of 1920 × 1080. For each setting, the existing engine probe measured 30 seconds of rendered frame intervals after a 2.5 second warm-up. A development observer checked species and uniform scale against the save on every update. The [raw data](benchmarks/aquarium.jsonl) lists the species, sizes, resource counts and timings.

| Preset | Mean FPS | Median ms | p95 ms | p99 ms | Calls | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Balanced | 59.66 | 16.6 | 25.4 | 31.7 | 416 | 679775 |
| Low | 30.05 | 33.3 | 38.1 | 40.7 | 179 | 394649 |

The normal caps are 60 and 30 FPS respectively. Each final frame reported 67 geometries and 29 textures. The production transfer estimate was 194 KiB gzipped. These figures describe the aquarium close-up on this laptop. Physical phone performance is unverified.

## Fishing update on f780a2a

Measured 14 December 2026 on the RTX 3050 Laptop described below. Each Chrome run lasted 30 seconds after warm-up. The viewport was 1920 × 1080 at DPR 1. The lake camera for these runs was at (3, 2.12, 35), looking toward (3, 0, 39.8) from the end of the dock. The field of view was 69 degrees with clear weather at 08:24 and seed 727. The samples include the swimming school and water. They do not measure the reel animation or mobile performance.

| Setting and raw data | Mean FPS | Median ms | p95 ms | p99 ms | Calls | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Balanced](benchmarks/fishing-balanced.jsonl) | 60.07 | 16.6 | 21.9 | 24.8 | 163 | 269936 |
| [Low](benchmarks/fishing-low.jsonl) | 30.03 | 33.3 | 35.8 | 37.8 | 75 | 181870 |

Both settings reached their respective 60 and 30 FPS caps on average. Each sample reported 64 geometries and 29 textures. The production estimate was 189 KiB gzipped. To repeat the measurements, use the procedure below with the camera and weather values above in a local copy of the lake scenario and `ONLY=lake`.

## Original release measurements

Measured on 13 December 2026 on Windows with an Intel Core i5-12500H and NVIDIA GeForce RTX 3050 Laptop GPU. Chrome for Testing 160.0.8195.19 ran headless with WebGL2 through ANGLE D3D11. The renderer string in each log identifies the GPU. Both presets targeted 60 FPS with a 1920 × 1080 viewport at DPR 1.

## Results for 64747e0

Each row covers 30 seconds after warm-up. Median, p95 and p99 are frame intervals in milliseconds. Calls and triangles are the final sampled frame, including extra passes scheduled that frame. They vary with reflection and shadow cadence. G and T count geometry and texture resources reported by Three.js.

| Preset | View | FPS | Median | p95 | p99 | Calls | Triangles | G | T |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Balanced | Sunset exterior | 60.10 | 16.8 | 19.6 | 20.5 | 373 | 502102 | 54 | 14 |
| Balanced | Forest trail | 60.11 | 16.7 | 18.0 | 18.6 | 261 | 454827 | 54 | 14 |
| Balanced | Cabin, night rain | 60.11 | 16.7 | 19.2 | 20.1 | 272 | 563706 | 58 | 14 |
| Balanced | Lakeside | 59.83 | 16.7 | 18.7 | 19.6 | 189 | 305566 | 58 | 14 |
| Balanced | Photo, coffee | 60.11 | 16.7 | 19.3 | 20.3 | 254 | 511703 | 59 | 14 |
| High | Sunset exterior | 60.11 | 16.7 | 19.5 | 20.4 | 381 | 539613 | 54 | 14 |
| High | Forest trail | 60.11 | 16.7 | 17.9 | 18.6 | 273 | 555631 | 54 | 14 |
| High | Cabin, night rain | 60.11 | 16.7 | 18.5 | 19.2 | 515 | 1226996 | 58 | 14 |
| High | Lakeside | 60.01 | 16.7 | 18.1 | 19.0 | 95 | 152784 | 58 | 14 |
| High | Photo, coffee | 60.11 | 16.6 | 19.4 | 20.5 | 255 | 562713 | 59 | 14 |

[Balanced samples](benchmarks/balanced.jsonl) · [High samples](benchmarks/high.jsonl)

The largest sampled frame was the High interior at night. Both presets met the desktop frame pacing target here. The renderer uses instanced vegetation cells, distance tiers, a restricted shadow area and reduced-resolution reflections. Low caps the renderer at 30 FPS, renders at 67% scale, shortens draw distance and uses a sky reflection without a second camera pass. Menu and pause cap at 24 and 12 FPS. Hidden tabs skip simulation and rendering.

## Resource checks for 3256404

On the 1.0.0 release code, a separate 800 × 480 development run cycled Low, High and Balanced three times at the lakeside camera, checking after 30 rendered frames per setting. All nine samples showed 54 geometries, 14 textures and one canvas. These counts describe the sampled view and cannot rule out leaks elsewhere. The production build has one JavaScript bundle, one stylesheet, an SVG icon, HTML and the Three.js notice. The sum of individually gzipped files was approximately 182 KiB.

## Method and limits

Use the dev build to access the camera fixture. The script fixes seed 727, pose, time, weather and FOV. It discards the initial frames and a further 1.8 seconds, then measures intervals between completed JavaScript render submissions. Driver buffering, display cadence and browser scheduling affect these values. GPU execution time, memory in bytes, sustained thermal behaviour and native mobile performance remain unmeasured. The photo sample includes viewfinding and excludes JPEG encoding.

Run `npm run dev -- --port 5193 --strictPort` in a separate terminal, then use PowerShell in the project directory.

```powershell
$env:OUTPUT = 'artifacts/balanced'
$env:PRESET = 'balanced'
node scripts/visual.mjs --bench
$env:OUTPUT = 'artifacts/high'
$env:PRESET = 'high'
node scripts/visual.mjs --bench
```
