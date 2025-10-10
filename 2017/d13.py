from lib import AOCDay, run


class AOCDay13(AOCDay):
    def tests(self):
        return [("0: 3\n1: 2\n4: 4\n6: 4", 24, 10)]

    def parse_data(self, s):
        return [self.parse_scanner(l) for l in s.strip().splitlines()]

    def parse_scanner(self, s):
        d, r = tuple(map(int, s.split(": ")))
        return d, r, r + (r - 2)

    def severity(self, scanners, delay=0):
        layers = max(d for d, r, l in scanners)
        scanners = {d: (r, l) for d, r, l in scanners}

        i = s = 0
        t = delay
        for i in range(layers + 1):
            if i in scanners:
                r, l = scanners[i]
                if t % l == 0:
                    if delay:
                        return 1
                    s += i * r
            t += 1

        return s

    def part1(self, scanners):
        return self.severity(scanners)

    def part2(self, scanners):
        # Bruteforce (~30s), we could use sieving but LCM is way too high
        d = 0
        while True:
            if self.severity(scanners, d) == 0:
                return d
            d += 1


run(AOCDay13)
