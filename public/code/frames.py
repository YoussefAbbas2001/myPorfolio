"""frames.py: frames and transformations in one small file. Needs only NumPy.

From the lesson https://youssefabbas.com/learn/robotics/transformations/
Run it once to test it:   python frames.py

The habit of this file: room_from_robot takes a place that the robot has measured
and gives the same place as the room counts it. Names that touch must be the same:

    room_from_camera = room_from_robot @ robot_from_camera

x is ahead, y is left, z is up. Angles are degrees here, and turn to the left.
"""
import numpy as np


# ---------------------------------------------------------------- on the floor: 3 x 3
def pose(x, y, deg):
    """The frame of something that stands at (x, y) and is turned left by deg."""
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, x], [s, c, y], [0, 0, 1.0]])


def where(T):
    """x, y and the heading in degrees, back out of a 3 x 3."""
    return T[0, 2], T[1, 2], np.degrees(np.arctan2(T[1, 0], T[0, 0]))


# ---------------------------------------------------------------- in space: 4 x 4
def turn(axis, deg):
    """A turn around 'x', 'y' or 'z'."""
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    return np.array({
        "x": [[1, 0, 0], [0, c, -s], [0, s, c]],
        "y": [[c, 0, s], [0, 1, 0], [-s, 0, c]],
        "z": [[c, -s, 0], [s, c, 0], [0, 0, 1]],
    }[axis], dtype=float)


def frame(x=0, y=0, z=0, roll=0, pitch=0, yaw=0):
    """A frame in space. The same order as ROS and URDF: Rz(yaw) @ Ry(pitch) @ Rx(roll)."""
    T = np.eye(4)
    T[:3, :3] = turn("z", yaw) @ turn("y", pitch) @ turn("x", roll)
    T[:3, 3] = x, y, z
    return T


def angles(T):
    """Roll, pitch and yaw in degrees. Within a hair of a pitch of +-90 roll is set to 0."""
    R = T[:3, :3]
    pitch = np.degrees(np.arcsin(np.clip(-R[2, 0], -1, 1)))
    if abs(R[2, 0]) > 0.999999:
        return 0.0, pitch, np.degrees(np.arctan2(-R[0, 1], R[1, 1]))
    return np.degrees(np.arctan2(R[2, 1], R[2, 2])), pitch, np.degrees(np.arctan2(R[1, 0], R[0, 0]))


# ---------------------------------------------------------------- for both sizes
def back(T):
    """The way back. Turn the turn around, and carry the place with it."""
    n = len(T) - 1
    out = np.eye(n + 1)
    out[:n, :n] = T[:n, :n].T
    out[:n, n] = -T[:n, :n].T @ T[:n, n]
    return out


def move(T, places):
    """Places through a frame. One place, or a whole list of them (one per row)."""
    p = np.asarray(places, dtype=float)
    n = len(T) - 1
    return p @ T[:n, :n].T + T[:n, n]


def aim(T, directions):
    """Directions and speeds: they turn, but they have no place that could move."""
    n = len(T) - 1
    return np.asarray(directions, dtype=float) @ T[:n, :n].T


def tidy(T):
    """After very many multiplications: the nearest clean turn."""
    n = len(T) - 1
    U, _, Vt = np.linalg.svd(T[:n, :n])
    keep = np.eye(n)
    keep[-1, -1] = np.sign(np.linalg.det(U @ Vt))
    out = T.copy()
    out[:n, :n] = U @ keep @ Vt
    return out


# ---------------------------------------------------------------- quaternions: x, y, z, w as in ROS
def quat(axis, deg):
    """A turn around any line."""
    axis = np.asarray(axis, dtype=float)
    a = np.radians(deg) / 2
    return np.append(axis / np.linalg.norm(axis) * np.sin(a), np.cos(a))


def quat_turn(q):
    """The 3 x 3 of a quaternion."""
    x, y, z, w = np.asarray(q, dtype=float) / np.linalg.norm(q)
    return np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
        [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
        [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)],
    ])


# ---------------------------------------------------------------- the tree
class Tree:
    """Every frame has one parent. Ask for any frame in any other one."""

    def __init__(self, root):
        self.root = root
        self.links = {}

    def put(self, parent, child, T):
        """Add a frame, or move it. Everything that hangs on it comes along."""
        if child == self.root:
            raise ValueError(f"{child} is the root and can't have a parent")
        old = self.links.get(child)
        if old and old[0] != parent:
            raise ValueError(f"{child} already hangs on {old[0]}")
        up = parent
        while up in self.links:
            if up == child:
                break
            up = self.links[up][0]
        if up == child:
            raise ValueError(f"{child} on {parent} would go round in a circle")
        self.links[child] = (parent, T)

    def _up(self, name):
        """root_from_name"""
        T = None
        while name != self.root:
            if name not in self.links:
                raise KeyError(f"{name} isn't connected to {self.root}")
            parent, step = self.links[name]
            T = step if T is None else step @ T
            name = parent
        return T

    def get(self, to, start):
        """to_from_start"""
        a, b = self._up(to), self._up(start)
        size = next(len(T) for _, T in self.links.values())
        a = np.eye(size) if a is None else a
        b = np.eye(size) if b is None else b
        return back(a) @ b

    def show(self, name=None, depth=0):
        """The tree as text."""
        name = name or self.root
        lines = ["   " * depth + name]
        for child, (parent, _) in self.links.items():
            if parent == name:
                lines.append(self.show(child, depth + 1))
        return "\n".join(lines)


# ---------------------------------------------------------------- the test
if __name__ == "__main__":
    same = np.testing.assert_allclose
    room_from_robot = pose(3, 1.5, 90)
    same(move(room_from_robot, [2, 1]), [2, 3.5], atol=1e-12)
    same(move(back(room_from_robot), [2, 3.5]), [2, 1], atol=1e-12)
    same(where(room_from_robot), (3, 1.5, 90))

    dice = np.random.default_rng(1)
    for _ in range(500):
        n = [*dice.uniform(-5, 5, 3), *dice.uniform(-89, 89, 3)]
        T = frame(*n)
        same(back(T) @ T, np.eye(4), atol=1e-12)
        same(angles(T), n[3:], atol=1e-8)
        same(np.linalg.det(T[:3, :3]), 1)
        axis, deg = dice.normal(size=3), dice.uniform(-180, 180)
        same(quat_turn(quat(axis, deg)) @ axis, axis, atol=1e-12)
        same(quat_turn(quat(axis, deg)), quat_turn(-quat(axis, deg)), atol=1e-12)
    same(quat_turn(quat([0, 0, 1], 35)), turn("z", 35), atol=1e-12)

    tree = Tree("room")
    tree.put("room", "robot", pose(1, 2, 30))
    tree.put("robot", "camera", pose(0.3, 0, -20))
    tree.put("robot", "hand", pose(0.6, 0.1, 5))
    before = tree.get("hand", "camera")
    tree.put("room", "robot", pose(-4, 7, 200))
    same(tree.get("hand", "camera"), before, atol=1e-12)
    for parent, child in [("hand", "robot"), ("room", "camera"), ("camera", "room")]:
        try:
            tree.put(parent, child, np.eye(3))
        except ValueError:
            continue
        raise AssertionError(f"{child} on {parent} should not be allowed")
    print("All tests passed. The frames are yours.")
