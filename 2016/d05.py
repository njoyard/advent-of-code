from lib import run, AOCDay
from hashlib import md5


class AOCDay5(AOCDay):
    def tests(self):
        return [("abc", "18f47a30", "05ace8e3")]

    def part1(self, seed):
        v = 0
        p = ""

        self.progress(0, 8)
        while len(p) < 8:
            h = md5(f"{seed}{v}".encode("ascii")).hexdigest()
            if h.startswith("00000"):
                p = p + h[5]
                self.progress(len(p), 8)
            v += 1

        return p

    def part2(self, seed):
        v = 0
        p = ["_"] * 8
        c = 0

        self.progress(c, 8)
        while "_" in p:
            h = md5(f"{seed}{v}".encode("ascii")).hexdigest()
            if h.startswith("00000"):
                pos = int(h[5], 16)
                if pos < 8 and p[pos] == "_":
                    p[pos] = h[6]
                    c += 1
                    self.progress(c, 8)
            v += 1

        return "".join(p)


run(AOCDay5)
