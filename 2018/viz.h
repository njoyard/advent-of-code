#ifndef VIZ_H
#define VIZ_H

#include <SDL2/SDL.h>

namespace viz {
struct Color {
  uint8_t r;
  uint8_t g;
  uint8_t b;
  uint8_t a = 0xFF;
};

void init();
void close();
void pause();
void frame(int wait = 0);

void setGrid(int gw, int gh);
void clear(const Color& color = {0, 0, 0});
void rect(int x, int y, const Color& color);
void rect(int x, int y, uint8_t value);
}  // namespace viz

#endif