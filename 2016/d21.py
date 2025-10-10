from lib import run, AOCDay
import re


def step(s, instr, debug=False):
    numbers = list(map(int, re.findall(r"\d+", instr)))
    letters = re.findall(r"\W(\w)(?:\W|$)", instr)

    if instr.startswith("swap position"):
        i, j = numbers
        s[i], s[j] = s[j], s[i]
    elif instr.startswith("swap letter"):
        a, b = letters
        s = [a if l == b else (b if l == a else l) for l in s]
    elif instr.startswith("rotate left"):
        (n,) = numbers
        s = s[n:] + s[:n]
    elif instr.startswith("rotate right") or instr.startswith("rotate based"):
        if "based" in instr:
            (l,) = letters
            i = s.index(l)
            n = (1 + i + (1 if i > 3 else 0)) % len(s)
        else:
            (n,) = numbers
        s = s[-n:] + s[:-n]
    elif instr.startswith("reverse"):
        i, j = numbers
        if i == 0:
            s = s[j:i:-1] + [s[0]] + s[j + 1 :]
        else:
            s = s[:i] + s[j : i - 1 : -1] + s[j + 1 :]
    elif instr.startswith("move position"):
        i, j = numbers
        l = s[i]
        s = s[:i] + s[i + 1 :]
        s = s[:j] + [l] + s[j:]
    else:
        raise Exception(f"Wrong instr: {instr}")

    if debug:
        print("".join(s) + " after " + instr)

    return s


def execute(s, instrs, debug=False):
    a = list(s)
    if debug:
        print("".join(a) + " starting string")
    for i in instrs:
        a = step(a, i, debug)
    return "".join(a)


def unstep(s, instr, debug=False):
    numbers = list(map(int, re.findall(r"\d+", instr)))
    letters = re.findall(r"\W(\w)(?:\W|$)", instr)

    if (
        instr.startswith("swap position")
        or instr.startswith("swap letter")
        or instr.startswith("reverse")
    ):
        s = step(s, instr)
    elif instr.startswith("rotate left"):
        s = step(s, instr.replace("left", "right"))
    elif instr.startswith("rotate right"):
        s = step(s, instr.replace("right", "left"))
    elif instr.startswith("rotate based"):
        (l,) = letters

        # len -> letter pos -> rotate left amount
        UNROTATE_MAP = {
            5: {1: 1, 3: 2, 5: 3, 2: 4, 0: 1},
            8: {1: 1, 3: 2, 5: 3, 7: 4, 2: 6, 4: 7, 6: 0, 0: 1},
        }

        s = step(s, f"rotate left {UNROTATE_MAP[len(s)][s.index(l)]} step")
    elif instr.startswith("move position"):
        (i, j) = numbers
        s = step(s, f"move position {j} to position {i}")
    else:
        raise Exception(f"Wrong instr: {instr}")

    if debug:
        print("".join(s) + " before " + instr)

    return s


def unscramble(s, instrs, debug=False):
    a = list(s)
    if debug:
        print("".join(a) + " final string")
    for i in reversed(instrs):
        a = unstep(a, i, debug)
    return "".join(a)


class AOCDay21(AOCDay):
    def tests(self):
        return [
            (
                "\n".join(
                    [
                        "swap position 4 with position 0",
                        "swap letter d with letter b",
                        "reverse positions 0 through 4",
                        "rotate left 1 step",
                        "move position 1 to position 4",
                        "move position 3 to position 0",
                        "rotate based on position of letter b",
                        "rotate based on position of letter d",
                    ]
                ),
                "decab",
                "abcde",
            )
        ]

    def parse_data(self, s):
        return s.strip().splitlines()

    def part1(self, instrs):
        if len(instrs) == 8:
            return execute("abcde", instrs)
        return execute("abcdefgh", instrs)

    def part2(self, instrs):
        if len(instrs) == 8:
            return unscramble("decab", instrs)
        return unscramble("fbgdceah", instrs)


run(AOCDay21)
