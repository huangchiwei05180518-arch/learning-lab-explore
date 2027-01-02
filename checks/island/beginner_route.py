"""Record the three-stop beginner walk with one cold start and a peak before reload."""
from trails import check
from visit_receipt import test_visit


def measure(visit):
    check(None,visit.data['url'],visit.w,visit.dest,False,visit=visit)


if __name__=='__main__':
    test_visit(measure)
