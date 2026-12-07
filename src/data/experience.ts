export interface ExperienceItem {
  title: string;
  org: string;
  kind: string;
  start: string;
  end: string;
  points: string[];
}

/** Work & leadership timeline, newest first. Mirrors the CV. */
export const experience: ExperienceItem[] = [
  {
    title: 'C++ Developer',
    org: 'ACME Saico',
    kind: 'Remote',
    start: 'Jul 2024',
    end: 'Mar 2025',
    points: [
      'Developed a high-fidelity simulator for the Egyptian Air Forces covering civil and military airport operations.',
      'Built the C++/Qt back-end for control and logic, feeding an Unreal Engine front-end.',
    ],
  },
  {
    title: 'Computer Vision Engineer',
    org: 'Bill Fraud Detection',
    kind: 'Freelance',
    start: 'Feb 2024',
    end: 'Jul 2024',
    points: [
      'Trained an object detector to find and categorize types of banknote damage.',
      'Combined it with classical image processing and a custom, hand-annotated dataset.',
    ],
  },
  {
    title: 'Team Leader, Autonomous Mobile Robot',
    org: 'Graduation Project',
    kind: 'Alexandria University',
    start: 'Sep 2023',
    end: 'Jun 2024',
    points: [
      'Led the build of Tortabot, an indoor mecanum-wheel robot, using ROS and Gazebo.',
      'Implemented SLAM-based localization and navigation, the mechanical design and the vision pipeline.',
    ],
  },
  {
    title: 'Board Member & Training Program Head',
    org: 'M.I.A Robotics',
    kind: 'Student team',
    start: 'Oct 2021',
    end: 'Aug 2024',
    points: [
      '1st place internationally in the NOAA AI challenge (2023) for detecting and classifying underwater species.',
      'Built six robots across three ABU Robocon seasons and several ROVs/AUVs for MATE ROV and ARC.',
      'Led the Computer Vision team (2023) and designed the technical training program for new members.',
    ],
  },
];

export const education = {
  school: 'Alexandria University',
  degree: 'B.Sc. Communication & Electronics Engineering',
  detail: 'CGPA 3.44',
  year: '2024',
};

/** Short, scannable numbers for the home page. Keep them honest. */
export const highlights = [
  { value: '3+', label: 'years building AI & robotics systems' },
  { value: '1st', label: 'NOAA AI challenge, international' },
  { value: '6', label: 'Robocon robots in 3 seasons' },
];
