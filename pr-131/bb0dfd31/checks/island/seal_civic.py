"""Check the order of two earned desk stamps and the walk back to the model."""
from seal_walk import revisit,test_visit
from diversion_walk import check as earn


def check(v):
    earn(v)
    revisit(v,['civic-crossing','civic-diversion'],'#building-use[data-equipment="studyTraffic"]')


if __name__=='__main__':test_visit(check)
