#include <algorithm>
#include <cassert>
#include <ctime>
#include <iostream>
#include <map>
#include <regex>
#include <string>
#include <vector>

#include "util.h"

#define YEAR 1518

enum EventType { START, SLEEP, WAKEUP };

struct Event {
  int guard;
  int minutes;
  EventType type;

  int month;
  int day;
  int hour;
  int minute;

  time_t timestamp;

  void print() {
    std::cout << "At minute " << minutes << ", guard #" << guard << " ";
    if (type == EventType::START) {
      std::cout << "started his shift";
    } else if (type == EventType::SLEEP) {
      std::cout << "fell asleep";
    } else {
      std::cout << "woke up";
    }

    std::cout << std::endl;
  }
};

bool compareEvents(const Event& a, const Event& b) {
  return a.timestamp < b.timestamp;
}

std::vector<Event> parseEvents(const std::vector<std::string>& lines) {
  std::regex timePattern("^\\[1518-(\\d+)-(\\d+) (\\d+):(\\d+)\\].*$");
  std::regex shiftPattern("^.*Guard #(\\d+) begins.*$");

  std::vector<Event> events{};

  tm time;
  time.tm_year = YEAR;
  time.tm_sec = 0;

  for (auto line : lines) {
    std::smatch sm{};
    bool timeMatch = std::regex_match(line, sm, timePattern);

    if (!timeMatch) {
      std::cout << "Time does not mach line: " << line << std::endl;
      assert(false);
    }

    int count = 0;
    Event event{};

    for (auto match : sm) {
      switch (count) {
        case 1:
          event.month = atoi(match.str().c_str());
          time.tm_mon = event.month - 1;
          break;

        case 2:
          event.day = time.tm_mday = atoi(match.str().c_str());
          break;

        case 3:
          event.hour = time.tm_hour = atoi(match.str().c_str());
          break;

        case 4:
          event.minute = time.tm_min = atoi(match.str().c_str());
          break;
      }

      count++;
    }

    event.timestamp = mktime(&time);

    bool shiftMatch = std::regex_match(line, sm, shiftPattern);
    if (shiftMatch) {
      event.type = EventType::START;

      int count = 0;

      for (auto match : sm) {
        if (count == 1) {
          event.guard = atoi(match.str().c_str());
          break;
        }

        count++;
      }
    } else if (line.find("falls asleep") != std::string::npos) {
      event.type = EventType::SLEEP;
    } else if (line.find("wakes up") != std::string::npos) {
      event.type = EventType::WAKEUP;
    } else {
      std::cout << "Invalid line: " << line << std::endl;
      assert(false);
    }

    events.push_back(event);
  }

  std::sort(events.begin(), events.end(), compareEvents);

  int currentGuard = -1;
  time_t startTimestamp = events.begin()->timestamp;

  for (auto ev = events.begin(); ev != events.end(); ev++) {
    ev->minutes = (difftime(ev->timestamp, startTimestamp) / 60.0);

    if (ev->type == EventType::START) {
      currentGuard = ev->guard;
    } else {
      ev->guard = currentGuard;
    }
  }

  return events;
}

void inctime(int& month, int& day, int& hour, int& minute) {
  minute++;

  if (minute > 59) {
    minute = 0;
    hour++;
  }

  if (hour > 23) {
    hour = 0;
    day++;
  }

  if (((month == 1 || month == 3 || month == 5 || month == 7 || month == 8 ||
        month == 10 || month == 12) &&
       day > 31) ||
      (month == 2 && day > 28) ||
      ((month == 4 || month == 6 || month == 9 || month == 11) && day > 30)) {
    day = 0;
    month++;
  }
}

void storeminute(std::map<int, int>* minutes, int minute) {
  if (minutes->count(minute) == 0) {
    minutes->insert(std::pair<int, int>(minute, 1));
  } else {
    (minutes->at(minute))++;
  }
}

int strategy1(const std::vector<Event>& events) {
  std::map<int, int> minutesSlept = {};

  int startedSleep = -1;
  int maxSlept = -1;
  int maxSleptGuard = -1;

  for (auto ev : events) {
    if (ev.type == EventType::SLEEP) {
      startedSleep = ev.minutes;
    } else if (ev.type == EventType::WAKEUP) {
      int timeSlept = ev.minutes - startedSleep;

      if (minutesSlept.count(ev.guard) == 0) {
        minutesSlept.insert(std::pair<int, int>(ev.guard, timeSlept));
      } else {
        minutesSlept[ev.guard] += timeSlept;
      }

      if (minutesSlept[ev.guard] > maxSlept) {
        maxSlept = minutesSlept[ev.guard];
        maxSleptGuard = ev.guard;
      }
    }
  }

  std::cout << "Guard #" << maxSleptGuard << " slept the most (" << maxSlept
            << " minutes)" << std::endl;

  std::map<int, int> minutes = {};

  time_t start = 0;
  tm time;

  int maxMinute = -1;
  int maxMinuteCount = -1;

  for (auto ev : events) {
    if (ev.guard != maxSleptGuard) continue;

    if (ev.type == EventType::SLEEP) {
      time.tm_year = YEAR;
      time.tm_mon = ev.month - 1;
      time.tm_mday = ev.day;
      time.tm_hour = ev.hour;
      time.tm_min = ev.minute;
      time.tm_sec = 0;

      start = mktime(&time);
    }

    if (ev.type == EventType::WAKEUP) {
      time.tm_year = YEAR;
      time.tm_mon = ev.month - 1;
      time.tm_mday = ev.day;
      time.tm_hour = ev.hour;
      time.tm_min = ev.minute;
      time.tm_sec = 0;

      time_t end = mktime(&time);

      for (time_t t = start; t < end; t += 60) {
        tm* time = localtime(&t);
        int minute = time->tm_min;
        storeminute(&minutes, minute);
        if (minutes[minute] >= maxMinuteCount) {
          maxMinuteCount = minutes[minute];
          maxMinute = minute;
        }
      }
    }
  }

  std::cout << "Guard #" << maxSleptGuard << " slept the most at minute "
            << maxMinute << std::endl;

  return maxSleptGuard * maxMinute;
}

void day4() {
  std::vector<std::string> testInput = {
      "[1518-11-01 00:00] Guard #10 begins shift",
      "[1518-11-01 00:05] falls asleep",
      "[1518-11-01 00:25] wakes up",
      "[1518-11-01 00:30] falls asleep",
      "[1518-11-01 00:55] wakes up",
      "[1518-11-01 23:58] Guard #99 begins shift",
      "[1518-11-02 00:40] falls asleep",
      "[1518-11-02 00:50] wakes up",
      "[1518-11-03 00:05] Guard #10 begins shift",
      "[1518-11-03 00:24] falls asleep",
      "[1518-11-03 00:29] wakes up",
      "[1518-11-04 00:02] Guard #99 begins shift",
      "[1518-11-04 00:36] falls asleep",
      "[1518-11-04 00:46] wakes up",
      "[1518-11-05 00:03] Guard #99 begins shift",
      "[1518-11-05 00:45] falls asleep",
      "[1518-11-05 00:55] wakes up"};

  std::vector<Event> testEvents = parseEvents(testInput);
  assert(strategy1(testEvents) == 240);

  std::vector<std::string> input = readStrings("input/4");
  std::vector<Event> events = parseEvents(input);
  int answer = strategy1(events);

  std::cout << "Day 4 part 1: " << answer << std::endl;
}