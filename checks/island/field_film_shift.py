"""Play the real film at station five, finish both tasks, return to the gate."""
from browser import pose
from camp_shift import DESK, check_card, inspect
from field_film import CARD, SRC, book, meter, no_media, playback_bytes, watch, win
from field_walk import DIALOG, button
from visit_receipt import test_visit


def at_post(v):
    p=v.page
    before=pose(p)
    previous=p.locator(DESK+' main').inner_text()
    no_media(v)
    v.weight('before-post')
    watch(v,DESK+' [data-do=film]')
    v.weight('post-film-and-game',media=[SRC])
    playback_bytes(v)
    win(v)
    button(p,'close')
    p.locator(DIALOG).wait_for(state='detached')
    check_card(v,'relieved',expected='哪個圖形亮起')
    assert pose(p)==before and p.locator(DESK+' main').inner_text()==previous
    return CARD['stamp']


def check(v):
    meter(v)
    inspect(v,at_post)
    book(v,[CARD['stamp'],'camp-day'])


if __name__=='__main__':
    test_visit(check,phones={390:844})
