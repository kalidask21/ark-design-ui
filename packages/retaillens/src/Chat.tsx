import { useEffect, useId, useRef } from 'react';
import { retailerLabel, type Retailer } from './types';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

export type ChatMessage = {
  id: string;
  role: 'user' | 'helper';
  text: string;
  retailer: Retailer;
  suggestions?: string[];
};
export type ChatProps = {
  retailer: Retailer;
  open: boolean;
  messages: ChatMessage[];
  draft: string;
  listening: boolean;
  voiceStatus: string;
  onDraftChange: (text: string) => void;
  onSend: (text: string) => void;
  onToggle: () => void;
  onClose: () => void;
  onClear: () => void;
  onVoiceToggle: () => void;
};

/** Controlled conversation view. Search and browser voice behavior belong to its owner. */
export function Chat(props: ChatProps) {
  const { retailer, open, messages, draft, listening, voiceStatus } = props;
  const id = useId();
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const label = retailerLabel(retailer);
  useEffect(() => {
    if (input.current) {
      input.current.style.height = 'auto';
      input.current.style.height = Math.min(input.current.scrollHeight, 96) + 'px';
    }
  }, [draft]);
  const close = () => {
    props.onClose();
    input.current?.focus();
  };
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open]);
  return (
    <aside
      className="chat-dock"
      aria-label="RetailLens search helper"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          close();
        }
      }}
    >
      {open && (
        <section id={`${id}-panel`} className="chat-panel" aria-label="RetailLens chat">
          <div className="chat-heading">
            <div>
              <span className="chat-avatar">
                <Icon name="chat" />
              </span>
              <div>
                <strong>RetailLens</strong>
                <span>Searches the {label} catalog</span>
              </div>
            </div>
            <div className="chat-actions">
              <button
                className="chat-clear"
                onClick={() => {
                  props.onClear();
                  input.current?.focus();
                }}
                disabled={!messages.length}
              >
                Clear
              </button>
              <IconButton icon="close" label="Close chat" onClick={close} />
            </div>
          </div>
          <div
            className="chat-log"
            ref={log}
            role="log"
            tabIndex={0}
            aria-label="Conversation"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.length === 0 ? (
              <div className="chat-welcome">
                <p className="chat-greeting">What can I help you find?</p>
                <p className="chat-description">
                  Ask about ingredients, an outfit or a product. We’ll explore {label} together.
                </p>
                <div className="chat-examples">
                  {[
                    'Show me ingredients to make tomato soup',
                    'What should I wear?',
                    'Running shoes',
                  ].map((query) => (
                    <button key={query} onClick={() => props.onSend(query)}>
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`chat-turn ${message.role}`}>
                  <span className="chat-speaker">
                    {message.role === 'user' ? 'You' : 'RetailLens'}
                    <span> · {retailerLabel(message.retailer)}</span>
                  </span>
                  <p className={`chat-message ${message.role}`}>{message.text}</p>
                  {message.suggestions && message.retailer === retailer && (
                    <div className="chat-examples" aria-label="Suggested replies">
                      {message.suggestions.map((suggestion) => (
                        <button key={suggestion} onClick={() => props.onSend(suggestion)}>
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          <p className="chat-footnote">
            Searches this simulated catalog. Voice becomes editable text.
          </p>
        </section>
      )}
      <form
        className={`chat-composer${listening ? ' is-listening' : ''}`}
        onSubmit={(event) => {
          event.preventDefault();
          props.onSend(draft);
        }}
      >
        <IconButton
          icon="chat"
          className="chat-toggle"
          label={open ? 'Hide chat' : 'Open chat'}
          aria-expanded={open}
          aria-controls={open ? `${id}-panel` : undefined}
          onClick={props.onToggle}
        />
        <label className="sr-only" htmlFor={`${id}-message`}>
          Message RetailLens
        </label>
        <textarea
          ref={input}
          id={`${id}-message`}
          rows={1}
          placeholder={listening ? 'Listening…' : 'Ask RetailLens…'}
          maxLength={200}
          value={draft}
          onChange={(event) => props.onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              props.onSend(draft);
            }
          }}
        />
        <IconButton
          icon="mic"
          className="chat-mic"
          label={listening ? 'Stop voice input' : 'Start voice input'}
          aria-pressed={listening}
          onClick={props.onVoiceToggle}
        />
        <IconButton
          icon="arrow"
          type="submit"
          className="chat-send"
          label="Send message"
          disabled={!draft.trim()}
        />
      </form>
      <div className="voice-status" role="status">
        {voiceStatus}
      </div>
    </aside>
  );
}
