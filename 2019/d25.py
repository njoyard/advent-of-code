from lib import AOCDay, run, Intcode
from itertools import combinations
import re


class SecurityHandler:
    def __init__(self):
        self.inventory = None
        self.combinations = []
        self.current_try = None
        self.fail_pattern = "== Security Checkpoint =="

    def handle(self, out):
        if self.inventory == None:
            self.inventory = "pending"
            return "inv"

        if self.inventory == "pending":
            self.inventory = set(
                l[2:] for l in out.strip().splitlines() if l.startswith("- ")
            )
            for count in range(1, len(self.inventory) + 1):
                self.combinations += list(combinations(self.inventory, count))
            out = self.fail_pattern

        if "You drop" in out or "You take" in out or self.fail_pattern in out:
            if not self.current_try:
                self.current_try = set(self.combinations.pop())

            missing = self.current_try - self.inventory
            if missing:
                item = missing.pop()
                self.inventory.add(item)
                return f"take {item}"

            unwanted = self.inventory - self.current_try
            if unwanted:
                item = unwanted.pop()
                self.inventory.remove(item)
                return f"drop {item}"

            self.current_try = None
            return "north"


class AOCDay25(AOCDay):
    def parse_data(self, s):
        return list(map(int, s.strip().split(",")))

    def part1(self, p):
        ic = Intcode(p)

        # Visit all areas and pick up items (generated after manual exploring)
        instructions = [
            # Pick up fuel cell and back to start
            "south",
            "take fuel cell",
            "north",
            # Pick up mouse, dark matter, klein bottle and back to start
            "west",
            "take mouse",
            "west",
            "south",
            "take dark matter",
            "north",
            "east",
            "north",
            "east",
            "take klein bottle",
            "west",
            "south",
            "east",
            # Go to security checkpoint picking up stuff on the way
            "north",
            "west",
            "south",
            "take planetoid",
            "west",
            "take antenna",
            "east",
            "east",
            "take mutex",
            "south",
            "take whirled peas",
            "south",
            "east",
        ]

        # Find correct combination of items
        h = SecurityHandler()
        out = ic.repl(commands=instructions, handler=lambda o: h.handle(o))

        return re.findall(r"\d+", out)[0]


run(AOCDay25)
