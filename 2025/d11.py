from functools import cache
from lib import AOCDay, run

TESTDATA = """
aaa: you hhh
you: bbb ccc
bbb: ddd eee
ccc: ddd eee fff
ddd: ggg
eee: out
fff: out
ggg: out
hhh: ccc fff iii
iii: out
"""

TESTDATA2 = """
svr: aaa bbb
aaa: fft
fft: ccc
bbb: tty
tty: ccc
ccc: ddd eee
ddd: hub
hub: fff
eee: dac
dac: fff
fff: ggg hhh
ggg: out
hhh: out
"""


def find_paths(edges, start, end):
    frontier = [(start,)]
    closed = []

    while frontier:
        path, *frontier = frontier

        for nxt in [b for (a, b) in edges if a == path[-1]]:
            newpath = (*path, nxt)
            if nxt == end:
                closed.append(newpath)
            else:
                frontier.append(newpath)

    return closed


@cache
def count_paths(edges, start, end):
    count = 0

    if start == end:
        count += 1

    if (start, end) in edges:
        count += 1

    count += sum(
        count_paths(edges, b, end) for a, b in edges if a == start and b != end
    )

    return count


class AOCDay11(AOCDay):
    def tests(self):
        return [(TESTDATA, 5, None), (TESTDATA2, None, 2)]

    def parse_data(self, s):
        return tuple(
            (line.split(": ")[0], target)
            for line in s.strip().splitlines()
            for target in line.split(": ")[1].split(" ")
        )

    def part1(self, edges):
        return len(find_paths(edges, "you", "out"))

    def part2(self, edges):
        svr_dac = count_paths(edges, "svr", "dac")
        svr_fft = count_paths(edges, "svr", "fft")
        dac_fft = count_paths(edges, "dac", "fft")
        fft_dac = count_paths(edges, "fft", "dac")
        dac_out = count_paths(edges, "dac", "out")
        fft_out = count_paths(edges, "fft", "out")

        return ((svr_dac) * (dac_fft) * (fft_out)) + ((svr_fft) * (fft_dac) * (dac_out))


run(AOCDay11)
