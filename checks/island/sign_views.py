"""Saved daylight angles on either side of the original wayfinding."""
from math import pi
from window_views import main
VIEWS={
    'bay-exit':('fire',-24,35.733,pi,.317),
    'bay-aisle':('fire',-24.526,35.995,1.073,.711),
    'bay-inside':('fire',-33.946,36.841,-2.412,.755),
    'bay-street':('fire',-29.327,40.474,0,.407),
    'bay-return':('fire',-29.14,36.92,2.995,.826),
    'mall-door':('mall',-12,35.169,pi,.251),
    'mall-aisle':('mall',-11.7,33,2.94,.131),
    'mall-film':('mall',-2,33.6,0,.286),
    'mall-street':('mall',-12,42.034,0,.289),
    'gym-door':('gym',-92.8069,6.2164,pi,.511),
    'gym-court':('gym',-92.7653,16.3182,0,.38),
    'gym-hall':('gym',-53.4724,-8.35,pi/2,.611),
    'civic-door':('civic',-38.1,35.9,pi,.283),
    'air-door':('air',-37.35,66.6,0,.218)
}
if __name__=='__main__':main(VIEWS)
