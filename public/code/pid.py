"""PID control, in plain Python. No library needed.

From the lesson https://youssefabbas.com/learn/robotics/pid-control/
Run it to see a small arm find its place:  python3 pid.py
"""
from math import cos


class Pid:
    def __init__(self, kp, ki, kd, low=-1.0, high=1.0, smooth=0.02):
        self.kp, self.ki, self.kd = kp, ki, kd
        self.low, self.high, self.smooth = low, high, smooth
        self.memory, self.last, self.speed = 0.0, None, 0.0

    def step(self, target, measured, dt, known=0.0):
        error = target - measured
        if self.last is None:                          # first round: no jump from nowhere
            self.last = measured
        raw = (measured - self.last) / dt              # D looks at the measurement ...
        self.speed += (raw - self.speed) * dt / (self.smooth + dt)   # ... through a filter
        self.last = measured

        more = self.ki * error * dt
        wish = known + self.kp * error + self.memory + more - self.kd * self.speed
        out = max(self.low, min(self.high, wish))      # the limit of the motor
        if wish == out or more * wish < 0:             # I waits while the motor is at its limit
            self.memory += more
        return out


class Arm:
    """An arm with a motor. Angles in radians, 0 is level. The motor takes -1 to 1."""

    def __init__(self, angle=0.0, speed=0.0):
        self.angle, self.speed, self.motor = angle, speed, 0.31 * cos(angle)

    def step(self, command, dt, push=0.0):
        self.motor += (command - self.motor) * dt / (0.04 + dt)
        load = 1 + push
        pull = 42 * self.motor - 13 * load * cos(self.angle) - 3 * self.speed
        self.speed += pull / load * dt
        self.angle += self.speed * dt


if __name__ == "__main__":
    for name, gains in {"P": (3, 0, 0), "PD": (3, 0, 0.4), "PID": (4, 3, 0.4)}.items():
        arm, pid, top = Arm(), Pid(*gains), 0.0
        for k in range(500):
            arm.step(pid.step(0.7, arm.angle, 0.01), 0.01)
            top = max(top, arm.angle)
        print(f"{name:4} farthest {top * 57.3:5.1f}   after 5 s {arm.angle * 57.3:5.1f}   wish {0.7 * 57.3:.1f} degrees")
