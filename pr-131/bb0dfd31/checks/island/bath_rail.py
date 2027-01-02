"""Leave the upper route on foot and look toward the cubicles from the rail."""
from bath_views import visit
from visit_receipt import test_visit

if __name__=='__main__':test_visit(lambda v: visit(v,edge=True))
