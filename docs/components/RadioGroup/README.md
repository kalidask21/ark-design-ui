# RadioGroup
A set of checkable buttons where no more than one can be checked at a time.

16px circle, `border-input`; selected shows an 8px `primary` dot. Items stack with a 12px gap.

- `RadioGroup` takes `value` / `defaultValue` / `onValueChange`; each `RadioGroupItem` takes a `value` and `id`.
- Use for 2–5 mutually exclusive options that should all stay visible; past that, use a `Select`.
