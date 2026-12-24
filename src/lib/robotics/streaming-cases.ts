/** Broken streams for the detective figure: what the driver says, what the tools say, and which stage is guilty. */
export const stages = ['Camera', 'Encoder', 'Network', 'Buffer', 'Decoder', 'Screen'] as const;
export type StageName = (typeof stages)[number];
export interface Case {
  story: string;
  /** Delay, bitrate, pictures per second on the screen, loss. */
  delay: string;
  rate: string;
  fps: string;
  loss: string;
  /** One reading per stage, in the order of `stages`. */
  readings: readonly [string, string, string, string, string, string];
  guilty: StageName;
  why: string;
  fix: string;
}
export const cases: readonly Case[] = [
  {
    story: '"It has been more than a second late since I changed the encoder. The motion is perfectly smooth."',
    delay: '1450 ms', rate: '2.5 Mbit/s', fps: '30', loss: '0%',
    readings: ['30 fps', 'holds 38 frames', '2 ms', '50 ms', '6 ms', '25 ms'],
    guilty: 'Encoder',
    why: '38 pictures at 30 fps are 1.27 seconds. The smooth 30 fps say nothing about the delay.',
    fix: 'Use -tune zerolatency, and no B-frames.',
  },
  {
    story: '"Wrong blocks slide through the picture. After a second it is clean, and then it starts again."',
    delay: '135 ms', rate: '4.0 Mbit/s', fps: '30', loss: '1.2%',
    readings: ['30 fps', 'key every 30', '1.2% lost', '50 ms', '41 errors/min', '25 ms'],
    guilty: 'Network',
    why: 'The decoder has errors because packets are missing. The first bad value on the way is the loss.',
    fix: 'Check the plug, the cable and ethtool first. Then think about shorter keyframe distances or repair packets.',
  },
  {
    story: '"In the first minute it was great. Now, after a quarter of an hour, I crash into everything."',
    delay: '4300 ms', rate: '3.0 Mbit/s', fps: '30', loss: '0%',
    readings: ['30 fps', 'holds 0', '2 ms', '125 frames', '6 ms', '25 ms'],
    guilty: 'Buffer',
    why: '125 waiting pictures are more than four seconds. Nobody throws old pictures away, so the queue only grows.',
    fix: 'Limit the queue to one or two pictures, and drop the oldest.',
  },
  {
    story: '"In the evening it is choppy and smeared. At noon it was fine. I have plenty of bandwidth!"',
    delay: '190 ms', rate: '5.8 Mbit/s', fps: '12', loss: '0%',
    readings: ['12 fps, 80 ms', '9 ms', '2 ms', '50 ms', '6 ms', '25 ms'],
    guilty: 'Camera',
    why: 'It is dark, so the camera opens its shutter for 80 ms. Then more than 12 pictures per second are impossible.',
    fix: 'More light, and a fixed exposure of at most 10 to 20 ms.',
  },
  {
    story: '"On my laptop it is great. On the big TV in the hall I always steer too late."',
    delay: '260 ms', rate: '2.5 Mbit/s', fps: '30', loss: '0%',
    readings: ['30 fps', 'holds 0', '2 ms', '50 ms', '6 ms', '155 ms'],
    guilty: 'Screen',
    why: 'Everything before the screen takes about 100 ms. The TV improves the picture, and that takes time.',
    fix: 'Switch the TV to its game mode, or use a monitor.',
  },
  {
    story: '"One camera is fine. When I open all six, everything gets slow and choppy."',
    delay: '820 ms', rate: '15 Mbit/s', fps: '14', loss: '0%',
    readings: ['30 fps', 'holds 0', '2 ms', '50 ms', '71 ms per frame', '25 ms'],
    guilty: 'Decoder',
    why: 'At 30 fps there are 33 ms for each picture, and the laptop needs 71. So it shows 14 per second.',
    fix: 'Decode in hardware, and use small substreams for the cameras that you only glance at.',
  },
  {
    story: '"Once per second, the picture stumbles. With one camera it never happens."',
    delay: '140, then 230 ms', rate: '56 Mbit/s', fps: '29', loss: '0.1%',
    readings: ['30 fps', 'key: all at once', '92 ms at peaks', '50 ms', '6 ms', '25 ms'],
    guilty: 'Encoder',
    why: 'The network only waits because eight keyframes arrive at the same moment. The cause sits one stage earlier.',
    fix: 'Start the cameras at different moments, use intra refresh, or limit the peaks with maxrate and bufsize.',
  },
];
