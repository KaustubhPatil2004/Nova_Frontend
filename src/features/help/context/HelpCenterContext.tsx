import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  HelpContent,
  HelpNavFrame,
  HelpSearchResult,
  HelpView,
} from '../types/help.types';
import { loadHelpContent } from '../utils/helpContentLoader';
import { HelpSearchIndex } from '../utils/helpSearch';

/**
 * Isolated state container for the Help Center.
 *
 * Everything the Help Center needs (open/close, current view, current category/article, search text
 * and in-modal navigation history) lives here and nowhere else — it never touches app-global state,
 * cookies or routing. Content and the search index are loaded lazily on first open.
 */

interface HelpNavState {
  current: HelpNavFrame;
  history: HelpNavFrame[];
}

type NavAction =
  | { type: 'go'; frame: HelpNavFrame }
  | { type: 'back' }
  | { type: 'reset'; frame: HelpNavFrame };

function navReducer(state: HelpNavState, action: NavAction): HelpNavState {
  switch (action.type) {
    case 'go':
      return { current: action.frame, history: [...state.history, state.current] };
    case 'back': {
      if (state.history.length === 0) return state;
      const history = state.history.slice(0, -1);
      const current = state.history[state.history.length - 1];
      return { current, history };
    }
    case 'reset':
      return { current: action.frame, history: [] };
    default:
      return state;
  }
}

const HOME_FRAME: HelpNavFrame = { view: 'home' };

export interface HelpCenterContextValue {
  // modal
  isOpen: boolean;
  open: () => void;
  close: () => void;

  // navigation
  view: HelpView;
  categoryId?: string;
  articleId?: string;
  canGoBack: boolean;
  goHome: () => void;
  goBack: () => void;
  openCategory: (categoryId: string) => void;
  openArticle: (categoryId: string, articleId: string) => void;
  showFaq: () => void;
  showContact: () => void;

  // search
  searchText: string;
  setSearchText: (value: string) => void;
  searchResults: HelpSearchResult[];

  // content
  content: HelpContent | null;
  isLoading: boolean;
  loadError: boolean;
}

const HelpCenterContext = createContext<HelpCenterContextValue | null>(null);

export function HelpCenterProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [nav, dispatch] = useReducer(navReducer, { current: HOME_FRAME, history: [] });
  const [searchText, setSearchTextState] = useState('');
  const [content, setContent] = useState<HelpContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const indexRef = useRef<HelpSearchIndex | null>(null);

  // Load content + build the search index the first time the modal opens. Subsequent opens reuse it.
  const ensureContent = useCallback(async () => {
    if (indexRef.current) return;
    setIsLoading(true);
    setLoadError(false);
    try {
      const loaded = await loadHelpContent();
      indexRef.current = new HelpSearchIndex(loaded);
      setContent(loaded);
    } catch {
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const open = useCallback(() => {
    setIsOpen(true);
    void ensureContent();
  }, [ensureContent]);

  const close = useCallback(() => {
    setIsOpen(false);
    // Reset navigation + search so the next open starts clean; content/index stay cached.
    dispatch({ type: 'reset', frame: HOME_FRAME });
    setSearchTextState('');
  }, []);

  const goHome = useCallback(() => {
    dispatch({ type: 'reset', frame: HOME_FRAME });
    setSearchTextState('');
  }, []);

  const goBack = useCallback(() => dispatch({ type: 'back' }), []);

  const openCategory = useCallback((categoryId: string) => {
    dispatch({ type: 'go', frame: { view: 'category', categoryId } });
  }, []);

  const openArticle = useCallback((categoryId: string, articleId: string) => {
    dispatch({ type: 'go', frame: { view: 'article', categoryId, articleId } });
  }, []);

  const showFaq = useCallback(() => dispatch({ type: 'go', frame: { view: 'faq' } }), []);
  const showContact = useCallback(() => dispatch({ type: 'go', frame: { view: 'contact' } }), []);

  // Typing a query switches to the search view; clearing it returns to wherever we were (home).
  const setSearchText = useCallback(
    (value: string) => {
      setSearchTextState(value);
      const trimmed = value.trim();
      dispatch({
        type: 'reset',
        frame: trimmed ? { view: 'search' } : HOME_FRAME,
      });
    },
    [],
  );

  const searchResults = useMemo<HelpSearchResult[]>(() => {
    if (!indexRef.current) return [];
    return indexRef.current.search(searchText);
  }, [searchText, content]);

  const value = useMemo<HelpCenterContextValue>(
    () => ({
      isOpen,
      open,
      close,
      view: nav.current.view,
      categoryId: nav.current.categoryId,
      articleId: nav.current.articleId,
      canGoBack: nav.history.length > 0,
      goHome,
      goBack,
      openCategory,
      openArticle,
      showFaq,
      showContact,
      searchText,
      setSearchText,
      searchResults,
      content,
      isLoading,
      loadError,
    }),
    [
      isOpen,
      open,
      close,
      nav,
      goHome,
      goBack,
      openCategory,
      openArticle,
      showFaq,
      showContact,
      searchText,
      setSearchText,
      searchResults,
      content,
      isLoading,
      loadError,
    ],
  );

  return <HelpCenterContext.Provider value={value}>{children}</HelpCenterContext.Provider>;
}

/** Access the Help Center state/actions. Throws if used outside the provider. */
export function useHelpCenter(): HelpCenterContextValue {
  const ctx = useContext(HelpCenterContext);
  if (!ctx) {
    throw new Error('useHelpCenter must be used within a HelpCenterProvider');
  }
  return ctx;
}
