#include <cassert>
#include <iostream>
#include <map>

#include "util.h"

int checksum(const std::vector<std::string> &boxes) {
  int num2 = 0;
  int num3 = 0;

  for (auto str : boxes) {
    std::map<char, int> counts{};

    for (auto chr : str) {
      if (counts.count(chr) == 0) {
        counts.insert(std::pair<char, int>(chr, 1));
      } else {
        counts[chr]++;
      }
    }

    bool has2 = false;
    bool has3 = false;

    for (auto item : counts) {
      if (std::get<1>(item) == 2) {
        has2 = true;
      } else if (std::get<1>(item) == 3) {
        has3 = true;
      }
    }

    if (has2) {
      num2++;
    }

    if (has3) {
      num3++;
    }
  }

  return num2 * num3;
}

bool match(const std::string &a, const std::string &b) {
  int diff = 0;

  for (size_t i = 0; i < a.length(); i++) {
    if (a[i] != b[i]) {
      if (diff == 1) {
        return false;
      }

      diff++;
    }
  }

  return diff == 1;
}

std::string findBoxes(const std::vector<std::string> &boxes) {
  for (auto a : boxes) {
    for (auto b : boxes) {
      if (match(a, b)) {
        std::string out{""};

        for (size_t i = 0; i < a.length(); i++) {
          if (a[i] == b[i]) {
            out.append(&(a[i]), 1);
          }
        }

        return out;
      }
    }
  }

  return "";
}

void day2() {
  std::vector<std::string> testInput{"abcdef", "bababc", "abbcde", "abcccd",
                                     "aabcdd", "abcdee", "ababab"};

  assert(checksum(testInput) == 12);

  std::vector<std::string> input = readStrings("input/2");
  std::cout << "Day 2 part 1: " << checksum(input) << std::endl;

  std::vector<std::string> testInput2{"abcde", "fghij", "klmno", "pqrst",
                                      "fguij", "axcye", "wvxyz"};

  assert(findBoxes(testInput2).compare("fgij") == 0);

  std::cout << "Day 2 part 2: " << findBoxes(input) << std::endl;
}
