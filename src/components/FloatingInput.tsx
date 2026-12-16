import { forwardRef, useState } from 'react';

interface FloatingInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'date';
  maxLength?: number;
  autoComplete?: string;
  ariaDescribedBy?: string;
  hasError?: boolean;
}

/**
 * 6. Futuristic Input Field:
 * Floating label input with Chrome Silver hairline perimeter, animated
 * Electric Cobalt focus aura, and center-outward Acid Lime energy line.
 */
export const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(
  function FloatingInput(
    {
      id,
      label,
      value,
      onChange,
      type = 'text',
      maxLength,
      autoComplete = 'off',
      ariaDescribedBy,
      hasError = false,
    },
    ref
  ) {
    const [isFocused, setIsFocused] = useState(false);
    const isFloating = isFocused || value.length > 0 || type === 'date';

    return (
      <div
        className={`uiverse-field ${isFocused ? 'is-focused' : ''} ${
          isFloating ? 'is-floating' : ''
        } ${hasError ? 'has-error' : ''}`}
      >
        <span className="uiverse-border-glow" aria-hidden="true" />
        <input
          ref={ref}
          id={id}
          type={type}
          className="uiverse-input"
          value={value}
          maxLength={maxLength}
          autoComplete={autoComplete}
          placeholder=" "
          aria-describedby={ariaDescribedBy}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => onChange(e.target.value)}
        />
        <label htmlFor={id} className="uiverse-label">
          {label}
        </label>
        <span className="uiverse-focus-beam" aria-hidden="true" />
      </div>
    );
  }
);
