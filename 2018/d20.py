from lib import AOCDay, run
from collections import defaultdict


DIRECTIONS = {"E": (-1, 0), "W": (1, 0), "S": (0, 1), "N": (0, -1)}

"""
RDP with grammar:
    Expr    = Part*
    Part    = Move+ | "(" Choices ")"
    Choices = Expr ("|" Expr)*
    Move    = "W" | "E" | "N" | "S"
"""


class Choices:
    def __init__(self, choices):
        self.choices = choices

    def __repr__(self):
        return "(" + " | ".join(repr(c) for c in self.choices) + ")"


class Moves:
    def __init__(self, moves):
        self.moves = moves

    def __repr__(self):
        return self.moves


class Expr:
    def __init__(self, parts):
        self.parts = parts

    def __repr__(self):
        return " ".join(repr(p) for p in self.parts)


def parse_choices(s, i):
    choice, i = parse_expr(s, i)
    choices = [choice]
    while i < len(s) and s[i] == "|":
        choice, i = parse_expr(s, i + 1)
        choices.append(choice)
    return Choices(choices), i


def parse_part(s, i):
    if s[i] == "(":
        start = i
        alts, i = parse_choices(s, i + 1)
        if i >= len(s) or s[i] != ")":
            raise Exception(f'Unclosed "(" opened at index {start}')
        return alts, i + 1
    elif s[i] in "NSEW":
        moves = ""
        while i < len(s) and s[i] in "NSEW":
            moves += s[i]
            i += 1
        return Moves(moves), i
    else:
        raise Exception(f'Unexpected "{s[i]}" at index {i}')


def parse_expr(s, i):
    parts = []
    while i < len(s) and s[i] not in "|)":
        part, i = parse_part(s, i)
        parts.append(part)
    return Expr(parts), i


def parse(s):
    ast, i = parse_expr(s, 0)
    if i != len(s):
        raise Exception(f'Unexpected unparsed chars: "{s[i:]}"')
    return ast


class Base:
    def __init__(self):
        self.rooms = set()
        self.doors = defaultdict(lambda: set())

    def room(self, x, y):
        self.rooms.add((x, y))
        return (x, y)

    def move(self, room, direction):
        rx, ry = room
        dx, dy = direction

        dest = (rx + dx, ry + dy)
        self.rooms.add(dest)
        self.doors[room].add(dest)
        self.doors[dest].add(room)

        return dest

    def visit(self, ast, rooms=None):
        if not rooms:
            rooms = {self.room(0, 0)}

        if isinstance(ast, Moves):
            for c in ast.moves:
                rooms = {self.move(r, DIRECTIONS[c]) for r in rooms}
            return rooms
        elif isinstance(ast, Expr):
            for part in ast.parts:
                rooms = self.visit(part, rooms)
            return rooms
        elif isinstance(ast, Choices):
            return {v for choice in ast.choices for v in self.visit(choice, rooms)}
        else:
            raise Exception(f"Unexpected node: {ast}")

    def bfs(self):
        distances = {(0, 0): 0}
        frontier = {(0, 0)}

        while frontier:
            new = set()
            for r in frontier:
                for o in self.doors[r]:
                    if o not in distances:
                        distances[o] = distances[r] + 1
                        new.add(o)
            frontier = new

        return distances

    def furthest_room(self):
        d = self.bfs()
        return max(d.values())

    def rooms_above_1000(self):
        d = self.bfs()
        return sum(1 for k, v in d.items() if v >= 1000)


class AOCDay20(AOCDay):
    def tests(self):
        return [
            ("^WNE$", 3, None),
            ("^ENWWW(NEEE|SSE(EE|N))$", 10, None),
            ("^ENNWSWW(NEWS|)SSSEEN(WNSE|)EE(SWEN|)NNN$", 18, None),
            ("^ESSWWN(E|NNENN(EESS(WNSE|)SSS|WWWSSSSE(SW|NNNE)))$", 23, None),
            (
                "^WSSEESWWWNW(S|NENNEEEENN(ESSSSW(NWSW|SSEN)|WSWWN(E|WWS(E|SS))))$",
                31,
                None,
            ),
        ]

    def parse_data(self, s):
        base = Base()
        ast = parse(s[1:-1])
        base.visit(ast)
        return base

    def part1(self, base):
        return base.furthest_room()

    def part2(self, base):
        return base.rooms_above_1000()


run(AOCDay20)
