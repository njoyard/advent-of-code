from lib import AOCDay, run
from collections import defaultdict


class AOCDay12(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "0 <-> 2",
                        "1 <-> 1",
                        "2 <-> 0, 3, 4",
                        "3 <-> 2, 4",
                        "4 <-> 2, 3, 6",
                        "5 <-> 6",
                        "6 <-> 4, 5",
                    ]
                ),
                6,
                2,
            )
        ]

    def parse_data(self, s):
        links = defaultdict(lambda: set())
        for l in s.strip().splitlines():
            left, right = l.split(" <-> ")
            for r in right.split(", "):
                links[int(left)].add(int(r))
                links[int(r)].add(int(left))
        return links

    def group(self, start, links):
        frontier = [start]
        group = set()

        while frontier:
            i, *frontier = frontier

            if i not in group:
                group.add(i)
                frontier.extend(links[i])

        return group

    def groups(self, links):
        remaining = set(links.keys())
        groups = 0

        while len(remaining):
            i = remaining.pop()
            groups += 1
            remaining -= self.group(i, links)

        return groups

    def part1(self, links):
        return len(self.group(0, links))

    def part2(self, links):
        return self.groups(links)


run(AOCDay12)
