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
import TrainingRobots from './TrainingRobots.astro';
import TwinLab from './labs/TwinLab.astro';
import LoopLab from './labs/LoopLab.astro';
import LookRateLab from './labs/LookRateLab.astro';
import RobotOrNotLab from './labs/RobotOrNotLab.astro';
import BodiesLab from './labs/BodiesLab.astro';
import FirstRuleLab from './labs/FirstRuleLab.astro';
import StickLab from './labs/StickLab.astro';
import OpenLab from './labs/OpenLab.astro';
import ShopLab from './labs/ShopLab.astro';
import WishLab from './labs/WishLab.astro';
import JobLab from './labs/JobLab.astro';
import LoopbackLab from './labs/LoopbackLab.astro';
import MissionLab from './labs/MissionLab.astro';
import ArrowLab from './labs/ArrowLab.astro';
import TurnLab from './labs/TurnLab.astro';
import RateLab from './labs/RateLab.astro';
import BellLab from './labs/BellLab.astro';
import CatchLab from './labs/CatchLab.astro';
import JourneyLab from './labs/JourneyLab.astro';
import TwoLinesLab from './labs/TwoLinesLab.astro';
import DoctorLab from './labs/DoctorLab.astro';
import PowerOnLab from './labs/PowerOnLab.astro';
import StopLab from './labs/StopLab.astro';
import CellLab from './labs/CellLab.astro';
import BatteryDeskLab from './labs/BatteryDeskLab.astro';
import ChecklistLab from './labs/ChecklistLab.astro';
import TipLab from './labs/TipLab.astro';
import BrakeTipLab from './labs/BrakeTipLab.astro';
import BendLab from './labs/BendLab.astro';
import ShapeLab from './labs/ShapeLab.astro';
import CornerLab from './labs/CornerLab.astro';
import LayersLab from './labs/LayersLab.astro';
import MaterialPickLab from './labs/MaterialPickLab.astro';
import MyRobotLab from './labs/MyRobotLab.astro';
import LiteralLab from './labs/LiteralLab.astro';
import KnotLab from './labs/KnotLab.astro';
import ChartLab from './labs/ChartLab.astro';
import SurpriseLab from './labs/SurpriseLab.astro';
import PinholeLab from './labs/PinholeLab.astro';
import PickerLab from './labs/PickerLab.astro';
import FovLab from './labs/FovLab.astro';
import ShutterLab from './labs/ShutterLab.astro';
import ExposureLab from './labs/ExposureLab.astro';
import BandwidthLab from './labs/BandwidthLab.astro';
import FrameTripLab from './labs/FrameTripLab.astro';
import StackLab from './labs/StackLab.astro';
import PacketLab from './labs/PacketLab.astro';
import TetherLab from './labs/TetherLab.astro';
import LossLab from './labs/LossLab.astro';
import LateLab from './labs/LateLab.astro';
import JitterLab from './labs/JitterLab.astro';
import PilotLab from './labs/PilotLab.astro';
import DelayLab from './labs/DelayLab.astro';
import DriftLab from './labs/DriftLab.astro';
import SwitchLab from './labs/SwitchLab.astro';
import AdaptLab from './labs/AdaptLab.astro';
import ShareLab from './labs/ShareLab.astro';
import HeatLab from './labs/HeatLab.astro';
import ClockLab from './labs/ClockLab.astro';
import StreamDoctorLab from './labs/StreamDoctorLab.astro';
import ProblemGuideLab from './labs/ProblemGuideLab.astro';
import StreamMissionsLab from './labs/StreamMissionsLab.astro';
import LatencyLab from './labs/LatencyLab.astro';
import BitsLab from './labs/BitsLab.astro';
import ChromaLab from './labs/ChromaLab.astro';
import IntraLab from './labs/IntraLab.astro';
import WavesLab from './labs/WavesLab.astro';
import PackLab from './labs/PackLab.astro';
import MotionLab from './labs/MotionLab.astro';
import GopLab from './labs/GopLab.astro';
import TinyEncoderLab from './labs/TinyEncoderLab.astro';
import StormLab from './labs/StormLab.astro';
import KnobsLab from './labs/KnobsLab.astro';
import MetricLab from './labs/MetricLab.astro';
import BlindLab from './labs/BlindLab.astro';
import CurvesLab from './labs/CurvesLab.astro';
import CodecPickLab from './labs/CodecPickLab.astro';
import EngineLab from './labs/EngineLab.astro';
import LadderLab from './labs/LadderLab.astro';
import PlayLab from './labs/PlayLab.astro';
import CornersLab from './labs/CornersLab.astro';
import DefectLab from './labs/DefectLab.astro';
import WaterLab from './labs/WaterLab.astro';
import DistortionLab from './labs/DistortionLab.astro';
import StereoLab from './labs/StereoLab.astro';
import KernelLab from './labs/KernelLab.astro';
import ColorLab from './labs/ColorLab.astro';
import PoseLab from './labs/PoseLab.astro';
import IouLab from './labs/IouLab.astro';
import ThresholdLab from './labs/ThresholdLab.astro';
import NoiseLab from './labs/NoiseLab.astro';
import BrakeLab from './labs/BrakeLab.astro';
import MemoryLab from './labs/MemoryLab.astro';
import SpikeLab from './labs/SpikeLab.astro';
import FrequencyLab from './labs/FrequencyLab.astro';
import GhLab from './labs/GhLab.astro';
import HallwayLab from './labs/HallwayLab.astro';
import BeliefLab from './labs/BeliefLab.astro';
import KalmanLab from './labs/KalmanLab.astro';
import TiltLab from './labs/TiltLab.astro';
import WheelParkLab from './labs/WheelParkLab.astro';
import WheelRollLab from './labs/WheelRollLab.astro';
import WheelTwoLab from './labs/WheelTwoLab.astro';
import WheelCarLab from './labs/WheelCarLab.astro';
import WheelRollerLab from './labs/WheelRollerLab.astro';
import WheelOmniLab from './labs/WheelOmniLab.astro';
import WheelCrabLab from './labs/WheelCrabLab.astro';
import WheelRecipeLab from './labs/WheelRecipeLab.astro';
import WheelCodeLab from './labs/WheelCodeLab.astro';
import WheelLimitLab from './labs/WheelLimitLab.astro';
import WheelViewLab from './labs/WheelViewLab.astro';
import WheelMountLab from './labs/WheelMountLab.astro';
import WheelOdomLab from './labs/WheelOdomLab.astro';
import WheelDoctorLab from './labs/WheelDoctorLab.astro';
import EncBlindLab from './labs/EncBlindLab.astro';
import EncTurnLab from './labs/EncTurnLab.astro';
import EncMouseLab from './labs/EncMouseLab.astro';
import EncEyesLab from './labs/EncEyesLab.astro';
import EncRingLab from './labs/EncRingLab.astro';
import EncFineLab from './labs/EncFineLab.astro';
import EncCodeLab from './labs/EncCodeLab.astro';
import EncSlowLab from './labs/EncSlowLab.astro';
import EncMissLab from './labs/EncMissLab.astro';
import EncBounceLab from './labs/EncBounceLab.astro';
import EncPowerLab from './labs/EncPowerLab.astro';
import EncDoctorLab from './labs/EncDoctorLab.astro';
import EncMineLab from './labs/EncMineLab.astro';
import HandLab from './labs/HandLab.astro';
import RaceLab from './labs/RaceLab.astro';
import BaseParkLab from './labs/BaseParkLab.astro';
import BasePathLab from './labs/BasePathLab.astro';
import BaseDragLab from './labs/BaseDragLab.astro';
import BasePushLab from './labs/BasePushLab.astro';
import BaseSinkLab from './labs/BaseSinkLab.astro';
import BaseStepLab from './labs/BaseStepLab.astro';
import BaseEnergyLab from './labs/BaseEnergyLab.astro';
import BaseThrustLab from './labs/BaseThrustLab.astro';
import BasePickLab from './labs/BasePickLab.astro';
import BaseCodeLab from './labs/BaseCodeLab.astro';
import SenseSeeLab from './labs/SenseSeeLab.astro';
import SenseSortLab from './labs/SenseSortLab.astro';
import SensePhoneLab from './labs/SensePhoneLab.astro';
import SenseCurveLab from './labs/SenseCurveLab.astro';
import SenseTargetLab from './labs/SenseTargetLab.astro';
import SenseAdcLab from './labs/SenseAdcLab.astro';
import SenseAliasLab from './labs/SenseAliasLab.astro';
import SenseLagLab from './labs/SenseLagLab.astro';
import SenseEchoLab from './labs/SenseEchoLab.astro';
import SenseBeamLab from './labs/SenseBeamLab.astro';
import SenseRaceLab from './labs/SenseRaceLab.astro';
import SenseDepthLab from './labs/SenseDepthLab.astro';
import SenseFitLab from './labs/SenseFitLab.astro';
import SenseJoinLab from './labs/SenseJoinLab.astro';
import SenseBusLab from './labs/SenseBusLab.astro';
import SenseMatrixLab from './labs/SenseMatrixLab.astro';
import SenseSuiteLab from './labs/SenseSuiteLab.astro';
import SenseDoctorLab from './labs/SenseDoctorLab.astro';
import CamTripLab from './labs/CamTripLab.astro';
import CamFoolLab from './labs/CamFoolLab.astro';
import CamHoleLab from './labs/CamHoleLab.astro';
import CamProjectLab from './labs/CamProjectLab.astro';
import CamFocusLab from './labs/CamFocusLab.astro';
import CamStreetLab from './labs/CamStreetLab.astro';
import CamRainLab from './labs/CamRainLab.astro';
import CamGuessLab from './labs/CamGuessLab.astro';
import CamMoireLab from './labs/CamMoireLab.astro';
import CamDoorLab from './labs/CamDoorLab.astro';
import CamBayerLab from './labs/CamBayerLab.astro';
import CamPlatesLab from './labs/CamPlatesLab.astro';
import CamKitchenLab from './labs/CamKitchenLab.astro';
import CamGreyLab from './labs/CamGreyLab.astro';
import CamLiveLab from './labs/CamLiveLab.astro';
import CamSheetLab from './labs/CamSheetLab.astro';
import CamTimeLab from './labs/CamTimeLab.astro';
import CamDoctorLab from './labs/CamDoctorLab.astro';
import TfGrabLab from './labs/TfGrabLab.astro';
import TfWhereLab from './labs/TfWhereLab.astro';
import TfCircleLab from './labs/TfCircleLab.astro';
import TfMoveLab from './labs/TfMoveLab.astro';
import TfStepLab from './labs/TfStepLab.astro';
import TfOrderLab from './labs/TfOrderLab.astro';
import TfBackLab from './labs/TfBackLab.astro';
import TfChainLab from './labs/TfChainLab.astro';
import TfCodeLab from './labs/TfCodeLab.astro';
import TfDrillLab from './labs/TfDrillLab.astro';
import TfAxesLab from './labs/TfAxesLab.astro';
import TfRpyLab from './labs/TfRpyLab.astro';
import TfGimbalLab from './labs/TfGimbalLab.astro';
import TfQuatLab from './labs/TfQuatLab.astro';
import TfMixLab from './labs/TfMixLab.astro';
import TfMatrixLab from './labs/TfMatrixLab.astro';
import TfLaserLab from './labs/TfLaserLab.astro';
import TfDiverLab from './labs/TfDiverLab.astro';
import TfDroneLab from './labs/TfDroneLab.astro';
import TfLeverLab from './labs/TfLeverLab.astro';
import TfTimeLab from './labs/TfTimeLab.astro';
import TfMapLab from './labs/TfMapLab.astro';
import TfTreeLab from './labs/TfTreeLab.astro';
import TfDoctorLab from './labs/TfDoctorLab.astro';
import PidHandLab from './labs/PidHandLab.astro';
import PidGovernorLab from './labs/PidGovernorLab.astro';
import PidSwitchLab from './labs/PidSwitchLab.astro';
import PidPLab from './labs/PidPLab.astro';
import PidDLab from './labs/PidDLab.astro';
import PidILab from './labs/PidILab.astro';
import PidAllLab from './labs/PidAllLab.astro';
import PidCodeLab from './labs/PidCodeLab.astro';
import PidWindupLab from './labs/PidWindupLab.astro';
import PidKickLab from './labs/PidKickLab.astro';
import PidNoiseLab from './labs/PidNoiseLab.astro';
import PidTimeLab from './labs/PidTimeLab.astro';
import PidForwardLab from './labs/PidForwardLab.astro';
import PidWheelLab from './labs/PidWheelLab.astro';
import PidCascadeLab from './labs/PidCascadeLab.astro';
import PidWrapLab from './labs/PidWrapLab.astro';
import PidLineLab from './labs/PidLineLab.astro';
import PidBalanceLab from './labs/PidBalanceLab.astro';
import PidDroneLab from './labs/PidDroneLab.astro';
import PidGripLab from './labs/PidGripLab.astro';
import PidShipLab from './labs/PidShipLab.astro';
import PidReadLab from './labs/PidReadLab.astro';
import PidTuneLab from './labs/PidTuneLab.astro';
import PidRelayLab from './labs/PidRelayLab.astro';
import PidStepLab from './labs/PidStepLab.astro';
import PidMapLab from './labs/PidMapLab.astro';
import PidManyLab from './labs/PidManyLab.astro';
import PidFuzzyLab from './labs/PidFuzzyLab.astro';
import PidRaceLab from './labs/PidRaceLab.astro';
import PidPlanLab from './labs/PidPlanLab.astro';
import PidScheduleLab from './labs/PidScheduleLab.astro';
import PidBayesLab from './labs/PidBayesLab.astro';
import PidLapLab from './labs/PidLapLab.astro';
import PidDoctorLab from './labs/PidDoctorLab.astro';
import ImuGuessLab from './labs/ImuGuessLab.astro';
import ImuBallLab from './labs/ImuBallLab.astro';
import ImuHandLab from './labs/ImuHandLab.astro';
import ImuBrakeLab from './labs/ImuBrakeLab.astro';
import ImuForkLab from './labs/ImuForkLab.astro';
import ImuSumLab from './labs/ImuSumLab.astro';
import ImuCompassLab from './labs/ImuCompassLab.astro';
import ImuStillLab from './labs/ImuStillLab.astro';
import ImuWayLab from './labs/ImuWayLab.astro';
import ImuIronLab from './labs/ImuIronLab.astro';
import ImuAllanLab from './labs/ImuAllanLab.astro';
import ImuSixLab from './labs/ImuSixLab.astro';
import ImuCodeLab from './labs/ImuCodeLab.astro';
import ImuDoorLab from './labs/ImuDoorLab.astro';
import ImuMountLab from './labs/ImuMountLab.astro';
import ImuDoctorLab from './labs/ImuDoctorLab.astro';
import Matrix from './Matrix.astro';
import Equation from './Equation.astro';
import SensorFinder from './SensorFinder.astro';
import SensorCards from './SensorCards.astro';

