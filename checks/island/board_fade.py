"""Streets, stations and the rooms behind their doors: boards that read or go.

    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part campus
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part shore
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part works
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part wafer
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part metro
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part rail
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part bus
    python checks/island/board_fade.py --width 1280 390 --out /tmp/island-board-fade --part camp

Follows the guide, puts on the clean suit where the guide asks for it, rides
the train to the sports hall and back and the shuttle to the plaza, walks the rear yard of the camp, and
reads painted pixels like sign_fade.py. Boxes are measured from the corner of
the canvas at the guide's own stops. The parts can run side by side. Leave out
--part to run them all.
"""
import sys
from math import pi

from browser import GUIDE, USE, act, follow, settle
from campus import press
from field_walk import go
from line2.foot import along, look
from local_inset import select
from sign_fade import ink
from visit_receipt import test_visit
from window_route import start

CLEAR, FADED = True, False
SUIT = ('waferGown', 'waferAir', 'waferBox')
STOPS = {
    1280: {
        'campus': {
            'school': {
                1: [('量測桌 behind the model', (288, 190, 364, 218), FADED), ('教室 on the model', (453, 476, 735, 528), CLEAR)],
                3: [('量測桌 behind a plant', (966, 142, 1019, 176), FADED), ('量測桌', (508, 109, 688, 150), CLEAR)]},
            'library': {0: [('圖書館', (555, 145, 706, 196), CLEAR)]},
            'hospital': {
                2: [('衛教操作區 behind a post', (814, 186, 864, 206), FADED), ('報到 B11', (466, 148, 735, 193), CLEAR)]}},
        'shore': {
            'passenger-pier': {
                1: [('岸上駕駛台 behind a post', (905, 205, 954, 239), FADED), ('售票服務台', (348, 189, 431, 241), CLEAR)]},
            'spaceport': {
                2: [('乘員通話 from the front', (460, 48, 730, 101), CLEAR)],
                3: [('乘員通話 under 回廣場', (988, 112, 1170, 136), FADED)]},
            'aviation-terminal': {
                3: [('報到服務台 behind the tree', (784, 225, 811, 270), FADED), ('抵達出口', (577, 246, 671, 275), CLEAR)],
                4: [('公共等候區 in front of its column', (877, 171, 1084, 205), CLEAR)]}},
        'works': {
            'power-hall': {
                10: [('綠坡展廊', (429, 93, 759, 160), CLEAR)],
                12: [('草坡剖面 under the buttons', (62, 110, 352, 132), FADED), ('雨水花園 under 回廣場', (852, 89, 1062, 130), FADED)]}},
        'wafer': {
            'wafer-hall': {
                4: [('顯影、蝕刻與剝膠 under the buttons', (203, 51, 383, 111), FADED), ('薄膜與塗膠', (488, 53, 700, 109), CLEAR)],
                9: [('成品終測 under the buttons', (215, 51, 373, 111), FADED), ('封裝', (488, 53, 700, 109), CLEAR)],
                18: [('黃光觀察 under 回廣場', (855, 89, 1064, 130), FADED), ('高架運送', (479, 481, 709, 529), CLEAR)]}},
        'metro': {
            'metro-centre': {
                4: [('感應區', (488, 113, 700, 159), CLEAR)]},
            'metro-campus': {
                4: [('校園出口 across the top', (240, 6, 460, 34), FADED), ('往 市中心站', (483, 207, 638, 248), CLEAR)],
                5: [('站務交接 under the pad', (885, 455, 1060, 495), FADED), ('待感應', (493, 187, 695, 244), CLEAR)]}},
        'rail': {
            'island-station': {
                2: [('島內線月台 under 回廣場', (890, 84, 1070, 134), FADED), ('體育館站', (476, 240, 714, 347), CLEAR)],
                8: [('往 體育館站 after the return trip', (386, 46, 802, 122), CLEAR)]}},
        'bus': {
            'shuttle-old': {
                3: [('行車單 across the left edge', (4, 300, 66, 340), FADED), ('車站前・轉火車', (394, 122, 794, 178), CLEAR)],
                6: [('往 中央廣場 from the seat', (458, 88, 730, 148), CLEAR)], 7: []},
            'shuttle-plaza': {
                1: [('中央廣場', (436, 140, 738, 195), CLEAR)],
                2: [('中央廣場 under the buttons', (260, 12, 440, 46), FADED), ('按燈', (539, 233, 649, 284), CLEAR)]},
            'shuttle-shops': {1: [('商圈・轉捷運', (420, 135, 783, 194), CLEAR)]}},
        'camp': {
            'camp-visitor': {
                1: [('指揮所 behind a post', (312, 442, 372, 474), FADED), ('營舍 behind a post', (904, 446, 990, 472), FADED)],
                3: [('值勤交接', (501, 260, 900, 348), CLEAR)],
                4: [('回營門', (173, 427, 341, 485), CLEAR)]}},
    },
    390: {
        'campus': {
            'school': {
                1: [('量測桌 behind the model', (41, 182, 76, 194), FADED), ('教室 on the model', (116, 312, 246, 336), CLEAR)],
                3: [('量測桌 across the right edge', (348, 160, 360, 175), FADED), ('量測桌', (142, 145, 224, 163), CLEAR)]},
            'library': {
                1: [('分類上架 across the right edge', (312, 202, 360, 214), FADED), ('查詢', (134, 378, 228, 401), CLEAR)]},
            'hospital': {
                2: [('衛教操作區 behind a post', (299, 173, 325, 183), FADED), ('報到 B11', (113, 153, 256, 176), CLEAR)],
                3: [('洗手台 across the left edge', (2, 113, 60, 131), FADED), ('報到 B11', (135, 156, 229, 178), CLEAR)]}},
        'shore': {
            'passenger-pier': {
                1: [('售票服務台', (61, 178, 101, 203), CLEAR)]},
            'spaceport': {2: [('乘員通話 from the front', (119, 117, 243, 140), CLEAR)]},
            'aviation-terminal': {
                3: [('出發 安檢 across the left edge', (2, 193, 61, 213), FADED), ('抵達出口', (173, 206, 217, 221), CLEAR)],
                4: [('公共等候區 across the right edge', (300, 173, 355, 187), FADED), ('報到服務台', (107, 145, 255, 171), CLEAR)]}},
        'works': {
            'power-hall': {
                6: [('綠坡展廊 under 回廣場', (263, 102, 360, 119), FADED), ('變電', (120, 118, 242, 143), CLEAR)],
                9: [('綠坡展廊 ↑ beside the map', (151, 179, 211, 190), CLEAR)],
                12: [('草坡剖面 across the left edge', (2, 135, 70, 154), FADED), ('雨水花園 across the right edge', (299, 135, 360, 154), FADED)]}},
        'wafer': {
            'wafer-hall': {
                4: [('顯影、蝕刻與剝膠 across the left edge', (66, 120, 87, 143), FADED), ('薄膜與塗膠', (132, 119, 230, 144), CLEAR)],
                9: [('封裝 between its neighbours', (132, 119, 230, 144), CLEAR), ('晶圓切割 across the right edge', (276, 118, 360, 145), FADED)],
                13: [('潔淨展廊 ↑ beside the map', (130, 148, 232, 166), CLEAR)],
                15: [('入室更衣 under the buttons', (168, 87, 258, 116), FADED), ('入室更衣 on the plinth', (130, 311, 232, 334), CLEAR)]}},
        'metro': {
            'metro-centre': {
                3: [('待感應 across the right edge', (322, 210, 358, 226), FADED), ('售票機', (129, 145, 233, 171), CLEAR)]},
            'metro-campus': {
                4: [('目前在 校園站 across the right edge', (308, 246, 358, 256), FADED), ('售票機', (123, 145, 208, 171), CLEAR)]}},
        'rail': {
            'island-station': {
                2: [('島內線月台 across the right edge', (312, 132, 358, 156), FADED), ('體育館站', (127, 204, 236, 253), CLEAR)],
                8: [('往 體育館站 after the return trip', (90, 118, 276, 149), CLEAR)]}},
        'bus': {
            'shuttle-old': {
                4: [('車站前 across the left edge', (3, 138, 45, 160), FADED), ('按燈', (155, 217, 201, 240), CLEAR)],
                6: [('往 中央廣場 from the seat', (89, 105, 273, 145), CLEAR)], 7: []},
            'shuttle-plaza': {
                2: [('中央廣場 across the left edge', (4, 102, 112, 130), FADED), ('按燈', (156, 201, 206, 224), CLEAR)]},
            'shuttle-shops': {
                2: [('按燈', (159, 216, 208, 240), CLEAR)]}},
        'camp': {
            'camp-visitor': {
                1: [('指揮所 across the left edge', (12, 427, 42, 448), FADED)],
                3: [('值勤交接', (126, 326, 323, 370), CLEAR)]}},
    },
}
# From the hall platform to the sports hall and back. The destination over
# the door changes while the train is standing, and nothing moves after it.
RIDES = {('island-station', 7): '體育館站', ('island-station', 8): '大廳月台'}
# The shuttle leaves on boarding. Look from the seat, then get off.
BUS = {('shuttle-old', 6): '搭接駁車', ('shuttle-old', 7): '下車'}
# The guide stops at the gate. The yard behind it is walked by hand.
YARD = [[], [('z', 73.62, pi, .02)], [('z', 86.13, pi, .02)], [('x', 9.12, -pi/2, -.09)], [('x', 1, pi/2, .02), ('z', 86, 0, .02)]]
PARTS = list(STOPS[1280])
if '--part' in sys.argv:
    at = sys.argv.index('--part')
    PARTS = [sys.argv[at+1]]
    del sys.argv[at:at+2]


