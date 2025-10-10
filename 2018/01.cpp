#include <cassert>
#include <iostream>
#include <set>
#include <vector>

#include "util.h"

int calibrate(const std::vector<int>& values) {
  int frequency = 0;

  for (int value : values) {
    frequency += value;
  }

  return frequency;
}

int calibrate2(const std::vector<int>& values) {
  int frequency = 0;
  std::set<int> seen = {frequency};

  while (true) {
    for (int value : values) {
      frequency += value;

      if (seen.count(frequency) != 0) {
        return frequency;
      }

      seen.insert(frequency);
    }
  }
}

void day1() {
  std::vector<int> testValues{1, -2, 3, 1};
  assert(calibrate(testValues) == 3);

  std::vector<int> values = readInts("input/1");
  std::cout << "Day 1 part 1: " << calibrate(values) << std::endl;

  assert(calibrate2(testValues) == 2);

  std::cout << "Day 1 part 2: " << calibrate2(values) << std::endl;
}
