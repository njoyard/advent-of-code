from collections import defaultdict
import matplotlib.pyplot as plt
import colorsys

WHITE = [255, 255, 255]
RED = [255, 0, 0]
GREEN = [0, 255, 0]
BLUE = [0, 0, 255]
YELLOW = [255, 255, 0]
CYAN = [0, 255, 255]
MAGENTA = [255, 0, 255]
BLACK = [0, 0, 0]
GRAY = [127, 127, 127]
DGRAY = [63, 63, 63]
LGRAY = [191, 191, 191]


class Viz:
    def __init__(self):
        self.fig = self.ax = self.im = self.bg = self.data = None
        self.xmin = self.ymin = self.xmax = self.ymax = None

    def generate_colormap(self, values):
        values = list(set(values))
        return {
            v: colorsys.hsv_to_rgb(i / len(values), 1, 1) for i, v in enumerate(values)
        }

    def draw_points(
        self, points, color_map=None, default_color=BLACK, pause=False, clear=False
    ):

        color_map = defaultdict(
            lambda: default_color,
            color_map or self.generate_colormap(v for _, _, v in points),
        )

        if not self.data or clear:
            self.xmin = min(x for x, _, _ in points)
            self.xmax = max(x for x, _, _ in points)
            self.ymin = min(y for _, y, _ in points)
            self.ymax = max(y for _, y, _ in points)
            self.data = [
                [default_color for x in range(self.xmin, self.xmax + 1)]
                for y in range(self.ymin, self.ymax + 1)
            ]

        for x, y, v in points:
            self.data[y - self.ymin][x - self.xmin] = color_map[v]

        if self.fig is None:
            self.fig, self.ax = plt.subplots()
            self.im = self.ax.imshow(self.data, animated=True)
            self.bg = self.fig.canvas.copy_from_bbox(self.fig.bbox)
            plt.show(block=False)
        else:
            self.im.set_data(self.data)

        self.fig.canvas.restore_region(self.bg)
        self.ax.draw_artist(self.im)
        self.fig.canvas.blit(self.fig.bbox)
        self.fig.canvas.flush_events()

        if pause:
            plt.pause(0.1 if pause == True else pause)

    def block(self):
        plt.show(block=True)
