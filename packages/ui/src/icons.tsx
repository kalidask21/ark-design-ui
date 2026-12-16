import * as React from "react";

/** Line icons on a 24px grid, 1.5px stroke, currentColor. Decorative unless given a `title`. */
export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  title?: string;
}
function make(name: string, paths: React.ReactNode) {
  const Icon = React.forwardRef<SVGSVGElement, IconProps>(function Icon({ size = 24, title, ...props }, ref) {
    return (
      <svg
        ref={ref}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={title ? undefined : true}
        role={title ? "img" : undefined}
        focusable="false"
        className="ark-icon"
        {...props}
      >
        {title ? <title>{title}</title> : null}
        {paths}
      </svg>
    );
  });
  Icon.displayName = `${name}Icon`;
  return Icon;
}

export const BagIcon = make("Bag", <path d="M8.25 8.25V6a3.75 3.75 0 1 1 7.5 0v2.25M4.5 8.25h15l-1 12h-13l-1-12Z" />);
export const HeartIcon = make("Heart", <path d="M12 20.25s-8.25-4.6-8.25-10.4A4.35 4.35 0 0 1 12 7.32a4.35 4.35 0 0 1 8.25 2.53c0 5.8-8.25 10.4-8.25 10.4Z" />);
export const SearchIcon = make("Search", <><circle cx="10.5" cy="10.5" r="6.75" /><path d="m15.5 15.5 5 5" /></>);
export const CloseIcon = make("Close", <path d="m6 6 12 12M18 6 6 18" />);
export const ChevronLeftIcon = make("ChevronLeft", <path d="m15 5-7 7 7 7" />);
export const ChevronRightIcon = make("ChevronRight", <path d="m9 5 7 7-7 7" />);
export const ChevronDownIcon = make("ChevronDown", <path d="m5 9 7 7 7-7" />);
export const PlusIcon = make("Plus", <path d="M12 5v14M5 12h14" />);
export const MinusIcon = make("Minus", <path d="M5 12h14" />);
export const CheckIcon = make("Check", <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const TrashIcon = make("Trash", <path d="M4.5 6.75h15M9.75 6.75V4.5h4.5v2.25M6.75 6.75l.75 12.75h9l.75-12.75M10.25 10.5v5.25M13.75 10.5v5.25" />);
export const FilterIcon = make("Filter", <path d="M4 7h10M18 7h2M4 17h4M12 17h8M14 4.5v5M8 14.5v5" />);
export const TruckIcon = make("Truck", <path d="M2.75 6.75h10.5v9H2.75zM13.25 9.75h4l3 3v3h-7M6.5 18.25a1.75 1.75 0 1 0 0-.01M17 18.25a1.75 1.75 0 1 0 0-.01" />);
