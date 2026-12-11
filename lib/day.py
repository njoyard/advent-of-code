import re
import sys

from aocd import get_data

from .render import draw
from .timer import Timer
from .terminal import RED, GREEN, BOLD, YELLOW, BLUE, RESET, PREVL, ERASE


class AOCDay:
    def __init__(self, year, day):
        self.year = year
        self.day = day
        self.reset()

    def abort(self, message=None):
        print("")

        if message:
            print(f"{RED}{BOLD}Aborted:{RESET} {message}")
        else:
            print(f"{RED}{BOLD}Aborted.{RESET}")

        sys.exit()

    def reset(self):
        self.testing = False
        self.timers = []
        self.progress_lines = 0
        self.drawn_frames = 0
        self.draw_data = None

    def tests(self):
        return []

    def get_data(self):
        return get_data(day=self.day, year=self.year)

    def parse_data(self, data):
        return data

    def part1(self, data):
        print(repr(data))

    def part2(self, data):
        pass

    def time(self, name):
        timer = Timer(name)
        self.timers.append(timer)
        return timer

    def get_timers(self):
        return ", ".join([f"{t.name} {t}" for t in self.timers])

    def print_timers(self):
        print("Times: " + self.get_timers())

    def progress(self, p, t=0, text=None):
        if t:
            if t > 100:
                text = f"{p}/{t}" + (f" {text}" if text else "")
                p = 100 * p // t
                t = 100

            line = f'[{"#" * p}{" " * (t - p)}]'
        else:
            line = "." * p

        if text:
            line += f" {text}"

        self.progress_text(line)

    def progress_text(self, t):
        line = str(t)
        while self.progress_lines > 0:
            line = f"{PREVL}{ERASE}{line}"
            self.progress_lines -= 1

        print(line)
        self.progress_lines = line.count("\n") + 1

    def draw(self, points, **kwargs):
        if kwargs.get("clear", False):
            del kwargs["clear"]
            self.draw_data = None

        with self.time("draw"):
            parts = [f"d{self.day:02d}", f"part{self.running_part}"]

            if self.testing:
                parts.append(
                    f"test{re.sub(r'[<>:"/\\|?*\x00-\x1f]', '_', self.testing)}"
                )

            parts.append(f"{self.drawn_frames:04d}")

            self.draw_data = draw(
                f"{'-'.join(parts)}.png", points, over=self.draw_data, **kwargs
            )
            self.drawn_frames += 1

    def run_part(self, part):
        run = (lambda d: self.part1(d)) if part == 1 else (lambda d: self.part2(d))

        print(f"\n{BOLD}Part {part}{RESET}")

        tests = 0
        for i, test in enumerate(self.tests()):
            if len(test) == 4:
                d, a, b, tid = test
            else:
                d, a, b = test
                tid = f"#{i + 1}"
            self.testing = tid
            r = a if part == 1 else b
            if r is not None:
                with self.time("parse"):
                    d = self.parse_data(d)
                with self.time("test"):
                    result = run(d)
                self.progress_lines = False
                if result != r:
                    print(
                        f"Test {tid} {RED}failed{RESET}: {result} != {r} ({self.get_timers()})"
                    )
                else:
                    print(f"Test {tid} {GREEN}OK{RESET} ({self.get_timers()})")
                self.reset()

        data = self.get_data()
        with self.time("parse"):
            data = self.parse_data(data)

        with self.time("exec"):
            print(f"Result: {BOLD}{YELLOW}{run(data)}{RESET}")

        self.print_timers()
        self.reset()

    def run(self):
        print(f"{BOLD}{BLUE}AOC {self.year} day {self.day}{RESET}")

        for part in (1, 2):
            self.running_part = part
            self.run_part(part)
