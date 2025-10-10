from lib import AOCDay, run, Viz, YELLOW, BLUE, RED, GREEN, CYAN
from collections import namedtuple, defaultdict
import re
import bisect
import math

VERT = 1
HORZ = 2

Segment = namedtuple("Segment", "coord start end mat dir")


class SegmentCollection:
    def __init__(self, segments):
        self.minc = math.inf
        self.maxc = -math.inf
        self.by_coord = defaultdict(lambda: [])
        self.recent = []

        for s in segments:
            self.insert(s, merge=True)

    def __add__(self, other):
        return [*self] + other

    def get_recent(self):
        recent, self.recent = self.recent, []
        return recent

    def insert(self, segment, merge=False):
        if merge:
            mergeable = [
                other
                for other in self.by_coord[segment.coord]
                if segment.mat == other.mat
                and (
                    segment.start - 1 <= other.start <= segment.end + 1
                    or segment.start - 1 <= other.end <= segment.end + 1
                )
            ]

            for s in mergeable:
                self.by_coord[s.coord].remove(s)

            merged = Segment(
                segment.coord,
                min([segment.start] + [s.start for s in mergeable]),
                max([segment.end] + [s.end for s in mergeable]),
                segment.mat,
                segment.dir,
            )
        else:
            merged = segment

        self.minc = min(self.minc, merged.coord)
        self.maxc = max(self.maxc, merged.coord)

        self.recent.append(merged)
        bisect.insort(self.by_coord[merged.coord], merged)
        return merged

    def hit(self, coord, across, bidir=False):
        hit_forward = self._hit(coord, across)

        if bidir:
            return self._hit(coord, across, rev=True), hit_forward
        else:
            return hit_forward

    def _hit(self, coord, across, rev=False):
        coord_range = range(
            coord - 1 if rev else coord + 1,
            self.minc - 1 if rev else self.maxc + 1,
            -1 if rev else 1,
        )

        for c in coord_range:
            if c not in self.by_coord:
                continue
            for s in self.by_coord[c]:
                if s.start <= across <= s.end:
                    return s
                if s.start > across:
                    break

    def merge_adjacent(self, s):
        if s.coord in self.by_coord:
            array = self.by_coord[s.coord]
            i = array.index(s)

            for j in range(i + 1, len(array)):
                o = array[j]
                if o.coord == s.coord and o.start == s.end + 1:
                    s = Segment(s.coord, s.start, o.end, "merged", HORZ)
                else:
                    break

            for j in range(i - 1, -1, -1):
                o = array[j]
                if o.coord == s.coord and o.end == s.start - 1:
                    s = Segment(s.coord, o.start, s.end, "merged", HORZ)
                else:
                    break

        return s

    def points(self):
        return {
            (s.coord, i) if s.dir == VERT else (i, s.coord)
            for segs in self.by_coord.values()
            for s in segs
            for i in range(s.start, s.end + 1)
        }

    def count_water(self):
        return sum(
            s.end - s.start + 1
            for c in range(self.minc, self.maxc + 1)
            if c in self.by_coord
            for s in self.by_coord[c]
            if s.mat in ("flow", "water")
        )


