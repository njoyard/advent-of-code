from lib import run, AOCDay


class AOCDay2(AOCDay):
    def tests(self):
        return [("ULL\nRRDDD\nLURDL\nUUUUD", "1985", "5DB3")]

    def parse_data(self, s):
        return s.strip().splitlines()

    def part1(self, data):
        keypad = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
        r, c = 1, 1
        code = ""

        for line in data:
            for m in line:
                if m == "U" and r > 0:
                    r -= 1
                if m == "D" and r < 2:
                    r += 1
                if m == "L" and c > 0:
                    c -= 1
                if m == "R" and c < 2:
                    c += 1
            code = code + str(keypad[r][c])

        return code

    def part2(self, data):
        keypad = [
            [0, 0, 1, 0, 0],
            [0, 2, 3, 4, 0],
            [5, 6, 7, 8, 9],
            [0, "A", "B", "C", 0],
            [0, 0, "D", 0, 0],
        ]
        r, c = 2, 0
        code = ""

        for line in data:
            for m in line:
                nr, nc = r, c
                if m == "U":
                    nr -= 1
                if m == "D":
                    nr += 1
                if m == "L":
                    nc -= 1
                if m == "R":
                    nc += 1
                if nr >= 0 and nr < 5 and nc >= 0 and nc < 5 and keypad[nr][nc] != 0:
                    r, c = nr, nc
            code = code + str(keypad[r][c])

        return code


run(AOCDay2)
