from lib import run, AOCDay
from functools import cache
from hashlib import md5


HEXDIGITS = [f"{i:0x}" for i in range(16)]


@cache
def genhash(seed, num):
    return md5(bytes(f"{seed}{num}", "ascii")).hexdigest()


@cache
def genexthash(seed, num):
    base = genhash(seed, num)
    for i in range(2016):
        base = md5(bytes(base, "ascii")).hexdigest()
    return base


def nextkey(seed, num=0):
    while True:
        candidate = genhash(seed, num)
        indices = [i for i in [candidate.find(d * 3) for d in HEXDIGITS] if i != -1]
        if indices:
            d = candidate[min(indices)]
            if any([d * 5 in genhash(seed, num + 1 + i) for i in range(1000)]):
                return candidate, num
        num += 1


def nextextkey(seed, num=0):
    while True:
        candidate = genexthash(seed, num)
        indices = [i for i in [candidate.find(d * 3) for d in HEXDIGITS] if i != -1]
        if indices:
            d = candidate[min(indices)]
            if any([d * 5 in genexthash(seed, num + 1 + i) for i in range(1000)]):
                return candidate, num
        num += 1


class AOCDay14(AOCDay):
    def tests(self):
        return [("abc", 22728, 22551)]

    def findNkeys(self, seed, n):
        idx = -1
        keys = 0
        self.progress(keys, n, f"idx={idx}")
        while keys < n:
            key, idx = nextkey(seed, idx + 1)
            keys += 1
            self.progress(keys, n, f"idx={idx}")
        return idx

    def findNExtkeys(self, seed, n):
        idx = -1
        keys = 0
        self.progress(keys, n, f"idx={idx}")
        while keys < n:
            key, idx = nextextkey(seed, idx + 1)
            keys += 1
            self.progress(keys, n, f"idx={idx}")
        return idx

    def part1(self, seed):
        return self.findNkeys(seed, 64)

    def part2(self, seed):
        return self.findNExtkeys(seed, 64)


run(AOCDay14)
