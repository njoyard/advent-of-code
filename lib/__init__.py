import os
import re
import sys

from .day import AOCDay
from .pathfinding import astar
from .intcode import Intcode
from .linear import LinearSystem
from .render import draw
from .viz import (
    Viz,
    WHITE,
    RED,
    GREEN,
    BLUE,
    YELLOW,
    CYAN,
    MAGENTA,
    BLACK,
    GRAY,
    DGRAY,
    LGRAY,
)


def run(Kls):
    script = os.path.realpath(sys.argv[0])
    year, day = map(int, re.findall(r"\d+", script))
    Kls(year, day).run()
