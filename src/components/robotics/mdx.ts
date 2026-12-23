/**
 * Components available inside topics without importing them. <Photo k="…" />, <Check id="…" />, <FovLab />
 * Those that need data read the topic from the page's address, so a figure can move to any topic.
 */
import Photo from './Photo.astro';
import BeforeAfter from './BeforeAfter.astro';
import Note from './Note.astro';
import Rule from './Rule.astro';
import Formula from './Formula.astro';
import Table from './Table.astro';
import Check from './Check.astro';
import PinholeLab from './labs/PinholeLab.astro';
import PickerLab from './labs/PickerLab.astro';
import FovLab from './labs/FovLab.astro';
import ShutterLab from './labs/ShutterLab.astro';
import ExposureLab from './labs/ExposureLab.astro';
import BandwidthLab from './labs/BandwidthLab.astro';
import LatencyLab from './labs/LatencyLab.astro';
import WaterLab from './labs/WaterLab.astro';
import DistortionLab from './labs/DistortionLab.astro';
import StereoLab from './labs/StereoLab.astro';
import KernelLab from './labs/KernelLab.astro';
import ColorLab from './labs/ColorLab.astro';
import PoseLab from './labs/PoseLab.astro';
import IouLab from './labs/IouLab.astro';
import ThresholdLab from './labs/ThresholdLab.astro';

export const topicComponents = {
  Photo,
  BeforeAfter,
  Note,
  Rule,
  Formula,
  Table,
  Check,
  PinholeLab,
  PickerLab,
  FovLab,
  ShutterLab,
  ExposureLab,
  BandwidthLab,
  LatencyLab,
  WaterLab,
  DistortionLab,
  StereoLab,
  KernelLab,
  ColorLab,
  PoseLab,
  IouLab,
  ThresholdLab,
};
