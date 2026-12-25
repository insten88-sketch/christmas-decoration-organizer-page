#!/bin/bash
# Lager alle bildene på nytt. Krever Python 3.13 med bpy, pillow og numpy. PCT og SMP senker kvaliteten for raske prøver.
cd "$(dirname "$0")" && mkdir -p o && export SMP=${SMP:-32}
python a_small.py baubles tag gnome; python c_box.py closed open seq; python b_fir.py wreath garland
export PCT=${PCT:-82}; python d_hero.py natt w p; python d_hero.py dag w p; python webp.py
