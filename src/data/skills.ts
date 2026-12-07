export interface SkillGroup {
  title: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    title: 'AI & Computer Vision',
    items: ['PyTorch', 'TensorFlow', 'YOLO', 'Segmentation', 'Tracking', 'OpenCV', 'Transformers', 'RAG', 'ASR', 'RL (PPO, Q-learning)'],
  },
  {
    title: 'Robotics',
    items: ['ROS', 'Gazebo', 'SLAM (RTAB-Map)', 'EKF / Particle filter', 'Sensor fusion', 'MPC', 'A*', 'DWA', 'PCL'],
  },
  {
    title: 'Languages & Frameworks',
    items: ['Python', 'C++', 'C', 'Qt', 'FastAPI', 'Flask', 'Node.js', 'SQL', 'MongoDB'],
  },
  {
    title: 'Embedded',
    items: ['STM32', 'ESP32', 'Arduino', 'FreeRTOS', 'UART / SPI / I2C', 'TFLite Micro', 'Jetson', 'Raspberry Pi'],
  },
  {
    title: 'MLOps & Deployment',
    items: ['Docker', 'Git', 'MLflow', 'DVC', 'ONNX', 'TensorRT', 'FFmpeg', 'Linux', 'GCP / AWS'],
  },
];
