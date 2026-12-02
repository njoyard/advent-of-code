from lib import AOCDay, run


class AOCDay1(AOCDay):
    def tests(self):
        return [
            ('L68\nL30\nR48\nL5\nR60\nL55\nL1\nL99\nR14\nL82', 3, 6)
        ]

    def parse_data(self, s):
        return [
            int(l.replace('L', '-').replace('R', ''))
            for l in s.strip().splitlines()
        ]

    def part1(self, moves):
        pos = 50
        count = 0
        for m in moves:
            pos = pos + m
            if pos % 100 == 0:
                count += 1

        return count

    def part2(self, moves):
        pos = 50
        count = 0
        for m in moves:
            # distance to 0, absolute move
            d, a = (100 - pos, m) if m > 0 else (pos, -m)
            if a >= d:
                # add 1 if we're not already at 0 + number of full turns
                count += (1 if d > 0 else 0) + ((a - d) // 100 if a > d else 0)
            pos = (pos + m) % 100
        return count


run(AOCDay1)
