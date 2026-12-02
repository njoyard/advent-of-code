from collections import defaultdict
from functools import reduce
import math

from lib import AOCDay, run


TESTDATA = """
162,817,812
57,618,57
906,360,560
592,479,940
352,342,300
466,668,158
542,29,236
431,825,988
739,650,466
52,470,668
216,146,977
819,987,18
117,168,530
805,96,715
346,949,466
970,615,88
941,993,340
862,61,35
984,92,344
425,690,689
"""


def distance(a, b):
    return math.sqrt(sum((a[i] - b[i]) ** 2 for i in range(3)))


class Network:
    def __init__(self):
        self.distances = {}
        self.net_by_node = {}
        self.net_count = 0

    @property
    def nodes(self):
        return self.net_by_node.keys()

    def add_node(self, n):
        if n in self.nodes:
            raise Exception(f"Duplicate node: {n}")

        for existing in self.nodes:
            self.distances[distance(n, existing)] = (n, existing)

        self.net_count += 1
        self.net_by_node[n] = {n}

    def disconnect(self):
        for n in self.nodes:
            self.net_by_node[n] = {n}

        self.net_count = len(self.nodes)

    def connect(self, a, b):
        net_a = self.net_by_node[a]

        if b in net_a:
            return

        self.net_count -= 1
        net_b = self.net_by_node[b]

        # Add nodes from net of B to net of A
        net_a.update(net_b)

        # Link all nodes from net of B to net of A
        for node in net_b:
            self.net_by_node[node] = net_a

    def sizes(self):
        unique_nets = set(frozenset(net) for net in self.net_by_node.values())
        return sorted((len(net) for net in unique_nets), reverse=True)


def connect(n, count=10):
    n.disconnect()
    sorted_pairs = [n.distances[d] for d in sorted(n.distances.keys())]
    connections_made = 0

    while connections_made < count:
        (a, b), *sorted_pairs = sorted_pairs
        connections_made += 1
        n.connect(a, b)

    return reduce(lambda a, b: a * b, n.sizes()[:3])


def connect_all(n):
    n.disconnect()
    sorted_pairs = [n.distances[d] for d in sorted(n.distances.keys())]
    connections_made = 0

    while True:
        (a, b), *sorted_pairs = sorted_pairs
        connections_made += 1
        n.connect(a, b)

        if n.net_count == 1:
            ax, _, _ = a
            bx, _, _ = b
            print(f"single circuit after {connections_made} connections made")
            return ax * bx


class AOCDay8(AOCDay):
    def tests(self):
        return [(TESTDATA, 40, 25272)]

    def parse_data(self, s):
        n = Network()
        for node in [tuple(map(int, l.split(","))) for l in s.strip().splitlines()]:
            n.add_node(node)
        return n

    def part1(self, n):
        return connect(n, 10 if len(n.nodes) == 20 else 1000)

    def part2(self, n):
        return connect_all(n)


run(AOCDay8)
