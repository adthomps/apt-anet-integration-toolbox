import { LucideIcon } from 'lucide-react';

export interface ApiExample {
  title: string;
  description: string;
  code: string;
  language: 'html' | 'javascript' | 'json';
}

export interface ApiExamples {
  flow: string;
  examples: ApiExample[];
}

export interface MethodStep {
  icon: LucideIcon;
  label: string;
}

export interface ArchitectureComponent {
  name: string;
  icon: LucideIcon;
  description: string;
}

export interface IntegrationArchitecture {
  flow: string;
  components: ArchitectureComponent[];
  dataFlow: string;
  supports: string[];
}

export interface MethodBadge {
  type: 'saq-a' | 'saq-aep';
  text: string;
}

export interface ApiSupport {
  nvp: string | null;       // NVP / form-POST usage (null = not used)
  xmlJson: string;          // XML/JSON API usage
  soap: string | null;      // SOAP API (null = no equivalent)
  rest: string;             // REST Webhooks usage
}

export interface MethodData {
  name: string;
  badge: MethodBadge;
  description: string;
  tags: string[];
  howItWorks: {
    steps: MethodStep[];
  };
  integrationDetails: string[];
  integrationArchitecture: IntegrationArchitecture;
  availableOptions: string[];
  bestUseCases: string[];
  securityCompliance: string[];
  warnings: string[];
  apiSupport?: ApiSupport;
}

export interface AIStarterContent {
  prompt: string;
  specs: string;
}

export interface ComparisonCard {
  id: string;
  name: string;
  badge: MethodBadge;
  pciScope: string;
  description: string;
  displayMethods: string[];
  keyFeatures: string[];
  bestUseCases: string[];
}
