import type { Case } from './sensing-cases';

/** The frames of the tree puzzle. The first one is the root. `hint` is said when the parent is wrong. */
export const treeParts: readonly { name: string; what: string; parent?: string; hint: string }[] = [
  { name: 'map', what: 'the building', hint: '' },
  { name: 'odom', what: 'where the wheels started to count', parent: 'map', hint: 'The start of the counting is a place in the building. It has nothing above it but the map.' },
  { name: 'base_link', what: 'the middle of the rover', parent: 'odom', hint: 'The wheels tell how far the rover has come since they started to count. So it hangs on the start of the counting.' },
  { name: 'laser', what: 'on the front of the rover', parent: 'base_link', hint: 'It is screwed to the body. It moves when the body moves, and only then.' },
  { name: 'camera', what: 'on a mast on the rover', parent: 'base_link', hint: 'The mast is screwed to the body. Would the camera move with the frame that you chose?' },
  { name: 'arm', what: 'the shoulder of the arm', parent: 'base_link', hint: 'The shoulder is bolted to the body of the rover.' },
  { name: 'hand', what: 'the gripper', parent: 'arm', hint: 'The hand hangs at the end of the arm. When the shoulder turns, the hand goes along.' },
  { name: 'cup', what: 'on a table, seen by the camera', parent: 'camera', hint: 'The camera has measured it, so its numbers are in the frame of the camera. Afterwards you can ask for it in any other frame.' },
];

/** Robots with one bad frame, for the frame doctor. */
export const cases: Case[] = [
  {
    robot: 'rover',
    name: 'It always grabs beside the cup',
    story: 'A rover finds every cup with its camera, and its hand closes in the air. It is always too far to the left, and always by the same 6 cm.',
    clues: [
      ['Move the cup to five other places', 'Always 6 cm to the left of the rover, near or far.'],
      ['Turn the whole rover by 90° and try again', 'Still 6 cm to its own left.'],
      ['Let the arm drive to a place that you typed in', 'It arrives within 2 mm.'],
    ],
    causes: ['The place of the camera on the rover is wrong by 6 cm', 'The camera is crooked by some degrees', 'The arm motors are weak', 'The wheels slip'],
    right: 0,
    why: 'An error that turns with the robot is fixed to the robot. An error that has the same size near and far comes from a place. A crooked camera would miss more when the cup is farther away.',
    cure: 'Measure again how far the camera sits from the middle of the rover, sideways, and correct the y of that one frame.',
  },
  {
    robot: 'rover',
    name: 'The far wall is slanted',
    story: 'The laser rover drives well between tables. In the map, though, the long corridor bends to the right, and it bends back on the way home.',
    clues: [
      ['Compare a wall at 1 m with a wall at 10 m', 'At 1 m, it is wrong by 3 cm. At 10 m, by 35 cm.'],
      ['Measure where the laser sits on the rover', 'It is right to the millimetre.'],
      ['Turn on the spot and watch the walls in the map', 'All walls turn a little, and they are smeared.'],
    ],
    causes: ['The laser is turned by about 2° on its mount', 'The laser sits 3 cm beside its place', 'The corridor is really bent', 'The battery is low'],
    right: 0,
    why: 'Ten times as far, about ten times as wrong. Only an angle grows with the distance: 35 cm in 10 m is 2°.',
    cure: 'Calibrate the yaw of the laser: drive along a straight wall and change the angle until the wall in the map is straight.',
  },
  {
    robot: 'diver',
    name: 'Good on the surface, lost below',
    story: 'An underwater robot carries a sensor below its belly that measures how fast it moves over the ground. In the test tank, the program worked. In the lake, the robot is told to go ahead, and its position runs off to the side.',
    clues: [
      ['Look at the speed while it goes straight ahead', 'The sensor says: half of it ahead, and half of it sideways.'],
      ['Look at the bolts of the sensor', 'It was mounted again after the tank test. The arrow on its case looks 45° to the side.'],
      ['Ask the compass', 'The heading is right, within 2°.'],
    ],
    causes: ['The sensor was mounted with a new angle, and nobody told the program', 'Water currents push it to the side', 'The compass is upset by iron', 'The pressure sensor is broken'],
    right: 0,
    why: 'A speed that is split equally between ahead and sideways is a speed that has been turned by 45°. The numbers are good. Their frame is old.',
    cure: 'Write the new mounting angle into the frame of the sensor. And after every work with a screwdriver, check the frames before the robot goes into the water.',
  },
  {
    robot: 'diver',
    name: 'It dives when it should rise',
    story: 'A new autopilot sits in the diver. "Go up 1 m", says the program, and the diver goes down 1 m. All other directions are right, except that left is also right.',
    clues: [
      ['Send "ahead 1 m"', 'It goes ahead 1 m.'],
      ['Send "left 1 m"', 'It goes to the right by 1 m.'],
      ['Read the first page of the autopilot manual', '"x ahead, y right, z down."'],
    ],
    causes: ['The program speaks x ahead, y left, z up, and the autopilot speaks y right, z down', 'Two propellers are swapped', 'The diver is too heavy', 'The pressure sensor counts backwards'],
    right: 0,
    why: 'Two letters are flipped at the same time, and they are exactly the two that differ between the habits of ROS and the habits of pilots. Swapped propellers would not know about the manual.',
    cure: 'Translate at one single place in the program: (x, y, z) becomes (x, −y, −z). It is the same line in both directions.',
  },
  {
    robot: 'rover',
    name: 'It sees ghosts, but only in curves',
    story: 'The rover stops for obstacles that are not there. It never happens when it stands or when it drives straight. It happens in fast curves.',
    clues: [
      ['Drive the same curve very slowly', 'No ghosts at all.'],
      ['Compare the time stamps of a scan and of the pose that is used', 'The scan was taken 0.15 s before the pose.'],
      ['Check the mount of the laser', 'Place and angle are right.'],
    ],
    causes: ['The scan is put into the room with a pose from another moment', 'The laser is turned on its mount', 'Sunlight dazzles the laser', 'The tyres are worn'],
    right: 0,
    why: 'A wrong mount would show itself at every speed. This error grows with the turning speed, so it is about time: at 90° per second, 0.15 s is more than 13°.',
    cure: 'Ask for the pose at the time stamp of the scan, not for the newest one. In ROS 2, give lookup_transform the time of the message.',
  },
  {
    robot: 'rover',
    name: 'The mission planner cries in the morning',
    story: 'After an update, the arm refuses to move. The program says: "camera and hand are not part of the same tree". Yesterday it worked.',
    clues: [
      ['Draw the tree with view_frames', 'There are two trees. One is: base_link, camera. The other one is: arm_base, elbow, hand.'],
      ['Ask who sends base_link → arm_base', 'Nobody. The update has removed the line from the start file.'],
      ['Ask for elbow → hand', 'It is there, fresh and right.'],
    ],
    causes: ['The link between the rover and the shoulder is missing', 'The camera is broken', 'The hand has two parents', 'The clocks of two computers differ'],
    right: 0,
    why: 'Every link that exists is fine. But there is no way from one tree to the other, so nobody can say where the hand is for the camera.',
    cure: 'Send base_link → arm_base again. It never changes, so one static transform is enough.',
  },
];
