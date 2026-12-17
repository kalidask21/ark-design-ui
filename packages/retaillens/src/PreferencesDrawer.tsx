import { useEffect, useId, useRef, useState } from 'react';
import type { Preferences, Profile } from './types';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { BRANDS } from './FilterBar';

type ListField = 'departments' | 'interests' | 'styles' | 'brands' | 'colors';
const LIST_CAP = 20;
const ITEM_CAP = 60;
const FIELDS: { field: ListField; label: string; hint: string; options: string[] }[] = [
  {
    field: 'departments',
    label: 'Departments',
    hint: 'Where you usually shop',
    options: ['men', 'women', 'kids', 'grocery', 'home', 'electronics', 'entertainment'],
  },
  {
    field: 'interests',
    label: 'Interests',
    hint: 'Activities and hobbies',
    options: ['running', 'yoga', 'hiking', 'cooking', 'work', 'movies', 'music', 'games'],
  },
  {
    field: 'styles',
    label: 'Styles',
    hint: 'How you like things to look',
    options: ['athletic', 'casual', 'classic', 'modern', 'formal', 'outdoor', 'organic'],
  },
  { field: 'brands', label: 'Brands', hint: 'Brands to favor', options: BRANDS },
  {
    field: 'colors',
    label: 'Colors',
    hint: 'Colors to favor',
    options: ['black', 'white', 'blue', 'green', 'red', 'pink', 'brown'],
  },
];

const parse = (text: string) =>
  text
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);

function listError(values: string[]) {
  if (values.length > LIST_CAP)
    return `Choose up to ${LIST_CAP}. Remove ${values.length - LIST_CAP}.`;
  if (values.some((v) => v.length > ITEM_CAP))
    return `Each choice can be up to ${ITEM_CAP} characters.`;
  return null;
}

export type PreferencesDrawerProps = {
  open: boolean;
  profile: Profile | null;
  preferences: Preferences;
  personalized: boolean;
  busy: boolean;
  onPreferencesChange: (next: Preferences) => void;
  onPersonalizedChange: (on: boolean) => void;
  onSave: () => void;
  onDelete: () => void;
  onClose: () => void;
};

