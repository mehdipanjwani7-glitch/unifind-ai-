export interface University {
  name: string;
  location: string;
  summary: string;
  pros: string[];
  cons: string[];
  justification: string;
  visaAndSupport?: string;
  website?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
}