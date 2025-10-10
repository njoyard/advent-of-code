from common import run_day

def is_safe(report):
    deltas = [report[i] - report[i+1] for i in range(len(report) - 1)]
    signs = set(map(lambda d: 1 if d > 0 else -1 if d < 0 else 0, deltas))
    if len(signs) > 1:
        return False
    if 0 in signs:
        return False 
    if max(map(abs, deltas)) > 3:
        return False
    return True

def is_safe_dampened(report):
    l = len(report)
    for i in range(len(report)):
        if is_safe(report[:i] + report[i+1:]):
            return True
    return False

def part1(reports):
    count = 0
    for r in reports:
        if is_safe(r):
            count += 1
    return count

def part2(reports):
    count = 0
    for r in reports:
        if is_safe_dampened(r):
            count += 1
    return count

run_day(2, part1, part2)
