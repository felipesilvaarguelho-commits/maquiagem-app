
export interface MakeupLook {
  id: number;
  name: string;
  description: string;
  technique: string;
  tip: string;
  application: string;
  image: string;
  colors: string[];
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  materials: string[];
  steps: string[];
  rating: number;
}

export interface StyleGuide {
  id: number;
  name: string;
  description: string;
  howToChoose: string;
  combination: string;
  howToWear: string;
  image: string;
  relatedMakeupId: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type AppTab = 'home' | 'gallery' | 'style' | 'bio';
