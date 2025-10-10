#include "viz.h"

void day1();
void day2();
void day3();
void day4();

int main(int argc, char *args[]) {
  viz::init();

  day1();
  day2();
  day3();
  day4();

  viz::pause();
  viz::close();

  return 0;
}