import type { TefIPCarouselTransition } from './enums';

/** A line of the display or print layout; see the terminal API documentation for its keys. */
export type ContentBlock = Record<string, unknown>;

export interface DisplayTextRequest {
  content: ContentBlock[];
  backgroundColor?: string;
  showCloseButton?: boolean;
}

export interface DisplayCarouselRequest {
  /** URLs or base64 images. */
  images: string[];
  intervalMs?: number;
  transition?: TefIPCarouselTransition;
  backgroundColor?: string;
  showCloseButton?: boolean;
}

export interface DisplayImageRequest {
  /** URL or base64 image. */
  image: string;
  showCloseButton?: boolean;
}

export interface NotificationRequest {
  title: string;
  message: string;
}
