from collections import defaultdict
import heapq
import math
import time


# A-star pathfinding
#   start: point
#   is_goal(p) => bool
#   neighbour(p) => [...points]
#   distance(a, b) => number
#   heuristic(p) => number
#   costonly: if True do not reconstruct paths, only return cost
#   predsonly: if True do not reconstruct paths, only return predecessors dict
#   progress: report progress info every second
#   neighdist(p) => {...point:distance}: if specified, neighbours and distance are not used
#
# Returns equivalent paths ([[...point], ...]) and cost
#
# Notes:
# - use heuristic = lambda p: 0 for dijkstra
# - heuristic should never over-estimate the distance to goal!
# - distance(a, b) will only ever be called with b one of neigbours(a)
def astar(
    start,
    is_goal,
    neighbours,
    distance,
    heuristic=lambda p: 0,
    costonly=False,
    predsonly=False,
    progress=None,
    neighdist=None,
):
    frontier = []
    heapq.heappush(frontier, (0, start))
    preds = {}
    costs = defaultdict(lambda: math.inf)
    costs[start] = 0

    st0 = time.time()
    need_path = not costonly

    if neighdist:
        cache = {}

        def cached_neighdist(p):
            if p not in cache:
                cache[p] = neighdist(p)
            return cache[p]

        def neighbours(p):
            return cached_neighdist(p).keys()

        def distance(a, b):
            return cached_neighdist(a)[b]

    def build_paths(point):
        open_paths = [[point]]
        paths = []

        st = time.time()
        while len(open_paths):
            path, *open_paths = open_paths
            point = path[0]
            if point in preds:
                for pred in preds[point]:
                    open_paths.append([pred, *path])
            else:
                paths.append(path)

            if progress:
                nt = time.time()
                if nt - st > 1:
                    progress(
                        f"building paths ({int(nt - st0)}s): {len(open_paths)} open, {len(paths)} complete"
                    )
                    st = nt

        return paths

    st = time.time()
    while frontier:
        _, cur = heapq.heappop(frontier)
        if is_goal(cur):
            if costonly:
                return costs[cur]
            if predsonly:
                return preds
            return build_paths(cur), costs[cur]

        for neighbour in neighbours(cur):
            tcost = costs[cur] + distance(cur, neighbour)
            if need_path and tcost == costs[neighbour]:
                preds[neighbour].append(cur)
            if tcost < costs[neighbour]:
                if need_path:
                    preds[neighbour] = [cur]
                costs[neighbour] = tcost
                priority = tcost + heuristic(neighbour)
                heapq.heappush(frontier, (priority, neighbour))

        if progress:
            nt = time.time()
            if nt - st > 1:
                progress(
                    f"searching ({int(nt - st0)}s): {len(frontier)} open, {len(costs)} costs"
                )
                st = nt

    return None
