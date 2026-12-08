from collections import defaultdict
import math

from lib import AOCDay, run

TEST_INPUT = """
Seed: abcde
Password start: 60
Password length: 8
"""


def step(s, n):
    return s + s[n - 1 : 2 * n - 1][::-1]


def pwgen(seed, start, length):
    """
    Naive approach: step util we reach required length
    """
    s = seed
    n = 1

    while len(s) < start + length:
        s = step(s, n)
        n += 1

    return s[start - 1 : start + length - 1]


def pwgen2(seed, start, length):
    """
    seed has length S; step N adds N chars at the end (chars [N-1 ... 2*N-1[ from the input, reversed)
    so length_after(N) = S + N * (N + 1) / 2
    """

    def char_at(i):
        if i < len(seed):
            return seed[i]
        else:
            # 1. Find which step generated the chunk this char belongs in
            #    That's the smallest n such that
            #      j < n(n+1)/2        (j = index past seed)
            #      n² + n - 2j > 0     (quadratic, a=1 b=1 c=-2j)
            #      n > (-b + sqrt(b² - 4ac)) / 2a
            j = i - len(seed)
            n = (-1 + math.isqrt(1 + 8 * j)) // 2 + 1

            # 2. Determine index k in that chunk
            k = j - n * (n - 1) // 2

            # 3. Determine source index (flip the window)
            s = 2 * (n - 1) - k

            return char_at(s)

    return "".join(char_at(i) for i in range(start - 1, start + length - 1))


class AOCDay8(AOCDay):
    def tests(self):
        return [(TEST_INPUT, "dceacbed", "edebcaac")]

    def parse_data(self, s):
        seed, start, length = map(lambda l: l.split(": ")[1], s.strip().splitlines())
        return seed, int(start), int(length)

    def part1(self, i):
        return pwgen(*i)

    def part2(self, i):
        seed, start, length = i
        return pwgen2(seed, start + 100_000_000_000_000, length)


run(AOCDay8)
