export interface MatchedSource {
  id: string;
  title: string;
  authorOrJournal: string;
  url: string;
  matchScore: number; // 0-100%
  matchedLinesCount: number;
  sourceType: 'academic' | 'open_source' | 'ai_generated' | 'unknown';
}

export interface PlagiarismHighlight {
  phrase: string;
  occurrenceIndex: number;
  matchScore: number; // 0-100%
  sourceId: string;
  category: 'verbatim' | 'paraphrased' | 'poorly_cited';
  sourceSnippet: string;
  explanation: string;
  suggestedRewrite: string;
}

export interface SuspiciousCitation {
  citationText: string;
  issueType: 'missing_from_bibliography' | 'incomplete_metadata' | 'potential_phantom_reference';
  description: string;
  suggestion: string;
}

export interface CitationAudit {
  citationsFoundCount: number;
  verifiedCitationsCount: number;
  incompleteOrSuspiciousCitations: SuspiciousCitation[];
  rating: string; // e.g. "Pass - High Academic Standing"
}

export interface AIStylometry {
  aiProbability: number; // 0-100%
  writingStyleLabel: string;
  indicators: string[];
}

export interface MatchDistribution {
  academicPercentage: number;
  openSourcePercentage: number;
  aiPercentage: number;
  properlyCitedPercentage: number;
}

export interface PlagiarismReport {
  overallScore: number; // 0-100%
  uniquePercentage: number; // 0-100%
  matchDistribution: MatchDistribution;
  sources: MatchedSource[];
  highlights: PlagiarismHighlight[];
  aiStylometry: AIStylometry;
  citationAudit: CitationAudit;
  criticalAssessment: string;
  analyzedAt: string;
  paperTitle: string;
  wordCount: number;
  characterCount: number;
}

export interface ScanRequest {
  text: string;
  title?: string;
  selectedDatabases: string[]; // 'arxiv' | 'pubmed' | 'ieee' | 'scholar' | 'github' | 'web'
  scanMode: 'semantic' | 'express';
}