def dress(p):
    """The clean room opens after the suit, the air shower and the box."""
    use = p.locator(USE)
    if use.is_visible() and use.get_attribute('data-equipment') in SUIT:
        act(p, 'e')
        p.wait_for_timeout(400)
        p.locator(USE+'[aria-busy=true]').wait_for(state='detached', timeout=25000)
        p.wait_for_timeout(400)
        p.locator(GUIDE).wait_for(timeout=15000)


def ride(p, stop):
    for label in ('上車', '發車', '下車'):
        p.wait_for_function("t=>document.querySelector('#rail-action:not([hidden])')?.innerText===t", arg=label)
        press(p, '#rail-action')
        settle(p)
    p.wait_for_function("t=>document.querySelector('#location').innerText.includes(t)", arg=stop)


def advance(v, place, i):
    p = v.page
    if place == 'camp-visitor':
        for axis, target, yaw, pitch in YARD[i]:
            along(v, axis, target, yaw, tol=.265)
            look(p, yaw, pitch)
    elif (place, i) in RIDES:
        ride(p, RIDES[place, i])
    elif (place, i) in BUS:
        p.wait_for_function("t=>document.querySelector('#rail-action:not([hidden])')?.innerText.startsWith(t)", arg=BUS[place, i])
        press(p, '#rail-action')
        settle(p)
        if i == 6:
            press(p, '#shuttle-view')
    else:
        dress(p)
        follow(p)


