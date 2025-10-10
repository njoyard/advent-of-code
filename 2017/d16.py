from lib import AOCDay, run


def dance(programs, s):
    programs = list(programs)

    for move in s.strip().split(","):
        if move[0] == "s":
            n = int(move[1:])
            programs = programs[-n:] + programs[:-n]
        elif move[0] == "x":
            i, j = map(int, move[1:].split("/"))
            programs[i], programs[j] = programs[j], programs[i]
        elif move[0] == "p":
            i, j = map(lambda c: programs.index(c), move[1:].split("/"))
            programs[i], programs[j] = programs[j], programs[i]

    return "".join(programs)


def cycle_count(programs, s):
    seen = set([programs])
    count = 0

    while True:
        programs = dance(programs, s)
        count += 1
        if programs not in seen:
            seen.add(programs)
        else:
            return count


def dance_like_you_ve_never_danced_before(programs, s, count):
    cycle = cycle_count(programs, s)
    for _ in range(count % cycle):
        programs = dance(programs, s)
    return programs


class AOCDay16(AOCDay):
    def tests(self):
        return [("s1,x3/4,pe/b", "baedc", None)]

    def part1(self, s):
        programs = "abcdefghijklmnop" if len(s) > 100 else "abcde"
        return dance(programs, s)

    def part2(self, s):
        return dance_like_you_ve_never_danced_before(
            "abcdefghijklmnop", s, 1_000_000_000
        )


run(AOCDay16)
