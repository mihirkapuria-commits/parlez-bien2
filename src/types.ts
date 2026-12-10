export type ExplanationLanguage = 'English' | 'Hindi' | 'Gujarati' | 'Marathi' | 'Tamil' | 'Kannada';

export type LearningObjective = 'conversational' | 'tef_canada' | 'tcf_canada' | 'general';

export type ProficiencyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  explanationLanguage: ExplanationLanguage;
  objective: LearningObjective;
  proficiency: ProficiencyLevel;
  role: 'student' | 'admin';
  subscription: {
    active: boolean;
    expiryDate: string;
    plan: string;
    trialActive: boolean;
    trialStartedAt: number; // timestamp
    trialDurationMinutes: number;
    paymentRef?: string;
  };
  streak: number;
  xp: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'teacher';
  text: string;
  translation?: string;
  timestamp: string;
  grammarTip?: string;
}

export interface ReadingSentenceItem {
  id: string;
  level: ProficiencyLevel;
  french: string;
  translation: string;
  audioPrompt?: string;
}

export interface SpeakingChallengeItem {
  id: string;
  level: ProficiencyLevel;
  titleFrench: string;
  titleExplanation: string;
  prompt: string;
  sampleKeyPhrases: string[];
}

export interface WritingTaskItem {
  id: string;
  type: 'email' | 'essay' | 'short_response' | 'tef_section_a' | 'tef_section_b';
  title: string;
  prompt: string;
  suggestedWordCount: number;
  sampleGoodResponse: string;
}

export interface ListeningExerciseItem {
  id: string;
  title: string;
  level: ProficiencyLevel;
  audioDuration: string;
  audioScript: string;
  questions: {
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface ExamQuestionItem {
  id: string;
  examType: 'TEF' | 'TCF';
  section: 'listening' | 'reading' | 'writing' | 'speaking';
  questionText: string;
  options?: string[];
  correctIndex?: number;
  sampleAnswer?: string;
  points: number;
}

export interface CulturalArticle {
  id: string;
  category: 'history' | 'language' | 'art' | 'gastronomy' | 'regions' | 'canada';
  title: string;
  summary: string;
  content: string;
  readTime: string;
  imageUrl: string;
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface RecommendedResource {
  id: string;
  type: 'book' | 'newspaper' | 'music' | 'film';
  title: string;
  authorOrArtist: string;
  description: string;
  level: string;
  externalLink: string;
  imageUrl: string;
}

export type BillingIntervalUnit = 'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

export interface AdminSettings {
  coursePrice: number; // default 3500
  gstRate: number; // default 18
  billingIntervalUnit: BillingIntervalUnit;
  billingIntervalCount: number;
  billingCustomDays: number;
  trialDurationMinutes: number; // duration fixed when the trial starts
  renewalPrice: number;
  announcement: string;
}
