OBJDIR = obj
SRCS = $(wildcard *.cpp)
OBJS = $(patsubst %.cpp,$(OBJDIR)/%.o,$(SRCS))
OUT = aoc-2018

CPP = g++

CPPFLAGS = -g -Og -Wall -Werror -pedantic-errors
LDFLAGS = -lSDL2

all: $(OUT)

run: $(OUT)
	./$(OUT)

$(OUT): $(OBJS)
	$(CPP) $(OBJS) $(LDFLAGS) -o $@

$(OBJDIR)/%.o: %.cpp | $(OBJDIR)
	$(CPP) $(CPPFLAGS) -o $@ -c $<

$(OBJDIR):
	mkdir -p $@

clean:
	@rm $(OUT)
	@rm -R $(OBJDIR)
