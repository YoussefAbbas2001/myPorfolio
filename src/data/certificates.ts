export interface Certificate {
  title: string;
  issuer: string;
  /** Path under /public */
  image: string;
}

export interface CertificateGroup {
  id: string;
  title: string;
  items: Certificate[];
}

const c = (title: string, issuer: string, image: string): Certificate => ({
  title,
  issuer,
  image: `/certificates/${image}.webp`,
});

export const certificateGroups: CertificateGroup[] = [
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    items: [
      c('Machine Learning Specialization', 'Coursera · DeepLearning.AI', 'ai/machine-learning-specialization'),
      c('Neural Networks and Deep Learning', 'Coursera · DeepLearning.AI', 'ai/neural-networks-deep-learning'),
      c('Convolutional Neural Networks', 'Coursera · DeepLearning.AI', 'ai/convolutional-neural-networks'),
      c('Improving Deep Neural Networks', 'Coursera · DeepLearning.AI', 'ai/improving-deep-neural-networks'),
      c('Structuring ML Projects', 'Coursera · DeepLearning.AI', 'ai/structuring-ml-projects'),
      c('Advanced Learning Algorithms', 'Coursera · DeepLearning.AI', 'ai/advanced-learning-algorithms'),
      c('Supervised Machine Learning', 'Coursera · DeepLearning.AI', 'ai/supervised-machine-learning'),
      c('Introduction to AI', 'Simplilearn', 'ai/introduction-to-ai'),
    ],
  },
  {
    id: 'data',
    title: 'Data Science',
    items: [
      c('Data Analysis Challenger', 'FWD', 'data-science/fwd-data-analysis-challenger'),
      c('Introduction to Data Analytics', 'Professional Certificate', 'data-science/introduction-to-data-analytics'),
      c('Intro to Machine Learning', 'Kaggle', 'data-science/kaggle-intro-to-machine-learning'),
      c('Intro to Programming', 'Kaggle', 'data-science/kaggle-intro-to-programming'),
      c('Data Cleaning', 'Kaggle', 'data-science/kaggle-data-cleaning'),
      c('Pandas', 'Kaggle', 'data-science/kaggle-pandas'),
    ],
  },
  {
    id: 'other',
    title: 'Embedded, Competitions & More',
    items: [
      c('MATE ROV Competition', 'MATE Egypt Regional', 'competitions/mate-rov-egypt-regional'),
      c('Embedded Systems', 'FWD', 'embedded/fwd-embedded-systems'),
      c('Work Smarter', 'Professional Development', 'soft-skills/work-smarter'),
    ],
  },
];
