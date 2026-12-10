from dataclasses import dataclass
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


def draw(file, points, **kwargs):
    """
    Draws an iterable of (x, y, value) points in `file` where:
        x, y should be integers
        value must be a valid PIL color

    `over` can be used to pass a previous return value from this function, and
    draw points over it
    """

    over = kwargs.get("over", None)
    bg = kwargs.get("bg", BLACK)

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

    image = Image.new("RGB", (width, height), bg)

    if over is not None:
        image.paste(over.image, (over.xmin - xmin, over.xmax - xmax))

    draw = ImageDraw.Draw(image)
    for x, y, color in points:
        draw.point((x - xmin, y - ymin), color)

    image.save(file)

    return DrawData(image=image, xmin=xmin, xmax=xmax, ymin=ymin, ymax=ymax)
