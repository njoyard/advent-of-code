from lib import AOCDay, run
from dataclasses import dataclass
import re


@dataclass
class Group:
    ident: str
    units: int
    hp: int
    weak: set[str]
    immune: set[str]
    atk: int
    atype: str
    init: int

    @property
    def power(self):
        return self.units * self.atk

    def damage_to(self, other):
        if self.atype in other.immune:
            return 0

        damage = self.units * self.atk
        return 2 * damage if self.atype in other.weak else damage

    def save(self):
        self.saved_units = self.units
        self.saved_atk = self.atk

    def restore(self):
        self.units = self.saved_units
        self.atk = self.saved_atk

    def __hash__(self):
        return hash(self.ident)


def fight(teams):
    # Target selection

    chosen = set()
    targets = {}

    for teamid, group in sorted(
        ((i, g) for i, t in enumerate(teams) for g in t if g.units > 0),
        key=lambda ig: (-ig[1].power, -ig[1].init),
    ):
        sorted_targets = sorted(
            (
                g
                for g in teams[1 - teamid]
                if g.units > 0 and g not in chosen and group.damage_to(g) > 0
            ),
            key=lambda g: (-group.damage_to(g), -g.power, -g.init),
        )

        if len(sorted_targets):
            targets[group] = sorted_targets[0]
            chosen.add(sorted_targets[0])

    # Attack

    attacks = 0
    for attacking in sorted(targets.keys(), key=lambda g: -g.init):
        if attacking.units == 0:
            continue

        attacks += 1
        defending = targets[attacking]
        damage = attacking.damage_to(defending)
        defending.units = max(0, defending.units - (damage // defending.hp))

    return attacks


def battle(teams):
    while all(any(g.units > 0 for g in t) for t in teams):
        fight(teams)

    return sum(g.units for t in teams for g in t)


def find_boost(teams, day=None):
    for t in teams:
        for g in t:
            g.save()

    boost = 1
    while True:
        if day:
            day.progress_text(f"Trying boost {boost}")

        for i, t in enumerate(teams):
            for g in t:
                g.restore()
                if i == 0:
                    g.atk += boost

        while all(any(g.units > 0 for g in t) for t in teams):
            attacks = fight(teams)
            if attacks == 0:
                # Battle stalled, no group chosed a target
                break

        if attacks > 0 and any(g.units > 0 for g in teams[0]):
            return sum(g.units for g in teams[0])

        boost += 1


class AOCDay24(AOCDay):
    def parse_data(self, s):
        teams = [[], []]
        team = teams[0]
        teamname = None
        groupid = None

        for l in s.strip().splitlines():
            if l == "Infection:":
                team = teams[1]

            if ":" in l:
                teamname = "inf-" if l == "Infection:" else "imm-"
                groupid = 1

            if not l or ":" in l:
                continue

            if "(" in l:
                units, hp, attributes, atk, atype, init = re.search(
                    r"(\d+) .* (\d+) .* \(([^)]+)\) .* (\d+) (\w+) .* (\d+)", l
                ).groups()

                weak = set()
                immune = set()

                for attr in attributes.split("; "):
                    if attr.startswith("weak to "):
                        weak = set(attr[8:].split(", "))
                    else:
                        immune = set(attr[10:].split(", "))
            else:
                units, hp, atk, atype, init = re.search(
                    r"(\d+) .* (\d+) .* (\d+) (\w+) .* (\d+)", l
                ).groups()

                weak = set()
                immune = set()

            team.append(
                Group(
                    f"{teamname}{groupid}",
                    int(units),
                    int(hp),
                    weak,
                    immune,
                    int(atk),
                    atype,
                    int(init),
                )
            )
            groupid += 1

        return teams

    def part1(self, teams):
        return battle(teams)

    def part2(self, teams):
        return find_boost(teams, self)


run(AOCDay24)
