from lib import run, AOCDay
import re


class AOCDay7(AOCDay):
    def tests(self):
        return [
            (
                "abba[mnop]qrst\nioxxoj[asdfgh]zxcvbn\nabcd[bddb]xyyx\naaaa[qwer]tyui",
                2,
                None,
                "#1",
            ),
            ("aba[bab]xyz", None, 1, "#2.1"),
            ("xyx[xyx]xyx", None, 0, "#2.2"),
            ("aaa[kek]eke", None, 1, "#2.3"),
            ("zazbz[bzb]cdb", None, 1, "#2.4"),
        ]

    def parse_data(self, s):
        return s.strip().splitlines()

    def find_abbas(self, addr):
        abbas = re.findall(r"(.)(.)\2\1", addr)
        return [(a, b) for a, b in abbas if a != b]

    def find_hypernets(self, addr):
        return re.findall(r"\[([^[\]]+)\]", addr)

    def find_supernets(self, addr):
        return re.split(r"\[[^[\]]+\]", addr)

    def supports_tls(self, addr):
        for h in self.find_hypernets(addr):
            if len(self.find_abbas(h)):
                return False
        return len(self.find_abbas(addr)) > 0

    def supports_ssl(self, addr):
        # wrap regexps in a lookahead so the match is empty and we get overlapping matches
        abas = set(
            [
                (a, b)
                for s in self.find_supernets(addr)
                for a, b in re.findall(r"(?=(.)(.)\1)", s)
                if a != b
            ]
        )
        babs = set(
            [
                (a, b)
                for h in self.find_hypernets(addr)
                for b, a in re.findall(r"(?=(.)(.)\1)", h)
                if b != a
            ]
        )

        return len(abas.intersection(babs)) > 0

    def part1(self, addrs):
        return len([1 for a in addrs if self.supports_tls(a)])

    def part2(self, addrs):
        return len([1 for a in addrs if self.supports_ssl(a)])


run(AOCDay7)