export const topicComponents = {
  Photo,
  BeforeAfter,
  Note,
  Rule,
  Formula,
  Table,
  Check,
  TrainingRobots,
  TwinLab,
  LoopLab,
  LookRateLab,
  RobotOrNotLab,
  BodiesLab,
  FirstRuleLab,
  StickLab,
  OpenLab,
  ShopLab,
  WishLab,
  JobLab,
  LoopbackLab,
  MissionLab,
  ArrowLab,
  TurnLab,
  RateLab,
  BellLab,
  CatchLab,
  JourneyLab,
  TwoLinesLab,
  DoctorLab,
  PowerOnLab,
  StopLab,
  CellLab,
  BatteryDeskLab,
  ChecklistLab,
  TipLab,
  BrakeTipLab,
  BendLab,
  ShapeLab,
  CornerLab,
  LayersLab,
  MaterialPickLab,
  MyRobotLab,
  LiteralLab,
  KnotLab,
  ChartLab,
  SurpriseLab,
  PinholeLab,
  PickerLab,
  FovLab,
  ShutterLab,
  ExposureLab,
  BandwidthLab,
  LatencyLab,
  BitsLab,
  ChromaLab,
  IntraLab,
  WavesLab,
  PackLab,
  MotionLab,
  GopLab,
  TinyEncoderLab,
  StormLab,
  KnobsLab,
  MetricLab,
  BlindLab,
  CurvesLab,
  CodecPickLab,
  EngineLab,
  LadderLab,
  PlayLab,
  CornersLab,
  DefectLab,
  FrameTripLab,
  StackLab,
  PacketLab,
  TetherLab,
  LossLab,
  LateLab,
  JitterLab,
  PilotLab,
  DelayLab,
  DriftLab,
  SwitchLab,
  AdaptLab,
  ShareLab,
  HeatLab,
  ClockLab,
  StreamDoctorLab,
  ProblemGuideLab,
  StreamMissionsLab,
  WaterLab,
  DistortionLab,
  StereoLab,
  KernelLab,
  ColorLab,
  PoseLab,
  IouLab,
  ThresholdLab,
  NoiseLab,
  BrakeLab,
  MemoryLab,
  SpikeLab,
  FrequencyLab,
  GhLab,
  HallwayLab,
  BeliefLab,
  KalmanLab,
  TiltLab,
  WheelParkLab,
  WheelRollLab,
  WheelTwoLab,
  WheelCarLab,
  WheelRollerLab,
  WheelOmniLab,
  WheelCrabLab,
  WheelRecipeLab,
  WheelCodeLab,
  WheelLimitLab,
  WheelViewLab,
  WheelMountLab,
  WheelOdomLab,
  WheelDoctorLab,
  HandLab,
  RaceLab,
  BaseParkLab,
  BasePathLab,
  BaseDragLab,
  BasePushLab,
  BaseSinkLab,
  BaseStepLab,
  BaseEnergyLab,
  BaseThrustLab,
  BasePickLab,
  BaseCodeLab,
  EncBlindLab,
  EncTurnLab,
  EncMouseLab,
  EncEyesLab,
  EncRingLab,
  EncFineLab,
  EncCodeLab,
  EncSlowLab,
  EncMissLab,
  EncBounceLab,
  EncPowerLab,
  EncDoctorLab,
  EncMineLab,
  SenseSeeLab,
  SenseSortLab,
  SensePhoneLab,
  SenseCurveLab,
  SenseTargetLab,
  SenseAdcLab,
  SenseAliasLab,
  SenseLagLab,
  SenseEchoLab,
  SenseBeamLab,
  SenseRaceLab,
  SenseDepthLab,
  SenseFitLab,
  SenseJoinLab,
  SenseBusLab,
  SenseMatrixLab,
  SenseSuiteLab,
  SenseDoctorLab,
  CamTripLab,
  CamFoolLab,
  CamHoleLab,
  CamProjectLab,
  CamFocusLab,
  CamStreetLab,
  CamRainLab,
  CamGuessLab,
  CamMoireLab,
  CamDoorLab,
  CamBayerLab,
  CamPlatesLab,
  CamKitchenLab,
  CamGreyLab,
  CamLiveLab,
  CamSheetLab,
  CamTimeLab,
  CamDoctorLab,
  TfGrabLab,
  TfWhereLab,
  TfCircleLab,
  TfMoveLab,
  TfStepLab,
  TfOrderLab,
  TfBackLab,
  TfChainLab,
  TfCodeLab,
  TfDrillLab,
  TfAxesLab,
  TfRpyLab,
  TfGimbalLab,
  TfQuatLab,
  TfMixLab,
  TfMatrixLab,
  TfLaserLab,
  TfDiverLab,
  TfDroneLab,
  TfLeverLab,
  TfTimeLab,
  TfMapLab,
  TfTreeLab,
  TfDoctorLab,
  PidHandLab,
  PidGovernorLab,
  PidSwitchLab,
  PidPLab,
  PidDLab,
  PidILab,
  PidAllLab,
  PidCodeLab,
  PidWindupLab,
  PidKickLab,
  PidNoiseLab,
  PidTimeLab,
  PidForwardLab,
  PidWheelLab,
  PidCascadeLab,
  PidWrapLab,
  PidLineLab,
  PidBalanceLab,
  PidDroneLab,
  PidGripLab,
  PidShipLab,
  PidReadLab,
  PidTuneLab,
  PidRelayLab,
  PidStepLab,
  PidMapLab,
  PidManyLab,
  PidFuzzyLab,
  PidRaceLab,
  PidPlanLab,
  PidScheduleLab,
  PidBayesLab,
  PidLapLab,
  PidDoctorLab,
  ImuGuessLab,
  ImuBallLab,
  ImuHandLab,
  ImuBrakeLab,
  ImuForkLab,
  ImuSumLab,
  ImuCompassLab,
  ImuStillLab,
  ImuWayLab,
  ImuIronLab,
  ImuAllanLab,
  ImuSixLab,
  ImuCodeLab,
  ImuDoorLab,
  ImuMountLab,
  ImuDoctorLab,
  Matrix,
  Equation,
  SensorFinder,
  SensorCards,
};
