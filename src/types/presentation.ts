export type SlideLayout =
  | 'hero'
  | 'split-image'
  | 'cards-grid'
  | 'big-stat'
  | 'comparison'
  | 'timeline'
  | 'quote'
  | 'bullet-list'
  | 'conclusion';

export type PresentationTheme =
  | 'modern-dark'
  | 'midnight-cyber'
  | 'minimal-light'
  | 'academic-serif'
  | 'emerald-tech';

export type CreationMode = 'fsd' | 'autopilot';

export type TextDensity = 'bullets' | 'concise' | 'detailed';

export interface SlideContent {
  id: string;
  layout: SlideLayout;
  title: string;
  subtitle?: string;
  bullets?: string[];
  cards?: {
    title: string;
    text: string;
    icon?: string;
  }[];
  stat?: {
    value: string;
    label: string;
    detail?: string;
  };
  comparison?: {
    leftTitle: string;
    leftItems: string[];
    rightTitle: string;
    rightItems: string[];
  };
  timeline?: {
    step: string;
    title: string;
    description: string;
  }[];
  quote?: {
    text: string;
    author?: string;
  };
  imageUrl?: string;
  imageCaption?: string;
  imageSearchQuery?: string;
  speakerNotes?: string;
}

export interface Presentation {
  id: string;
  title: string;
  topic: string;
  mode: CreationMode;
  theme: PresentationTheme;
  createdAt: number;
  updatedAt: number;
  slides: SlideContent[];
}

export interface AutopilotSlideInput {
  title: string;
  notes: string;
  layout?: SlideLayout;
  imageUrl?: string;
}

export interface GeneratePresentationRequest {
  mode: CreationMode;
  topic: string;
  slideCount: number;
  theme: PresentationTheme;
  textDensity?: TextDensity;
  context?: string; // For FSD mode
  slidesInput?: AutopilotSlideInput[]; // For Autopilot mode
  apiKey?: string; // Optional client-side override
}
