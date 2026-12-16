import * as React from "react";

type PossibleRef<T> = React.Ref<T> | undefined;

function setRef<T>(ref: PossibleRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref != null) (ref as React.MutableRefObject<T | null>).current = value;
}

/** One callback ref that feeds many refs. */
export function composeRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
  return (node) => refs.forEach((ref) => setRef(ref, node));
}

/** Memoised `composeRefs`. */
export function useComposedRefs<T>(...refs: PossibleRef<T>[]): React.RefCallback<T> {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return React.useCallback(composeRefs(...refs), refs);
}

/** Read an element's own ref in React 18 (`element.ref`) and 19 (`element.props.ref`). */
export function getElementRef(element: React.ReactElement): React.Ref<unknown> | undefined {
  const major = Number.parseInt(React.version, 10);
  return major >= 19 ? (element.props as { ref?: React.Ref<unknown> }).ref : (element as unknown as { ref?: React.Ref<unknown> }).ref;
}
