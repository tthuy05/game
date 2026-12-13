# Runtime
A single Engine owns WebGL2, resizing and a fixed 60 Hz simulation loop with bounded catch-up. Input tracks pointer IDs and keeps a safe pose. Collision uses a radius against axis-aligned obstacles and a shared height function for walking. World generation and gameplay use separate random streams. The player does not carry Three.js references.

Forest partitions instances by 24 m cells. The three vegetation tiers share geometry. Models groups props by material and mesh before instancing. Sky renders a clipped reflection pass on a lower frequency than the main camera. The lake never renders itself. Texture colour maps are sRGB and Three.js does the output transform. See ART_DIRECTION.md.
