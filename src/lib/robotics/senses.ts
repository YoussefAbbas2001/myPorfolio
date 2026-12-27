/** What five senses really tell about the same place. For the first figure of the lesson "Choosing sensors". */
export type Seen = 'yes' | 'partly' | 'no';
export interface Sight {
  seen: Seen;
  /** What the robot believes. */
  says: string;
  why: string;
}
export const eyes = {
  ground: { lidar: 'Laser scanner', ultra: 'Ultrasonic', camera: 'Camera', depth: 'Depth camera', bumper: 'Bumper' },
  water: { lidar: 'Laser scanner', gps: 'Satellites', camera: 'Camera', sonar: 'Sonar' },
} as const;
export const things = {
  ground: { wall: 'Wall', glass: 'Glass door', curtain: 'Curtain', table: 'Table', dark: 'Wall in the dark', smoke: 'Wall in smoke' },
  water: { clear: 'Rock, clear water', brown: 'Rock, brown water' },
} as const;
export type World = keyof typeof eyes;

const s = (seen: Seen, says: string, why: string): Sight => ({ seen, says, why });
export const sights: { [W in World]: Record<keyof (typeof eyes)[W], Record<keyof (typeof things)[W], Sight>> } = {
  ground: {
    lidar: {
      wall: s('yes', '2.00 m', 'The laser spot comes back from the wall.'),
      glass: s('no', '"Free!"', 'The light goes through the glass. The door isn\'t there for it.'),
      curtain: s('yes', '2.00 m', 'Cloth reflects enough light.'),
      table: s('partly', '"One thin leg"', 'The laser looks along one flat slice. The table top is above it.'),
      dark: s('yes', '2.00 m', 'It brings its own light.'),
      smoke: s('no', '"0.4 m"', 'The smoke itself reflects the light. It stops in front of nothing.'),
    },
    ultra: {
      wall: s('yes', '2.00 m', 'The sound bounces off the hard wall.'),
      glass: s('yes', '2.00 m', 'Glass is as hard as a wall for sound.'),
      curtain: s('no', '"Free!"', 'The cloth swallows the sound. No echo, no curtain.'),
      table: s('partly', '"Maybe something"', 'A thin leg sends little sound back, and the cone can\'t say where it stands.'),
      dark: s('yes', '2.00 m', 'Sound needs no light.'),
      smoke: s('yes', '2.00 m', 'Sound walks through smoke. It reads a little wrong if the air is hot.'),
    },
    camera: {
      wall: s('partly', '"Something grey"', 'It sees the wall, but one picture has no distance.'),
      glass: s('partly', '"A handle?"', 'It sees the handle and a reflection, if somebody taught it to look for them.'),
      curtain: s('yes', '"A curtain"', 'It knows what it is. How far it is, it can only guess.'),
      table: s('yes', '"A table"', 'It sees the top and the legs. How far they are, it can only guess.'),
      dark: s('no', '"Black"', 'No light, no picture.'),
      smoke: s('no', '"Grey"', 'The smoke covers everything.'),
    },
    depth: {
      wall: s('yes', '2.00 m, at each pixel', 'Its pattern of dots lands on the wall.'),
      glass: s('no', '"Free!"', 'Its dots go through the glass as well.'),
      curtain: s('yes', '2.00 m, at each pixel', 'The dots land on the cloth.'),
      table: s('yes', '"Top and legs"', 'It measures the whole picture, not one slice.'),
      dark: s('yes', '2.00 m, at each pixel', 'It brings its own infrared light.'),
      smoke: s('no', '"0.4 m"', 'The dots land on the smoke.'),
    },
    bumper: {
      wall: s('yes', '"Ouch"', 'It knows it for sure, but only after the touch.'),
      glass: s('yes', '"Ouch"', 'It can feel glass. But only after the touch.'),
      curtain: s('no', '"Free!"', 'The cloth gives way, and the switch is never pressed.'),
      table: s('no', '"Free!"', 'The bumper drives between the legs, and the head hits the top.'),
      dark: s('yes', '"Ouch"', 'It never needed light.'),
      smoke: s('yes', '"Ouch"', 'It never needed to see.'),
    },
  },
  water: {
    lidar: {
      clear: s('no', '"Nothing"', 'Water swallows infrared light within a hand\'s width or two. Special green lasers reach a few metres.'),
      brown: s('no', '"Nothing"', 'Water swallows infrared light, and the mud swallows the rest.'),
    },
    gps: {
      clear: s('no', '"No signal"', 'Radio waves of satellites end at the surface.'),
      brown: s('no', '"No signal"', 'Radio waves of satellites end at the surface.'),
    },
    camera: {
      clear: s('yes', '"A rock"', 'In clear water, it sees a few metres. Red is gone, everything is blue.'),
      brown: s('no', '"Brown"', 'The mud throws the light of its own lamps back into its eyes.'),
    },
    sonar: {
      clear: s('yes', '6.0 m', 'Sound is at home in water: 1,480 m in one second.'),
      brown: s('yes', '6.0 m', 'Sound walks through the mud as if it wasn\'t there.'),
    },
  },
};
