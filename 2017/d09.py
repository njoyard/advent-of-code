from lib import AOCDay, run
from collections import namedtuple


class Parser:
    GROUP = 1
    GARBAGE = 2
    IGNORE = 3
    NODE = namedtuple("node", ("type", "children"))

    def start_group(self):
        self.stack.append((self.state, self.current))
        self.state = Parser.GROUP
        group = Parser.NODE("group", [])
        self.current.children.append(group)
        self.current = group

    def start_garbage(self):
        self.stack.append((self.state, self.current))
        self.state = Parser.GARBAGE
        garbage = Parser.NODE("garbage", [])
        self.current.children.append(garbage)
        self.current = garbage

    def start_ignore(self):
        self.stack.append((self.state, self.current))
        self.state = Parser.IGNORE
        self.current = None

    def end(self):
        self.state, self.current = self.stack.pop()

    def parse(self, stream):
        self.state = Parser.GROUP
        self.stack = []
        self.current = Parser.NODE("root", [])

        for i, c in enumerate(stream):
            try:
                if self.state == Parser.GROUP:
                    if c == "{":
                        self.start_group()
                    elif c == "<":
                        self.start_garbage()
                    elif c == "}":
                        self.end()
                elif self.state == Parser.GARBAGE:
                    if c == ">":
                        self.end()
                    elif c == "!":
                        self.start_ignore()
                    else:
                        self.current.children.append(c)
                elif self.state == Parser.IGNORE:
                    self.end()
            except IndexError:
                raise Exception(f"Pop from empty state at index {i}")

        if len(self.stack):
            raise Exception(f"Unterminated stream: {self.stack}")

        return self.current

    def score(self, node, cur=0):
        return cur + sum(
            self.score(c, cur + 1) for c in node.children if c.type == "group"
        )

    def garbage(self, node):
        if node.type == "garbage":
            return len(node.children)
        else:
            return sum(self.garbage(c) for c in node.children)


class AOCDay9(AOCDay):
    def parse_data(self, s):
        return s.strip()

    def part1(self, s):
        p = Parser()
        root = p.parse(s)
        return p.score(root)

    def part2(self, s):
        p = Parser()
        root = p.parse(s)
        return p.garbage(root)


run(AOCDay9)
