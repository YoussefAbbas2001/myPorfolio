"""camera.py: a camera in one small file. Needs only NumPy.

From the lesson https://youssefabbas.com/learn/robotics/how-a-camera-sees/
Run it once to test it:   python camera.py

The way of the light, one function for each station:

    project      a place in front of the camera becomes a pixel
    expose       light becomes whole electrons, with their noise
    mosaic       every pixel keeps only one of the three colours
    fill         the two others are guessed from the neighbours
    white        white paper becomes white
    to_screen    amounts of light become the numbers of a picture

A picture is an array of (height, width, 3). 1.0 is white paper in full light.
"""
import numpy as np

RNG = np.random.default_rng(1)


# ---------------------------------------------------------------- where does it land?
def project(place, f=1000, cx=640, cy=360):
    """The pixel of a place (x right, y down, z ahead, in metres). f is in pixels."""
    x, y, z = place
    if z <= 0:
        raise ValueError("this place is behind the camera")
    return cx + f * x / z, cy + f * y / z


def f_in_pixels(f_mm, pixel_um):
    """The focal length as a program wants it."""
    return f_mm * 1000 / pixel_um


# ---------------------------------------------------------------- how much light?
def expose(light, white=4000, well=8000, read=3):
    """Electrons in every pixel. white: how many a white paper frees. well: a pixel can't hold more."""
    drops = RNG.poisson(np.asarray(light) * white)
    return np.clip(drops + RNG.normal(0, read, np.shape(light)), 0, well)


def signal_to_noise(electrons, read=3):
    return electrons / np.sqrt(electrons + read ** 2)


# ---------------------------------------------------------------- which colour?
def mosaic(rgb):
    """One number for each pixel, through a filter pattern: red green / green blue."""
    raw = rgb[..., 1].copy()
    raw[0::2, 0::2] = rgb[0::2, 0::2, 0]
    raw[1::2, 1::2] = rgb[1::2, 1::2, 2]
    return raw


def fill(raw):
    """Every missing colour is the mean of the nearest pixels that measured it."""
    h, w = raw.shape
    out = np.zeros((h, w, 3))
    rows, cols = np.mgrid[0:h, 0:w]
    red = (rows % 2 == 0) & (cols % 2 == 0)
    blue = (rows % 2 == 1) & (cols % 2 == 1)
    for k, mine in enumerate([red, ~red & ~blue, blue]):
        value = np.pad(np.where(mine, raw, 0), 1, mode="reflect")
        count = np.pad(mine.astype(float), 1, mode="reflect")
        near = [(dy, dx) for dy in range(3) for dx in range(3)]
        # The four direct neighbours count twice as much as the corners.
        weight = {(1, 1): 4, (0, 1): 2, (1, 0): 2, (1, 2): 2, (2, 1): 2}
        total = sum(weight.get(s, 1) * value[s[0]:s[0] + h, s[1]:s[1] + w] for s in near)
        n = sum(weight.get(s, 1) * count[s[0]:s[0] + h, s[1]:s[1] + w] for s in near)
        out[..., k] = np.where(mine, raw, total / n)
    return out


def white(rgb):
    """Grey world: the mean of a picture should have no colour."""
    mean = rgb.mean(axis=(0, 1))
    return rgb * mean[1] / mean


# ---------------------------------------------------------------- numbers for a screen, and back
def to_screen(light):
    light = np.clip(light, 0, 1)
    v = np.where(light <= 0.0031308, light * 12.92, 1.055 * light ** (1 / 2.4) - 0.055)
    return np.round(v * 255).astype(np.uint8)


def to_light(number):
    v = np.asarray(number) / 255
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


if __name__ == "__main__":
    assert project((0, 0, 5)) == (640, 360)
    assert project((1, 0, 2)) == (1140, 360)
    assert abs(signal_to_noise(100, 0) - 10) < 1e-9
    assert int(to_screen(0.5)) == 188 and int(to_screen(1)) == 255
    assert np.allclose(to_screen(to_light(np.arange(256))), np.arange(256))
    # A plain red wall has to survive the whole way.
    wall = np.full((40, 60, 3), [0.6, 0.2, 0.1])
    assert np.allclose(fill(mosaic(wall)), wall)
    photo = fill(mosaic(expose(wall))) / 4000
    assert np.allclose(photo.mean(axis=(0, 1)), [0.6, 0.2, 0.1], atol=0.01)
    assert (expose(np.full((9, 9), 5.0)) == 8000).all()  # too much light: every bucket is full
    print("All tests passed. This file is a camera.")
