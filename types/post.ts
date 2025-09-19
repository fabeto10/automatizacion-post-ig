export interface InstagramPost {
  id: string;
  prompt: string;
  description: string;
  hashtags: string[];
  tone: 'professional' | 'casual' | 'friendly' | 'energetic' | 'inspirational';
  audience: string;
  imageType: 'realistic' | 'cartoon' | 'abstract' | 'minimalist' | 'vintage';
  images: string[];
  scheduledDate?: string;
  status: 'draft' | 'scheduled'| 'processing' | 'published' | 'failed';
  createdAt: string;
  publishedAt?: string;
}

export interface PostFormData {
  prompt: string;
  tone: InstagramPost['tone'];
  audience: string;
  imageType: InstagramPost['imageType'];
  hashtagCount: number;
  scheduledDate?: string;
  isImmediate: boolean;
}