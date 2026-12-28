/** The words of the camera figures. No drawing here, so that a page can be built from it. */
import type { Illness } from './camera-figures';

/** The sick pictures of the camera doctor. The causes are the same for all of them: one picture, one cause. */
export const sickPictures: readonly { id: Illness; cause: string; no: string; why: string; cure: string }[] = [
  {
    id: 'motion',
    cause: 'Something moved',
    no: 'Movement smears a picture to one side only.',
    why: 'All edges are smeared sideways, and edges that lie flat are still sharp. So the camera moved sideways while the pixels were filling.',
    cure: 'A shorter exposure. It lets in less light, so add a lamp or open the lens.',
  },
  {
    id: 'dark',
    cause: 'Too little light',
    no: 'Too little light shows as coarse grain, and most of all in the dark corners.',
    why: 'Every pixel has caught only a few drops of light, and some got lucky. That is the grain.',
    cure: 'More light: a lamp, a longer exposure or a wider lens. More gain makes the grain bright as well.',
  },
  {
    id: 'green',
    cause: 'Nobody set the white balance',
    no: 'Without white balance, everything has the same tint, also the white paper.',
    why: 'The sensor has two green eyes for one red and one blue, and it sees green best. The white paper must be white, and it is green.',
    cure: 'Turn the white balance on, or show the camera a grey card and fix the values.',
  },
  {
    id: 'focus',
    cause: 'The focus is wrong',
    no: 'A wrong focus blurs in all directions alike. Look at an edge that lies flat, and at one that stands.',
    why: 'All edges are soft, in all directions. No light spot comes together on the sensor.',
    cure: 'Turn the focus ring until the distance of your thing is sharp. Then lock it with a drop of glue or a screw: vibration turns it.',
  },
  {
    id: 'burnt',
    cause: 'The buckets are full',
    no: 'Full pixels are pure white, with nothing left inside.',
    why: 'Everything bright has turned into one white area. Pixels that are full can\'t count on.',
    cure: 'A shorter exposure, until the brightest thing you need is just below full.',
  },
  {
    id: 'stripes',
    cause: 'The pattern is finer than the pixels',
    no: 'Look for stripes that are thicker or more colourful than the real ones.',
    why: 'The stripes of the shirt are narrower than two pixels. The pixels invent new stripes.',
    cure: 'Go nearer, take a longer lens or more pixels. A little blur in front of the sensor helps too, and many cameras have such a filter.',
  },
  {
    id: 'flipped',
    cause: 'The camera hangs the wrong way up',
    no: 'Does the table stand on its feet?',
    why: 'Every lens turns the picture upside down, and the camera turns it back. When the camera itself hangs upside down, somebody has to turn it once more.',
    cure: 'One setting: turn the picture by 180°. And tell your transform where the camera is really pointing.',
  },
];

/** One thing to recognise from a few pixels. */
export const things = {
  cat: 'A cat',
  cup: 'A cup',
  rover: 'The rover',
  diver: 'The diver',
  stop: 'A stop sign',
  duck: 'A rubber duck',
  dino: 'A dinosaur',
} as const;
export type Thing = keyof typeof things;

/** The same street with the cameras of a thousand years. */
export const eras = [
  { year: '1020', title: 'A dark room in Cairo', shot: 'as long as you stand there', text: 'Ibn al-Haytham studies light in dark rooms with a small hole. The picture is alive, in colour, and upside down.', gone: 'Nobody can keep it. When the sun goes, the picture goes.' },
  { year: '1827', title: 'The first one that stays', shot: 'many hours, perhaps days', text: 'Nicéphore Niépce puts a metal plate with bitumen at his window. Light hardens it.', gone: 'The sun moves across the whole sky during the picture, so both sides of the street are lit.' },
  { year: '1838', title: 'A street without people', shot: 'about 4 to 5 minutes', text: 'Louis Daguerre points his camera at a busy street in Paris.', gone: 'Everybody who walks. Only a man who has his boots polished stands still long enough.' },
  { year: '1861', title: 'Red, green, blue', shot: 'three pictures, one after the other', text: 'James Clerk Maxwell has the same thing photographed through three filters, and lays the pictures over each other.', gone: 'Whatever moves between the three pictures gets coloured ghosts.' },
  { year: '1957', title: 'The first pixels', shot: 'a drum turns under a light', text: 'Russell Kirsch scans a photo of his baby son into a computer: 176 × 176 pixels.', gone: 'All shades of grey. A pixel is black or white.' },
  { year: '1975', title: 'A camera as heavy as a cat', shot: '23 seconds to save it', text: 'Steven Sasson builds a camera without film: 100 × 100 pixels, saved on a music cassette, 3.6 kg.', gone: 'Colour, and small things. You look at it on a television.' },
  { year: 'Today', title: 'The eye of your robot', shot: '1/500 of a second', text: 'A chip the size of a fingernail counts light in millions of pixels, 60 times a second.', gone: 'The distance, as in 1020. A camera still can\'t tell near from far.' },
] as const;
