#include <fstream>
#include <string>
#include <vector>

std::vector<int> readInts(std::string path) {
  std::ifstream file{path};
  std::vector<int> data{};

  while (file) {
    std::string line;
    std::getline(file, line);

    if (line.length() > 0) {
      data.push_back(atoi(line.c_str()));
    }
  }

  return data;
}

std::vector<std::string> readStrings(std::string path) {
  std::ifstream file{path};
  std::vector<std::string> data{};

  while (file) {
    std::string line;
    std::getline(file, line);

    if (line.length() > 0) {
      data.push_back(line);
    }
  }

  return data;
}