class Spring:
    def __init__(self, x, y, parent=None):
        self.x = x
        self.y = y

        # Relations
        self.parents = {parent} if parent else set()
        self.children = set()

        # Root properties
        self.active = parent.active if parent else {self}
        self.all_springs = parent.all_springs if parent else {}

        # Flows
        self.hflow = None
        self.vflow = None

    def flow_points(self):
        hflows = SegmentCollection([])
        vflows = SegmentCollection([])

        frontier = {self}

        while frontier:
            spring = frontier.pop()

            if spring.vflow:
                vflows.insert(spring.vflow, merge=True)

            if spring.hflow:
                hflows.insert(spring.hflow, merge=True)

            frontier |= spring.children

        return hflows.points() | vflows.points()

    def count_flow(self, miny, maxy):
        return sum(1 for x, y in self.flow_points() if miny <= y <= maxy)

    def flow(self, h, v):
        while self.active:
            spring = self.active.pop()

            if spring.flow_once(h, v):
                self.active.add(spring)

    def flow_once(self, h, v):
        # Find the first horizontal segment that we hit
        ground = h.hit(self.y, self.x)

        if ground:
            # Merge adjacent segments (incl. still water and clay) to get the full supporting ground segment
            ground = h.merge_adjacent(ground)

            # Find the first vertical segments hit in both directions on top of support
            left, right = v.hit(self.x, ground.coord - 1, bidir=True)

            # Check if we hit them before running past the ground
            if left and left.coord < ground.start - 1:
                left = None
            if right and right.coord > ground.end + 1:
                right = None

            if left and right:
                # Set flow from spring to ground
                if ground.coord - 2 >= self.y + 1:
                    self.vflow = Segment(
                        self.x, self.y + 1, ground.coord - 2, "flow", VERT
                    )
                else:
                    self.vflow = None

                # Flood the bottom with a layer of water
                layer, keep = self.flood(
                    ground.coord - 1, left.coord + 1, right.coord - 1
                )

                h.insert(layer, merge=True)
                return keep
            else:
                # Set flow from spring to ground
                self.vflow = Segment(self.x, self.y + 1, ground.coord - 1, "flow", VERT)

                # Split the spring on the left and/or right side of the ground where we are not blocked
                return self.split(ground, left, right)
        else:
            # No hit, flows to the bottom
            self.vflow = Segment(self.x, self.y + 1, h.maxc, "flow", VERT)
            return False

    def spawn(self, x, y):
        if (x, y) in self.all_springs:
            spring = self.all_springs[(x, y)]
            spring.parents.add(self)
        else:
            spring = self.all_springs[(x, y)] = Spring(x, y, self)
        return spring

    def __str__(self):
        return f"<{self.x},{self.y}>"

    def split(self, ground, left, right):
        if self.children:
            # Was already split from another parent
            return False

        if ground.coord - 2 >= self.y + 1:
            self.vflow = Segment(self.x, self.y + 1, ground.coord - 2, "flow", VERT)
        else:
            self.vflow = None

        self.hflow = Segment(
            ground.coord - 1,
            left.coord + 1 if left else ground.start - 1,
            right.coord - 1 if right else ground.end + 1,
            "flow",
            HORZ,
        )

        children = []

        if not left:
            children.append(self.spawn(ground.start - 1, ground.coord - 1))
        if not right:
            children.append(self.spawn(ground.end + 1, ground.coord - 1))

        for c in children:
            self.active.add(c)
            self.children.add(c)

        return False

    def flood(self, y, xstart, xend):
        layer = Segment(
            y,
            xstart,
            xend,
            "water",
            HORZ,
        )

        # Find active springs flooded by layer
        flooded = {
            s for s in self.active | {self} if s.y == y and xstart <= s.x <= xend
        }

        if flooded:
            # Remove their flows, remove them from active springs, record their parents
            parents = set()
            for s in flooded:
                if s in self.active:
                    self.active.remove(s)
                s.hflow = s.vflow = None
                parents |= s.parents

            # Remove flooded from their parents children list
            for p in parents:
                p.children -= flooded

            # Reactivate parents
            self.active |= parents

            # Sanity check
            if not parents:
                raise Exception("no parents")

        return layer, self not in flooded


class GroundSlice:
    def __init__(self, string):
        self.parse(string)

    def parse(self, string):
        vert = []
        horz = []

        for l in string.strip().splitlines():
            if l.startswith("x="):
                # Vertical segment
                s = Segment(*map(int, re.findall(r"\d+", l)), "clay", VERT)
                vert.append(s)

                # Top block as horizontal segment
                horz.append(Segment(s.start, s.coord, s.coord, "clay", HORZ))
            else:
                # Horizontal segment
                s = Segment(*map(int, re.findall(r"\d+", l)), "clay", HORZ)
                horz.append(s)

                # Left block as vertical
                vert.append(Segment(s.start, s.coord, s.coord, "clay", VERT))

                # Right block as vertical
                vert.append(Segment(s.end, s.coord, s.coord, "clay", VERT))

        self.vert = SegmentCollection(vert)
        self.horz = SegmentCollection(horz)

        self.viz = Viz()

    @property
    def max_y(self):
        return self.horz.maxc

    def draw(self, root, max_y=math.inf):
        self.viz.draw_points(
            [(x, y, "flow") for x, y in root.flow_points() if y <= max_y]
            + [
                (x, s.coord, s.mat)
                for s in self.horz.get_recent()
                for x in range(s.start, s.end + 1)
                if s.coord <= max_y
            ]
            + [
                (s.coord, y, s.mat)
                for s in self.vert.get_recent()
                for y in range(s.start, s.end + 1)
                if y <= max_y
            ]
            + [(s.x, s.y, "spring") for s in root.active if s.y <= max_y],
            color_map={
                "clay": YELLOW,
                "water": BLUE,
                "flow": CYAN,
                "merged": GREEN,
                "spring": RED,
            },
        )

    def count_water(self, source, draw=False, drain=False):
        root = Spring(*source)

        root.flow(self.horz, self.vert)

        count = self.horz.count_water() + (
            0 if drain else root.count_flow(self.horz.minc, self.horz.maxc)
        )

        if draw:
            self.draw(root)
            self.viz.block()

        return count


class AOCDay17(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "x=495, y=2..7",
                        "y=7, x=495..501",
                        "x=501, y=3..7",
                        "x=498, y=2..4",
                        "x=506, y=1..2",
                        "x=498, y=10..13",
                        "x=504, y=10..13",
                        "y=13, x=498..504",
                    ]
                ),
                57,
                29,
            )
        ]

    def parse_data(self, s):
        return GroundSlice(s)

    def part1(self, gs):
        return gs.count_water((500, 0))

    def part2(self, gs):
        return gs.count_water((500, 0), drain=True)


run(AOCDay17)
