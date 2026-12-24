import "server-only";

import type { PostVisibility } from "@/lib/cms";

export interface StoredPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  date: string;
  coverImage: string;
  visibility: PostVisibility;
  passwordHash: string | null;
  passwordSalt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CmsDatabase {
  version: 1;
  posts: StoredPost[];
}

export interface CreateStoredPostInput {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  category?: string;
  tags?: string[];
  date?: string;
  coverImage?: string;
  visibility?: PostVisibility;
  password?: string;
}

export interface UpdateStoredPostInput {
  title?: string;
  slug?: string;
  description?: string;
  content?: string;
  category?: string;
  tags?: string[];
  date?: string;
  coverImage?: string;
  visibility?: PostVisibility;
  password?: string;
}

export class CmsValidationError extends Error {
  field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = "CmsValidationError";
    this.field = field;
  }
}

export const MIN_PASSWORD_LENGTH = 8;
