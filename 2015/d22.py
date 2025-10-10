from lib import AOCDay, run, astar
import re


class State:
    def __init__(
        self,
        player_turn,
        health,
        mana,
        boss_hp,
        active_effects=None,
        mana_cost=0,
        hard=False,
    ):
        self.player_turn = player_turn
        self.health = health
        self.mana = mana - mana_cost
        self.armor = 0
        self.boss_hp = boss_hp
        self.mana_cost = mana_cost
        self.active_effects = []
        self.hard = hard

        if self.player_turn and self.hard:
            self.health -= 1

        if self.health > 0:
            for n, a, t in active_effects or []:
                a(self)
                if t > 1:
                    self.active_effects.append((n, a, t - 1))

    def __lt__(self, other):
        return other.boss_hp < self.boss_hp

    def effect_shield(self):
        self.armor = 7

    def effect_poison(self):
        self.boss_hp -= 3

    def effect_recharge(self):
        self.mana += 101

    def inactive(self, name):
        return name not in [e[0] for e in self.active_effects]

    def next_states(self, boss_damage):
        if self.health == 0:
            return []

        if self.player_turn:
            states = []

            if self.mana >= 53:
                # Magic missile
                states.append(
                    State(
                        False,
                        self.health,
                        self.mana,
                        self.boss_hp - 4,
                        self.active_effects,
                        53,
                        self.hard,
                    )
                )

            if self.mana >= 73:
                # Drain
                states.append(
                    State(
                        False,
                        self.health + 2,
                        self.mana,
                        self.boss_hp - 2,
                        self.active_effects,
                        73,
                        self.hard,
                    )
                )

            if self.mana >= 113 and self.inactive("shield"):
                states.append(
                    State(
                        False,
                        self.health,
                        self.mana,
                        self.boss_hp,
                        [
                            *self.active_effects,
                            ("shield", lambda s: s.effect_shield(), 6),
                        ],
                        113,
                        self.hard,
                    )
                )

            if self.mana >= 173 and self.inactive("poison"):
                states.append(
                    State(
                        False,
                        self.health,
                        self.mana,
                        self.boss_hp,
                        [
                            *self.active_effects,
                            ("poison", lambda s: s.effect_poison(), 6),
                        ],
                        173,
                        self.hard,
                    )
                )

            if self.mana >= 229 and self.inactive("recharge"):
                states.append(
                    State(
                        False,
                        self.health,
                        self.mana,
                        self.boss_hp,
                        [
                            *self.active_effects,
                            ("recharge", lambda s: s.effect_recharge(), 5),
                        ],
                        229,
                        self.hard,
                    )
                )

            return states
        else:
            return [
                State(
                    True,
                    self.health - max(1, boss_damage - self.armor),
                    self.mana,
                    self.boss_hp,
                    self.active_effects,
                    0,
                    self.hard,
                )
            ]


class AOCDay22(AOCDay):
    def parse_data(self, s):
        return tuple(map(int, re.findall(r"\d+", s.replace("\n", " "))))

    def least_mana(self, boss_hp, boss_damage, hard=False):
        return astar(
            State(True, 50, 500, boss_hp, hard=hard),
            lambda s: s.health > 0 and s.boss_hp <= 0,
            lambda s: s.next_states(boss_damage),
            lambda a, b: b.mana_cost,
            lambda s: s.boss_hp / 7,
            costonly=True,
        )

    def part1(self, boss):
        return self.least_mana(*boss)

    def part2(self, boss):
        return self.least_mana(*boss, True)


run(AOCDay22)
