from lib import AOCDay, run, Intcode


DIRS = {"^": (0, -1), "<": (-1, 0), ">": (1, 0), "v": (0, 1)}


def get_robot(scaffolds):
    w = len(scaffolds[0])
    h = len(scaffolds)

    for y in range(h):
        for x in range(w):
            if scaffolds[y][x] in DIRS:
                return x, y, *DIRS[scaffolds[y][x]]


def get_movements(scaffolds):
    w = len(scaffolds[0])
    h = len(scaffolds)
    x, y, dx, dy = get_robot(scaffolds)

    movements = []

    while True:
        if 0 <= x + dx < w and 0 <= y + dy < h and scaffolds[y + dy][x + dx] == "#":
            x += dx
            y += dy
            if len(movements) and isinstance(movements[-1], int):
                movements[-1] += 1
            else:
                movements.append(1)
        elif 0 <= x + dy < w and 0 <= y - dx < h and scaffolds[y - dx][x + dy] == "#":
            dx, dy = dy, -dx
            movements.append("L")
        elif 0 <= x - dy < w and 0 <= y + dx < h and scaffolds[y + dx][x - dy] == "#":
            dx, dy = -dy, dx
            movements.append("R")
        else:
            break

    return movements


def compress(movements):
    def asciify(seq):
        return ",".join(str(s) for s in seq)

    functions = []
    for i in range(len(movements) - 1):
        for j in range(i + 1, len(movements)):
            a = asciify(movements[i : j + 1])
            if len(a) <= 20:
                functions.append(a)

    target = asciify(movements)

    for i, a in enumerate(functions):
        for j, b in enumerate(functions[i:]):
            for c in functions[j:]:
                rest = (
                    target.replace(a, "").replace(b, "").replace(c, "").replace(",", "")
                )

                if len(rest) == 0:
                    seq = target.replace(a, "A").replace(b, "B").replace(c, "C")
                    if len(seq) <= 20:
                        return seq, a, b, c


class AOCDay9(AOCDay):
    def parse_data(self, s):
        return list(map(int, s.strip().split(",")))

    def part1(self, p):
        ic = Intcode(p)
        output = ic.run(ascii=True)
        scaffolds = output.strip().splitlines()

        w = len(scaffolds[0])
        h = len(scaffolds)

        # print(output)
        return sum(
            x * y
            for y, r in enumerate(scaffolds)
            for x, c in enumerate(r)
            if 0 < x < w - 1
            and 0 < y < h - 1
            and r[x - 1 : x + 2] == "###"
            and scaffolds[y - 1][x] == "#"
            and scaffolds[y + 1][x] == "#"
        )

    def part2(self, p):
        self.progress_text("Fetching map")
        with self.time("map"):
            ic = Intcode(p)

        state = ic.save()
        scaffolds = ic.run(ascii=True).strip().splitlines()

        self.progress_text("Computing movement routines")
        with self.time("routine"):
            main, a, b, c = compress(get_movements(scaffolds))

        self.progress_text("Executing routines")
        ic.restore(state)
        ic.mem[0] = 2

        with self.time("intcode"):
            return ic.run(input=f"{main}\n{a}\n{b}\n{c}\nn\n")[-1]


run(AOCDay9)
