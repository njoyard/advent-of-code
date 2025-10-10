#include "viz.h"

#include <SDL2/SDL.h>

#include <iostream>

namespace viz {

#define VIEW_WIDTH 1280
#define VIEW_HEIGHT 960

int gGridWidth = 1;
int gGridHeight = 1;

SDL_Window* gWindow = NULL;
SDL_Renderer* gRenderer = NULL;
SDL_Texture* gTexture = NULL;

void init() {
  if (SDL_Init(SDL_INIT_VIDEO) < 0) {
    std::cout << "SDL could not initialize! SDL_Error: " << SDL_GetError()
              << std::endl;
  }

  gWindow =
      SDL_CreateWindow("AOC", SDL_WINDOWPOS_UNDEFINED, SDL_WINDOWPOS_UNDEFINED,
                       VIEW_WIDTH, VIEW_HEIGHT, SDL_WINDOW_SHOWN);

  if (gWindow == NULL) {
    std::cout << "Window could not be created! SDL_Error: " << SDL_GetError()
              << std::endl;
    return;
  }

  gRenderer = SDL_CreateRenderer(gWindow, -1, SDL_RENDERER_ACCELERATED);
  if (gRenderer == NULL) {
    std::cout << "Renderer could not be created! SDL Error: " << SDL_GetError()
              << std::endl;
  }

  SDL_SetRenderDrawBlendMode(gRenderer, SDL_BLENDMODE_BLEND);
  setGrid(1, 1);
  frame();
}

void close() {
  if (gRenderer != NULL) {
    SDL_DestroyRenderer(gRenderer);
    gRenderer = NULL;
  }

  if (gWindow != NULL) {
    SDL_DestroyWindow(gWindow);
    gWindow = NULL;
  }

  SDL_Quit();
}

void pause() {
  bool done = false;
  SDL_Event e;

  while (!done) {
    while (SDL_PollEvent(&e) != 0) {
      if (e.type == SDL_QUIT) {
        done = true;
      } else if (e.type == SDL_KEYDOWN) {
        switch (e.key.keysym.sym) {
          case SDLK_q:
          case SDLK_ESCAPE:
            done = true;
            break;
        }
      }
    }

    SDL_Delay(1000 / 30);
  }
}

void frame(int wait) {
  SDL_SetRenderTarget(gRenderer, NULL);
  SDL_RenderCopyEx(gRenderer, gTexture, NULL, NULL, 0, NULL, SDL_FLIP_NONE);
  SDL_RenderPresent(gRenderer);
  SDL_SetRenderTarget(gRenderer, gTexture);

  SDL_Delay(wait ? wait : 1000 / 30);
}

void setGrid(int gw, int gh) {
  if (gTexture) {
    SDL_DestroyTexture(gTexture);
    gTexture = NULL;
  }

  gTexture = SDL_CreateTexture(gRenderer, SDL_PIXELFORMAT_RGBA8888,
                               SDL_TEXTUREACCESS_TARGET, gw, gh);
  SDL_SetRenderTarget(gRenderer, gTexture);
  clear();

  gGridWidth = gw;
  gGridHeight = gh;
}

void clear(const Color& color) {
  SDL_SetRenderDrawColor(gRenderer, color.r, color.g, color.b, 0xFF);
  SDL_RenderClear(gRenderer);
}

void rect(int x, int y, const Color& color) {
  SDL_Rect fillRect = {x, y, 1, 1};
  SDL_SetRenderDrawColor(gRenderer, color.r, color.g, color.b, 0xFF);
  SDL_RenderFillRect(gRenderer, &fillRect);
}

void rect(int x, int y, uint8_t value) { rect(x, y, {value, value, value}); }

}  // namespace viz