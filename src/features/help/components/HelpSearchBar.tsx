import { InputAdornment, TextField } from '@mui/material';
import Search from '@mui/icons-material/Search';
import { useHelpCenter } from '../context/HelpCenterContext';
import { useEffect, useRef } from 'react';

/**
 * Search input for the Help Center. Typing filters instantly (state-driven, no submit). Autofocuses
 * when the modal opens for keyboard-first use; Escape clears the query (and the Dialog handles Escape
 * to close when the field is already empty).
 */
export default function HelpSearchBar() {
  const { searchText, setSearchText, isOpen } = useHelpCenter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Defer to let the Grow transition mount the field before focusing.
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  return (
    <TextField
      inputRef={inputRef}
      value={searchText}
      onChange={(e) => setSearchText(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && searchText) {
          // Clear first; don't let the Dialog close on the same keypress.
          e.stopPropagation();
          setSearchText('');
        }
      }}
      placeholder="Search help topics..."
      fullWidth
      size="small"
      autoComplete="off"
      inputProps={{
        'aria-label': 'Search help topics',
        role: 'searchbox',
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search fontSize="small" />
          </InputAdornment>
        ),
      }}
    />
  );
}
