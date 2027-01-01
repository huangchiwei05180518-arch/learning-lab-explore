"""Exchange programmes between rooms using the public seat selection."""
from cinema_visit import check
from visit_receipt import test_visit


if __name__=='__main__':
    test_visit(lambda v:check(v,cross=True),phones={390:844,320:568,844:390,800:360})
