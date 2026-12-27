"""Fixed eye positions for both renders. No control or walk claims from this file."""
from math import pi
from window_views import main

VIEWS={
    'nook':('library',8,12.05,pi,.09),
    'shelf-a':('library',6.95,15.955,0,-.055),
    'shelf-b':('library',9.05,15.955,0,-.055),
    'nook-back':('library',7.03,15.958,0,-.07),
    'front':('library',8,13.21,pi,-.07),
    'port':('port',85.04,60.3,-pi/2,.24),
    'shore':('port',92.57,60.3,pi/2,.22),
    'sea':('port',99,60.3,pi/2,.21,.2272921907773598),
    'lib':('library',4.32,12.61,pi,.35),
    'exit':('library',4.32,19.06,0,.42),
    'gate':('port',93.973,60.3,-1.491,.164)
}

if __name__=='__main__':main(VIEWS)
