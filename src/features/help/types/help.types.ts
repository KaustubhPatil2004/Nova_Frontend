/**
 * Type contracts for the Help Center feature.
 *
 * These mirror the backend `help.interface.ts` so the same JSON shape works whether content is
 * loaded from the `/help` API or the bundled fallback. Keeping them in the isolated `features/help`
 * folder means nothing here leaks into the rest of the app's type space.
 */

/** An embedded YouTube video attached to an article. */
export interface HelpVideo {
  title: string;
  description: string;
  youtubeUrl: string;
  thumbnail: string;
  duration: string;
}

/** One block of an article; `image` is an optional illustrative asset. */
export interface HelpSection {
  heading: string;
  body: string;
  image?: string;
}

/** A single help article under a category. */
export interface HelpArticle {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  sections: HelpSection[];
  video?: HelpVideo;
}

/** A top-level help category (a card on the home screen). */
export interface HelpCategory {
  id: string;
  title: string;
  description: string;
  /** Icon key resolved to an MUI icon by `iconMap`. */
  icon: string;
  keywords: string[];
  /** App route prefixes this category is contextually relevant to. */
  routes: string[];
  articles: HelpArticle[];
}

/** An accordion FAQ entry. */
export interface HelpFaq {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}

/** Everything the Help Center renders, in one bundle. */
export interface HelpContent {
  categories: HelpCategory[];
  faqs: HelpFaq[];
}

/** A flattened, ranked search hit. */
export interface HelpSearchResult {
  type: 'category' | 'article' | 'faq';
  id: string;
  title: string;
  description: string;
  /** Parent category id (for articles/faqs) so a hit can navigate to its category. */
  categoryId: string;
  score: number;
}

/** The Help Center "screens" the modal can show. */
export type HelpView = 'home' | 'category' | 'article' | 'search' | 'faq' | 'contact';

/** One frame of in-modal navigation history (enables the Back button). */
export interface HelpNavFrame {
  view: HelpView;
  categoryId?: string;
  articleId?: string;
}

/** Contextual mapping: which category/help applies to the current app route. */
export interface RouteHelpMeta {
  categoryId: string;
  /** Friendly page name shown in the "You are currently on X" banner. */
  pageLabel: string;
}
