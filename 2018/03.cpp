#include <cassert>
#include <iostream>
#include <regex>
#include <set>
#include <string>
#include <vector>

#include "util.h"
#include "viz.h"

struct Rect {
  int id;
  int x;
  int y;
  int w;
  int h;
  bool intact = true;
};

std::vector<Rect> parse(const std::vector<std::string>& lines) {
  std::regex pattern("^#(\\d+) @ (\\d+),(\\d+): (\\d+)x(\\d+)$");
  std::vector<Rect> rects{};

  for (auto line : lines) {
    std::smatch sm{};
    assert(std::regex_match(line, sm, pattern));

    int count = 0;
    Rect rect{};

    for (auto match : sm) {
      switch (count) {
        case 1:
          rect.id = atoi(match.str().c_str());
          break;

        case 2:
          rect.x = atoi(match.str().c_str());
          break;

        case 3:
          rect.y = atoi(match.str().c_str());
          break;

        case 4:
          rect.w = atoi(match.str().c_str());
          break;

        case 5:
          rect.h = atoi(match.str().c_str());
          break;
      }

      count++;
    }

    rects.push_back(rect);
  }

  return rects;
}

bool isGreaterThan1(int x) { return x > 1; }

int countMultiClaims(const std::vector<Rect>& rects) {
  int minx = 9999, miny = 9999, maxx = 0, maxy = 0;

  for (auto rect : rects) {
    minx = std::min(minx, rect.x);
    miny = std::min(miny, rect.y);
    maxx = std::max(maxx, rect.x + rect.w);
    maxy = std::max(maxy, rect.y + rect.h);
  }

  int w = maxx - minx + 1;
  int h = maxy - miny + 1;

  viz::setGrid(w, h);

  std::vector<int> claims{};
  for (int i = 0; i < w * h; i++) {
    claims.push_back(0);
  }

  for (auto rect : rects) {
    for (int rx = rect.x; rx < rect.x + rect.w; rx++) {
      for (int ry = rect.y; ry < rect.y + rect.h; ry++) {
        int x = rx - minx;
        int y = ry - miny;

        claims[y * w + x]++;
        uint8_t value = claims[y * w + x] * 0x20;
        if (claims[y * w + x] > 7) {
          value = 0xFF;
        }

        viz::rect(x, y, value);
      }
    }
  }

  viz::frame();

  return std::count_if(claims.begin(), claims.end(), isGreaterThan1);
}

bool isIntact(const Rect& r) { return r.intact; }

int findSingleClaim(std::vector<Rect>& rects) {
  int minx = 9999, miny = 9999, maxx = 0, maxy = 0;

  for (auto rect : rects) {
    minx = std::min(minx, rect.x);
    miny = std::min(miny, rect.y);
    maxx = std::max(maxx, rect.x + rect.w);
    maxy = std::max(maxy, rect.y + rect.h);
  }

  int w = maxx - minx + 1;
  int h = maxy - miny + 1;

  std::vector<std::set<Rect*>> claimedBy{};

  for (int i = 0; i < w * h; i++) {
    claimedBy.push_back(std::set<Rect*>{});
  }

  viz::setGrid(w, h);

  for (auto it = rects.begin(); it != rects.end(); it++) {
    for (int rx = it->x; rx < it->x + it->w; rx++) {
      for (int ry = it->y; ry < it->y + it->h; ry++) {
        int idx = (ry - miny) * w + (rx - minx);

        claimedBy[idx].insert(&(*it));

        if (claimedBy[idx].size() > 1) {
          for (Rect* r : claimedBy[idx]) {
            r->intact = false;
          }

          viz::rect(rx - minx, ry - miny, {0xFF, 0x40, 0x40});
        } else {
          viz::rect(rx - minx, ry - miny, 0x80);
        }
      }
    }
  }

  auto it = std::find_if(rects.begin(), rects.end(), isIntact);
  for (int rx = it->x; rx < it->x + it->w; rx++) {
    for (int ry = it->y; ry < it->y + it->h; ry++) {
      viz::rect(rx - minx, ry - miny, {0x40, 0xFF, 0x40});
    }
  }

  viz::frame();

  return it->id;
}

void day3() {
  std::vector<std::string> testInput{"#1 @ 1,3: 4x4", "#2 @ 3,1: 4x4",
                                     "#3 @ 5,5: 2x2"};

  std::vector<Rect> testRects = parse(testInput);

  assert(countMultiClaims(testRects) == 4);

  std::vector<Rect> rects = parse(readStrings("input/3"));

  std::cout << "Day 3 part 1: " << countMultiClaims(rects) << std::endl;

  assert(findSingleClaim(testRects) == 3);

  std::cout << "Day 3 part 2: " << findSingleClaim(rects) << std::endl;
}