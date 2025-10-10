import time


class Timer:
    def __init__(self, name):
        self.name = name
        self.start = None
        self.duration = None

    def __enter__(self):
        self.start = time.time()
        return self

    def __exit__(self, et, ev, es):
        self.duration = time.time() - self.start

    def __str__(self):
        if self.start is None:
            return f"not started"
        if self.duration is None:
            return f"not finished"
        return f"{int(self.duration * 1000)}ms"
