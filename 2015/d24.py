from lib import AOCDay, run
from functools import cache
import heapq
import math


@cache
def best_fit(weights, availables):
    if len(weights) == 0:
        if all([a == 0 for a in availables]):
            return (0, 1)
        else:
            raise Exception(
                f"Remaininig weights {weights}, available spaces {availables}"
            )

    best = (math.inf, math.inf)
    w, rest = weights[0], weights[1:]

    for i, a in enumerate(availables):
        if i == 0 and w <= a:
            (c, p) = best_fit(rest, (a - w, *availables[1:]))
            best = min(best, (c + 1, p * w))
        elif w <= a:
            (c, p) = best_fit(
                rest,
                (
                    availables[0],
                    *sorted(availables[1:i] + (a - w,) + availables[i + 1 :]),
                ),
            )
            best = min(best, (c, p))

    return best


class AOCDay24(AOCDay):
    def tests(self):
        return [
            (
                "\n".join([str(i) for i in [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]]),
                (2, 99),
                (2, 44),
            )
        ]

    def parse_data(self, s):
        return tuple(sorted([int(l) for l in s.strip().splitlines()], reverse=True))

    def part1(self, weights):
        total = sum(weights)
        group = total // 3
        return best_fit(weights, (group, group, group))

    def part2(self, weights):
        total = sum(weights)
        group = total // 4
        return best_fit(weights, (group, group, group, group))


run(AOCDay24)
