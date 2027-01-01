"""Make an explicit prediction at a fresh double-slit desk."""
from campus import press

PROMPT='#lab-forecast'


def predict(p,mode='double'):
    """Use the prediction control, never the physical plate selector."""
    item=p.locator(f'{PROMPT} [data-prediction="{mode}"]')
    item.wait_for()
    press(p,f'{PROMPT} [data-prediction="{mode}"]')
    p.locator(PROMPT).wait_for(state='hidden')
