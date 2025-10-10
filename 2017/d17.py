from lib import AOCDay, run
from collections import deque


class AOCDay17(AOCDay):
    def tests(self):
        return [("3", 638, None)]

    def parse_data(self, s):
        return int(s.strip())

    def part1(self, num):
        spinlock = deque([0])

        for i in range(2017):
            spinlock.rotate(-num)
            spinlock.append(i + 1)

        return spinlock.popleft()

    def part2(self, num):
        spinlock = deque([0])

        for i in range(50_000_000):
            if i % 10000 == 0:
                self.progress(i, 50_000_000)
            spinlock.rotate(-num)
            spinlock.append(i + 1)

        return spinlock[spinlock.index(0) + 1]


run(AOCDay17)