def check(v):
    p = v.page
    wrong = []
    v.weight('plaza')
    for part in PARTS:
        for place, stops in STOPS[v.w][part].items():
            if place == 'camp-visitor':
                start(p)
                go(p, place)
            else:
                select(p, place)
            for i in range(max(stops)+1):
                if i:
                    advance(v, place, i)
                if i not in stops:
                    continue
                settle(p)
                p.wait_for_timeout(500)
                shot = f'{place}-{i:02d}'
                v.shot(shot)
                # The map used to change shape on each repaint here, and the
                # wide one covers the next sign.
                if v.w < 680 and (place, i) in (('power-hall', 9), ('wafer-hall', 13)):
                    assert p.locator('#nearby-map').get_attribute('data-compact') is None, shot
                # follow() may scroll the page on a phone.
                b = p.locator('#world').bounding_box()
                for name, (l, t, r, d), readable in stops[i]:
                    # An overhead carrier may cross a blank board. It moves
                    # on, lettering does not.
                    for again in range(4):
                        if again:
                            p.wait_for_timeout(1500)
                            v.shot(shot)
                        share = ink(v.dest/(shot+'.png'), tuple(round(n) for n in (l+b['x'], t+b['y'], r+b['x'], d+b['y'])))
                        ok = share > .08 if readable else share < .015
                        if ok or readable:
                            break
                    v.data['steps'].append(dict(place=place, stop=i, board=name, readable=readable, ink=round(share, 4), ok=ok))
                    print(v.w, shot, 'ok  ' if ok else 'FAIL', name, 'readable' if readable else 'faded', round(share, 3), flush=True)
                    if not ok:
                        wrong.append((shot, name, share))
            v.peak()
            print(v.w, place, 'peak', v.data['peak']['total'], flush=True)
    assert not wrong, wrong


if __name__ == '__main__':
    test_visit(check)
