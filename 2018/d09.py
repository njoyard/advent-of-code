from lib import AOCDay, run
from collections import deque
import re


class Marble:
    def __init__(self, value, cw=None, ccw=None):
        self.value = value
        self.cw = cw or self
        self.ccw = ccw or self

    def insert1after(self, value):
        ccw, cw = self.cw, self.cw.cw
        other = Marble(value, cw, ccw)
        ccw.cw = other
        cw.ccw = other
        return other

    def remove7before(self):
        m = self
        for _ in range(7):
            m = m.ccw
        m.cw.ccw = m.ccw
        m.ccw.cw = m.cw
        return m.cw, m.value


class AOCDay9(AOCDay):
    def tests(self):
        return [
            ("9 players; last marble is worth 25 points", 32, None),
            ("10 players; last marble is worth 1618 points", 8317, None),
            ("13 players; last marble is worth 7999 points", 146373, None),
            ("17 players; last marble is worth 1104 points", 2764, None),
            ("21 players; last marble is worth 6111 points", 54718, None),
            ("30 players; last marble is worth 5807 points", 37305, None),
        ]

    def parse_data(self, s):
        return tuple(map(int, re.findall(r"\d+", s)))

    def play(self, players, last_marble):
        marble = 1
        player = 0
        scores = [0] * players

        current = Marble(0)
        while marble <= last_marble:
            if marble % 23 == 0:
                current, removed = current.remove7before()
                scores[player] += marble + removed
            else:
                current = current.insert1after(marble)

            marble += 1
            player = (player + 1) % players

        return max(scores)

    def part1(self, data):
        return self.play(*data)

    def part2(self, data):
        players, lastmarble = data
        return self.play(players, lastmarble * 100)


run(AOCDay9)
