from common import run_day
import re

def part1(s):
    total = 0
    for (a, b) in re.findall(r'mul\((\d+),(\d+)\)', s):
        total = total + int(a) * int(b)
    return total

def part2(s):
    cond = re.sub(r'don\'t\(\).*?do\(\)', '', s, flags=re.S)
    cond = re.sub(r'don\'t\(\).*', '', cond, flags=re.S)
    return part1(cond)

run_day(3, part1, part2, 'string')