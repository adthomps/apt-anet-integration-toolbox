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
  type: 'saq-a' | 'saq-aep' | 'api-protocol' | 'legacy';
  text: string;
}

export interface ApiSupport {
  nvp: string | null;       // NVP / form-POST usage (null = not used)
  xmlJson: string;          // XML/JSON API usage
  soap: string | null;      // SOAP API (null = no equivalent)
  rest: string;             // REST Webhooks usage
}

/** Top-level grouping used by HomePage tabs and any future category filtering. */
export type MethodCategory = 'hosted' | 'direct-api' | 'isv';

/**
 * A Visa Acceptance Solutions (SMB) method that replaces this Authorize.Net method.
 * primary = recommended landing spot, alternate = viable with trade-offs,
 * legacy = structural match not recommended for new builds.
 * IDs are method IDs in apt-vas-integration-toolbox.
 */
export interface VasCounterpart {
  id: string;
  role: 'primary' | 'alternate' | 'legacy';
  note?: string;
}

/** Feature matrix table a method appears in. */
export type FeatureMatrixGroup = 'hosted-modern' | 'hosted-legacy' | 'direct-modern' | 'direct-legacy';

export interface MethodData {
  name: string;
  badge: MethodBadge;
  /** Top-level grouping: 'hosted' (Accept Suite + legacy), 'direct-api' (server APIs), 'isv' (platforms). */
  category: MethodCategory;
  description: string;
  tags: string[];
  /** Whether this method has an interactive demo page. Defaults to true when absent. */
  hasDemo?: boolean;
  /** Overrides where the home page Demo button goes (e.g. an activity dashboard). Shows a Demo button even when hasDemo is false. */
  demoRoute?: string;
  /** Places this method as a column in the feature matrix. Its cells come from content/feature-matrix.json keyed by method ID. */
  featureMatrix?: { group: FeatureMatrixGroup; label: string };
  /** VAS SMB methods that replace this one. [] = no VAS equivalent yet; undefined = not yet assessed. */
  vasCounterparts?: VasCounterpart[];
  /** Context shown with the counterparts, e.g. why there is no equivalent. */
  vasCounterpartNote?: string;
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
  category: MethodCategory;
  pciScope: string;
  description: string;
  displayMethods: string[];
  keyFeatures: string[];
  bestUseCases: string[];
  hasDemo?: boolean;
  demoRoute?: string;
}
