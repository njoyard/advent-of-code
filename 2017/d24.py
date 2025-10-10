from lib import AOCDay, run
import heapq


class AOCDay24(AOCDay):
    def tests(self):
        return [("0/2\n2/2\n2/3\n3/4\n3/5\n0/1\n10/1\n9/10", 31, 19)]

    def parse_data(self, s):
        return set(tuple(map(int, l.split("/"))) for l in s.strip().splitlines())

    def strongest_bridge(self, ports, connector):
        def other(port, value):
            return port[1] if port[0] == value else port[0]

        if any(p for p in ports if connector in p):
            return max(
                sum(p) + self.strongest_bridge(ports - {p}, other(p, connector))
                for p in ports
                if connector in p
            )
        else:
            return 0

    def part1(self, ports):
        return self.strongest_bridge(ports, 0)

    def longest_bridge(self, ports):
        def other(port, value):
            return port[1] if port[0] == value else port[0]

        counter = 0
        frontier = []
        longest = (0, 0)

        heapq.heappush(frontier, (0, 0, counter, 0, ports))
        counter += 1

        while frontier:
            bridge = heapq.heappop(frontier)
            length, strength, _, connector, remaining = bridge
            length, strength = -length, -strength

            longest = max(longest, (length, strength))

            for p in remaining:
                if connector not in p:
                    continue

                heapq.heappush(
                    frontier,
                    (
                        -(length + 1),
                        -(strength + sum(p)),
                        counter,
                        other(p, connector),
                        remaining - {p},
                    ),
                )
                counter += 1

        return longest[1]

    def part2(self, ports):
        return self.longest_bridge(ports)


run(AOCDay24)
