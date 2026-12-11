from collections.abc import Hashable, Iterable
import colorsys
from dataclasses import dataclass
from functools import cache
import math

from PIL import Image, ImageDraw

WHITE = (255, 255, 255)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)
YELLOW = (255, 255, 0)
CYAN = (0, 255, 255)
MAGENTA = (255, 0, 255)
BLACK = (0, 0, 0)
GRAY = (127, 127, 127)
DGRAY = (63, 63, 63)
LGRAY = (191, 191, 191)


@dataclass
class DrawData:
    image: Image | None
    xmin: int
    ymin: int
    xmax: int
    ymax: int


@cache
def generate_color(value):
    h = hash(value)
    return tuple(
        map(
            lambda v: int(v * 255),
            colorsys.hls_to_rgb(
                ((h >> 0) & 0xFFFF) / 65535.0,
                ((h >> 16) & 0xFFFF) / 65535.0 * 0.5 + 0.25,
                0.5,
            ),
        )
    )


def draw(
    file: str,
    points: Iterable[tuple[int, int, Any]] = [],
    lines: Iterable[tuple[int, int, int, int, Any]] = [],
    over=None,
    bg=BLACK,
    colormap=None,
):
    """
    Draws an iterable of (x, y, value) points in `file` where:
        x, y should be integers
        value should be a PIL color unless `colormap` is specified

    `over` can be used to pass a previous return value from this function, and
    draw points over it

    `bg` specifies the background color (default black)

    `colormap` can be used to specify non-color values in points; when "auto",
    generates colors for each value; otherwise can be a dict {value: color}; any
    value missing from colormap will be generated automatically as with "auto".
    """

    xmin = min(x for x, _, _ in points)
    xmax = max(x for x, _, _ in points)
    ymin = min(y for _, y, _ in points)
    ymax = max(y for _, y, _ in points)

    if over is not None:
        xmin = min(xmin, over.xmin)
        xmax = max(xmax, over.xmax)
        ymin = min(ymin, over.ymin)
        ymax = max(ymax, over.ymax)

    width = xmax - xmin + 1
    height = ymax - ymin + 1

    @cache
    def color_for(value):
        if colormap is None:
            return value

        if isinstance(colormap, dict) and value in colormap:
            return colormap[value]

        return generate_color(value)

    image = Image.new("RGB", (width, height), bg)

    if over is not None:
        image.paste(over.image, (over.xmin - xmin, over.xmax - xmax))

    draw = ImageDraw.Draw(image, "RGBA")

    for x, y, value in points:
        draw.point((x - xmin, y - ymin), color_for(value))

    for xa, ya, xb, yb, value in lines:
        draw.line([xa - xmin, ya - ymin, xb - xmin, yb - ymin], color_for(value))

    image.save(file)

    return DrawData(image=image, xmin=xmin, xmax=xmax, ymin=ymin, ymax=ymax)
