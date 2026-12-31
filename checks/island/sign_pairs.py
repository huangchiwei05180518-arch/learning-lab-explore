"""Supplementary fixed views from reachable points. Do not count as a walk."""

import sys
from math import pi
from window_views import main

library, pier = "library", "port"
# From the library side, the clipping distance falls between the backing
# and the far ink. Each renderer has its own near plane.
z = 15.43 + (0.084 if "--software" in sys.argv else 0.079)
VIEWS = {
    "skin-b": (library, 9.058, z, 0, 0),
    "skin-type": (library, 8.719, z, 0, 0),
    "b-outer": (library, 8.17, 13.46, -pi + 0.349, 0.027),
    "b-inner": (library, 9.05, 15.955, 0, -0.055),
    "a-outer": (library, 7.83, 13.46, pi - 0.349, 0.027),
    "a-inner": (library, 6.95, 15.955, 0, -0.055),
    "library-out": (library, 8, 12.05, pi, 0.09),
    "library-read": (library, 8.495, 14.30, pi, 0.173),
    "library-read-edge": (library, 8.745, 14.597, pi, 0.173),
    "library-in": (library, 7.134, 15.955, -0.93, 0.351),
    "tile-out": (library, 8, 11.55, pi, -0.62),
    "tile-in": (library, 8, 15.957, 0, -0.46),
    "port-out": (pier, 85.04, 60.3, -pi / 2, 0.16),
    "port-in": (pier, 91.87, 60.3, pi / 2, 0.14),
    "sail-out": (pier, 92.65, 60.3, -pi / 2, 0.15),
    "sail-in": (pier, 98.948, 60.3, pi / 2, 0.188, 0.21382798925746374),
    "near-side": (pier, 92.789, 58.934, 1.923, 0.163),
    "fire-board": ("fire", -35.105, 39.02, 0, -0.196),
    "market-post": ("market", 14.227, 39.61, 0, -0.124),
}
if __name__ == "__main__":
    main(VIEWS)