/** Right-side sheet for explicit shopping preferences. Native <dialog> gives focus trap, Escape and inert page. */
export function PreferencesDrawer(props: PreferencesDrawerProps) {
  const { open, profile, preferences, personalized, busy } = props;
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  // Free text per list field so typing "running, " keeps the trailing comma.
  const [drafts, setDrafts] = useState<Record<ListField, string>>(() => toDrafts(preferences));
  useEffect(() => {
    setDrafts(toDrafts(preferences));
    // Re-sync only when a saved revision arrives or the drawer reopens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.revision, open]);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
    if (!open) setConfirming(false);
  }, [open]);

  const saved = profile?.preferences;
  const dirty = !saved || JSON.stringify(saved) !== JSON.stringify(preferences);
  const errors = Object.fromEntries(
    FIELDS.map(({ field }) => [field, listError(preferences[field])]),
  ) as Record<ListField, string | null>;
  const { minPriceCents: min, maxPriceCents: max } = preferences;
  const priceError =
    min !== null && max !== null && min > max ? 'Minimum must be below maximum.' : null;
  const invalid = Object.values(errors).some(Boolean) || !!priceError;

  function setList(field: ListField, text: string) {
    setDrafts((d) => ({ ...d, [field]: text }));
    props.onPreferencesChange({ ...preferences, [field]: parse(text) });
  }
  function toggle(field: ListField, option: string) {
    const current = preferences[field];
    const next = current.includes(option)
      ? current.filter((v) => v !== option)
      : [...current, option];
    setList(field, next.join(', '));
  }

  return (
    <dialog
      ref={dialog}
      className="drawer"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-desc`}
      onCancel={(e) => {
        e.preventDefault();
        props.onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <form
        className="drawer-content"
        onSubmit={(e) => {
          e.preventDefault();
          if (!invalid) props.onSave();
        }}
      >
        <header className="drawer-heading">
          <div>
            <h2 id={`${id}-title`}>Preferences</h2>
            <p id={`${id}-desc`}>
              {profile
                ? 'Saved to this browser’s demo profile.'
                : 'Not saved yet. No account needed.'}
            </p>
          </div>
          <IconButton icon="close" label="Close preferences" onClick={props.onClose} />
        </header>

        <div className="drawer-body">
          <label className="switch-row">
            <span>
              <strong>Personalization</strong>
              <span className="field-hint">
                Your choices reorder relevant results. They never add unrelated products.
              </span>
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={personalized}
              onChange={(e) => props.onPersonalizedChange(e.target.checked)}
            />
          </label>

          <fieldset className="pref-section" data-muted={!personalized || undefined}>
            <legend className="section-title">Shopping preferences</legend>
            <div className="field">
              <label htmlFor={`${id}-name`}>Display name</label>
              <input
                id={`${id}-name`}
                maxLength={80}
                autoComplete="nickname"
                placeholder="Optional"
                value={preferences.displayName}
                onChange={(e) =>
                  props.onPreferencesChange({ ...preferences, displayName: e.target.value })
                }
              />
            </div>
            {FIELDS.map(({ field, label, hint, options }) => {
              const error = errors[field];
              const describedBy = `${id}-${field}-${error ? 'error' : 'hint'}`;
              return (
                <div className="field" key={field}>
                  <label htmlFor={`${id}-${field}`}>{label}</label>
                  <input
                    id={`${id}-${field}`}
                    aria-label={field}
                    aria-describedby={describedBy}
                    aria-invalid={error ? true : undefined}
                    placeholder="Type or pick below, separated by commas"
                    value={drafts[field]}
                    onChange={(e) => setList(field, e.target.value)}
                  />
                  <div
                    className="chip-picker"
                    role="group"
                    aria-label={`Suggested ${label.toLowerCase()}`}
                  >
                    {options.map((option) => {
                      const on = preferences[field].includes(option);
                      return (
                        <button
                          type="button"
                          key={option}
                          className="chip chip-sm"
                          aria-pressed={on}
                          onClick={() => toggle(field, option)}
                        >
                          {on && <Icon name="check" size={14} />}
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {error ? (
                    <p className="field-error" id={describedBy}>
                      {error}
                    </p>
                  ) : (
                    <p className="field-hint" id={describedBy}>
                      {hint}
                    </p>
                  )}
                </div>
              );
            })}
            <div className="field">
              <span className="field-label" id={`${id}-price`}>
                Usual price range
              </span>
              <div className="price-fields" role="group" aria-labelledby={`${id}-price`}>
                {(['minPriceCents', 'maxPriceCents'] as const).map((field, i) => (
                  <label key={field} className="money-input">
                    <span className="sr-only">{i === 0 ? 'Minimum' : 'Maximum'} price ($)</span>
                    <span aria-hidden="true">$</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      placeholder={i === 0 ? 'Min' : 'Max'}
                      aria-invalid={priceError ? true : undefined}
                      value={preferences[field] === null ? '' : preferences[field]! / 100}
                      onChange={(e) =>
                        props.onPreferencesChange({
                          ...preferences,
                          [field]:
                            e.target.value === '' ? null : Math.round(Number(e.target.value) * 100),
                        })
                      }
                    />
                  </label>
                ))}
              </div>
              {priceError ? (
                <p className="field-error">{priceError}</p>
              ) : (
                <p className="field-hint">Gender and date of birth are never collected.</p>
              )}
            </div>
          </fieldset>
        </div>

        <footer className="drawer-footer">
          {confirming ? (
            <div className="confirm" role="alertdialog" aria-labelledby={`${id}-confirm`}>
              <p id={`${id}-confirm`}>
                Delete your demo profile? Saved preferences are removed and results return to the
                anonymous baseline.
              </p>
              <div className="confirm-actions">
                <button type="button" className="button" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="button destructive"
                  disabled={busy}
                  onClick={props.onDelete}
                >
                  Delete profile
                </button>
              </div>
            </div>
          ) : (
            <>
              <button className="button primary" disabled={busy || invalid || !dirty}>
                {busy ? 'Saving…' : profile && !dirty ? 'Saved' : 'Save demo preferences'}
              </button>
              <button
                type="button"
                className="button ghost destructive-text"
                disabled={busy || !profile}
                onClick={() => setConfirming(true)}
              >
                Reset & delete demo profile
              </button>
            </>
          )}
        </footer>
      </form>
    </dialog>
  );
}

function toDrafts(p: Preferences): Record<ListField, string> {
  return Object.fromEntries(FIELDS.map(({ field }) => [field, p[field].join(', ')])) as Record<
    ListField,
    string
  >;
}
