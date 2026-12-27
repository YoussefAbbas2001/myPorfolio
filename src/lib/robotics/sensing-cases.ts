/** Robots with a sick sensor, for the failure diagnosis. Each clue is a test the reader can order; the answer is one of `causes`. */
export interface Case {
  robot: 'rover' | 'diver';
  name: string;
  story: string;
  /** Question and answer. One of them is decisive. */
  clues: [string, string][];
  causes: string[];
  /** Index in `causes`. */
  right: number;
  why: string;
  cure: string;
}
export const cases: Case[] = [
  {
    robot: 'rover',
    name: 'It crashes at 4 in the afternoon',
    story: 'The delivery robot stops well in front of walls. Only at one door, and only in the afternoon, it drives into it. The door is made of glass.',
    clues: [
      ['What does the LiDAR say in front of the door?', '6.2 m. The door is 1 m away. Behind the glass, there is a wall at 6.2 m.'],
      ['What happens there in the morning?', 'The door stands open in the morning. Nobody drove through it closed before 4 pm.'],
      ['Clean the window of the LiDAR and try again', 'Still 6.2 m.'],
    ],
    causes: ['The laser goes through the glass', 'The low sun dazzles the LiDAR', 'The LiDAR is dirty', 'The program is too slow'],
    right: 0,
    why: 'It measures the wall behind the glass, and it measures it well. The time of the day was a trap: at 4 pm, somebody closes the door.',
    cure: 'Add one ultrasonic sensor that looks ahead, or mark the glass on the map.',
  },
  {
    robot: 'rover',
    name: 'The map turns like a spiral',
    story: 'The robot drives a square of 10 m, and ends 3 m beside its start. The four sides are straight and have the right length. The corners don\'t have 90 degrees.',
    clues: [
      ['Let it stand still for 60 seconds. What does the heading do?', 'It turns by 21 degrees, although the robot stands.'],
      ['Push it by hand for 10 m, and read the encoders', '9.98 m. Very good.'],
      ['Switch off the motors and repeat the first test', 'The same 21 degrees.'],
    ],
    causes: ['The gyro was never set to zero', 'The wheels slip', 'The motors disturb the compass', 'The wheels have the wrong size in the program'],
    right: 0,
    why: '21 degrees in 60 seconds are 0.35 °/s. The robot stands, so it is the zero of the gyro. Slip needs movement, and a compass would calm down without the motors.',
    cure: 'Stand still for 2 seconds after the switch is on, take the mean of the gyro, and subtract it. Then correct the heading with the LiDAR.',
  },
  {
    robot: 'rover',
    name: 'It sees ghosts',
    story: 'Four ultrasonic sensors sit in front. In an empty hall, one of them reports 30 cm again and again, for one reading each time.',
    clues: [
      ['Pull the plugs of three of them', 'The last one never sees a ghost.'],
      ['Swap two of them', 'The ghost doesn\'t move with the sensor. All of them have ghosts now and then.'],
      ['Look at the program', 'It fires all four at the same time, 50 times a second.'],
    ],
    causes: ['They hear the echoes of each other', 'One sensor is broken', 'The hall is too warm', 'The battery is weak'],
    right: 0,
    why: 'One alone is fine, four together are not. This is called crosstalk. And 50 times a second leaves no time for old echoes to die.',
    cure: 'Fire them one after the other with 60 ms between them, and take the median of the last three readings.',
  },
  {
    robot: 'diver',
    name: 'It comes up by itself',
    story: 'The robot should stay at 5 m. In the morning it was perfect. Now it hangs at 4.7 m, and says "5.0 m".',
    clues: [
      ['Lift it out of the water. What does it say?', '0.31 m, in the air.'],
      ['What did the weather do?', 'A front came through. The air pressure rose by 30 hPa since the morning.'],
      ['Go down 5 m on a rope, and compare', 'It is 0.3 m off at each depth.'],
    ],
    causes: ['Zero moved with the weather', 'The sensor leaks', 'The density of the water is wrong', 'The thrusters are too weak'],
    right: 0,
    why: '30 hPa are 3000 Pa, and that is 30 cm of water. The mistake is the same at each depth, so it is the zero. A wrong density would grow with the depth.',
    cure: 'Set zero at the surface before each dive. It is one line of code.',
  },
  {
    robot: 'diver',
    name: 'The compass goes round',
    story: 'The robot follows a steel pipe. Its heading swings by 40 degrees, though the camera shows a straight drive.',
    clues: [
      ['Go 5 m away from the pipe', 'The heading becomes calm, and it is right again.'],
      ['Compare with the gyro', 'The gyro says: no turn at all.'],
      ['Switch the thrusters off beside the pipe', 'The swinging stays.'],
    ],
    causes: ['The steel bends the magnetic field', 'The gyro drifts', 'The thrusters disturb the compass', 'The water is too deep'],
    right: 0,
    why: 'It depends on the place, not on the motors, and not on the time. Steel pulls the field lines towards itself.',
    cure: 'Trust the gyro near steel, for some minutes, and take the compass back in far away. For hours along a pipe, you need a fibre-optic gyro.',
  },
  {
    robot: 'diver',
    name: 'It jumps on the map',
    story: 'The sonar on the ship tells the robot where it is. The place jumps by 30 m, then it is right again. The DVL says it moved 20 cm.',
    clues: [
      ['How often does it jump?', 'Once or twice a minute, always near the wall of the quay.'],
      ['What does the DVL say about its own quality?', 'All four beams see the ground.'],
      ['Repeat it far from the quay', 'No jump in ten minutes.'],
    ],
    causes: ['The sound took a detour over the wall', 'The DVL lost the ground', 'The clock of the ship is wrong', 'A battery is empty'],
    right: 0,
    why: 'Near the hard wall, a second, longer way of the sound sometimes arrives as the strongest one. This is multipath, the same as with satellites between high houses.',
    cure: 'Let the filter ask: can the robot be there after one second? If not, throw the reading away. This test is called gating.',
  },
];
