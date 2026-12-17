import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Icon } from './Icon';

export type SearchBoxProps = {
  value: string;
  onChange: (value: string) => void;
  /** Suggestions for the current, settled query; the owner decides when they are fresh. */
  suggestions: string[];
  onFocusChange: (focused: boolean) => void;
};

/** Header combobox: debounced owner query, keyboard-navigable suggestions, "/" to focus. */
export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox(
  { value, onChange, suggestions, onFocusChange },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const choices = open ? suggestions : [];
  useEffect(() => setActive(-1), [suggestions]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const focus = (on: boolean) => {
    setOpen(on);
    onFocusChange(on);
  };
  function choose(text: string) {
    onChange(text);
    setOpen(false);
    setActive(-1);
    input.current?.focus();
  }
  const typed = value.trim().toLowerCase();
  return (
    <div className="search-wrap">
      <label className="sr-only" htmlFor="search">
        SEARCH THE CATALOG
      </label>
      <div className="search-input">
        <Icon name="search" />
        <input
          ref={input}
          id="search"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Search products"
          maxLength={200}
          value={value}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={choices.length > 0}
          aria-controls="suggestions"
          aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && choices.length) {
              e.preventDefault();
              setActive((v) => (v + 1) % choices.length);
            } else if (e.key === 'ArrowUp' && choices.length) {
              e.preventDefault();
              setActive((v) => (v <= 0 ? choices.length - 1 : v - 1));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              if (active >= 0 && choices[active]) choose(choices[active]);
              else setOpen(false);
            } else if (e.key === 'Escape') {
              if (choices.length) {
                e.preventDefault();
                setOpen(false);
              } else if (value) {
                e.preventDefault();
                onChange('');
              }
            }
          }}
        />
        {value ? (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => choose('')}
          >
            <Icon name="close" size={16} />
          </button>
        ) : (
          <kbd className="kbd" aria-hidden="true" title="Press / to search">
            /
          </kbd>
        )}
      </div>
      {choices.length > 0 && (
        <ul id="suggestions" role="listbox" aria-label="Search suggestions">
          {choices.map((s, i) => (
            <li
              key={s}
              id={`suggestion-${i}`}
              role="option"
              aria-selected={active === i}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(s)}
            >
              <Icon name="search" size={16} />
              <span>
                {s.toLowerCase().startsWith(typed) && typed ? (
                  <>
                    {s.slice(0, typed.length)}
                    <b>{s.slice(typed.length)}</b>
                  </>
                ) : (
                  s
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
