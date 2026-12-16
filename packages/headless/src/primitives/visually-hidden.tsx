import * as React from "react";
import { Primitive, type PrimitivePropsWithRef } from "./primitive";

const STYLE: React.CSSProperties = {
  position: "absolute",
  border: 0,
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  wordWrap: "normal",
};

/** Hidden on screen, read by screen readers. Use for icon-button labels and dialog titles you don't show. */
export const VisuallyHidden = React.forwardRef<HTMLSpanElement, PrimitivePropsWithRef<"span">>(function VisuallyHidden(props, ref) {
  return <Primitive.span {...props} ref={ref} style={{ ...STYLE, ...props.style }} />;
});
