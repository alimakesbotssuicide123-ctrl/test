export type Language = 'en' | 'ar';

export type IssueType =
  | 'litter'
  | 'oil_sheen'
  | 'damaged_trees'
  | 'vehicle_tracks'
  | 'healthy_regrowth';

export type Severity = 'low' | 'medium' | 'high';

export interface AiAssessment {
  issue: string;
  severity: Severity;
  summary: string;
  suggestedAction: string;
}

export interface ReportLocation {
  label: string;
  lat?: number;
  lng?: number;
}

export interface MangroveReport {
  id: string;
  issueType: IssueType;
  photoDataUrl: string;
  note: string;
  location: ReportLocation;
  createdAt: string;
  assessment: AiAssessment;
  usedFallback: boolean;
}

export type ScreenId = 'home' | 'report' | 'result' | 'reports' | 'tips';
