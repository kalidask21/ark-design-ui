// ark-design-ui — component types (documentation). Global: window.ArkUI
import type * as React from "react";

type Div = React.HTMLAttributes<HTMLDivElement>;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. Default: "default". */
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  /** Height and padding. Default: "default" (36px). */
  size?: "default" | "sm" | "lg" | "icon";
  /** Renders an <a> with button styling. */
  href?: string;
}
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "destructive" | "outline";
}
export interface CardProps extends Div {}
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}
export interface CheckboxProps {
  id?: string; checked?: boolean; defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void; disabled?: boolean; className?: string;
  "aria-invalid"?: boolean; "aria-label"?: string;
}
export interface SwitchProps {
  id?: string; checked?: boolean; defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void; disabled?: boolean; className?: string; "aria-label"?: string;
}
export interface RadioGroupProps {
  value?: string; defaultValue?: string; onValueChange?: (value: string) => void;
  disabled?: boolean; className?: string; children?: React.ReactNode;
}
export interface RadioGroupItemProps { value: string; id?: string; disabled?: boolean; className?: string; }
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  /** Called with the selected option's value. */
  onValueChange?: (value: string) => void;
  /** Shown as a disabled first option until a value is picked. */
  placeholder?: string;
  size?: "default" | "sm";
}
export interface SliderProps {
  value?: number; defaultValue?: number; onValueChange?: (value: number) => void;
  min?: number; max?: number; step?: number; disabled?: boolean; className?: string; id?: string;
}
export interface ToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean; defaultPressed?: boolean; onPressedChange?: (pressed: boolean) => void;
  variant?: "default" | "outline"; size?: "default" | "sm" | "lg";
}
export interface TabsProps { value?: string; defaultValue?: string; onValueChange?: (value: string) => void; className?: string; children?: React.ReactNode; }
export interface TabsTriggerProps { value: string; disabled?: boolean; className?: string; children?: React.ReactNode; }
export interface TabsContentProps { value: string; className?: string; children?: React.ReactNode; }
export interface AccordionProps {
  type?: "single" | "multiple"; collapsible?: boolean;
  value?: string | string[]; defaultValue?: string | string[]; onValueChange?: (value: string | string[]) => void;
  className?: string; children?: React.ReactNode;
}
export interface AccordionItemProps { value: string; className?: string; children?: React.ReactNode; }
export interface AlertProps extends Div { variant?: "default" | "destructive"; }
export interface AvatarProps { size?: "sm" | "default" | "lg"; className?: string; children?: React.ReactNode; }
export interface AvatarImageProps { src?: string; alt?: string; className?: string; }
export interface SeparatorProps { orientation?: "horizontal" | "vertical"; decorative?: boolean; className?: string; }
export interface SkeletonProps extends Div {}
export interface ProgressProps { /** 0–100 */ value?: number; className?: string; }
export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {}
export interface TooltipProps { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children?: React.ReactNode; }
export interface TooltipContentProps { side?: "top" | "right" | "bottom" | "left"; className?: string; children?: React.ReactNode; }
export interface DialogProps { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; children?: React.ReactNode; }
export interface DialogContentProps extends Div { showCloseButton?: boolean; }
export interface BreadcrumbProps { className?: string; children?: React.ReactNode; }
export interface KbdProps extends React.HTMLAttributes<HTMLElement> {}

export declare const Button: React.FC<ButtonProps>;
export declare const Badge: React.FC<BadgeProps>;
export declare const Card: React.FC<CardProps>;
export declare const CardHeader: React.FC<Div>; export declare const CardTitle: React.FC<Div>; export declare const CardDescription: React.FC<Div>;
export declare const CardAction: React.FC<Div>; export declare const CardContent: React.FC<Div>; export declare const CardFooter: React.FC<Div>;
export declare const Input: React.FC<InputProps>;
export declare const Textarea: React.FC<TextareaProps>;
export declare const Label: React.FC<LabelProps>;
export declare const Checkbox: React.FC<CheckboxProps>;
export declare const Switch: React.FC<SwitchProps>;
export declare const RadioGroup: React.FC<RadioGroupProps>;
export declare const RadioGroupItem: React.FC<RadioGroupItemProps>;
export declare const Select: React.FC<SelectProps>;
export declare const Slider: React.FC<SliderProps>;
export declare const Toggle: React.FC<ToggleProps>;
export declare const Tabs: React.FC<TabsProps>;
export declare const TabsList: React.FC<Div>; export declare const TabsTrigger: React.FC<TabsTriggerProps>; export declare const TabsContent: React.FC<TabsContentProps>;
export declare const Accordion: React.FC<AccordionProps>;
export declare const AccordionItem: React.FC<AccordionItemProps>; export declare const AccordionTrigger: React.FC<Div>; export declare const AccordionContent: React.FC<Div>;
export declare const Alert: React.FC<AlertProps>; export declare const AlertTitle: React.FC<Div>; export declare const AlertDescription: React.FC<Div>;
export declare const Avatar: React.FC<AvatarProps>; export declare const AvatarImage: React.FC<AvatarImageProps>; export declare const AvatarFallback: React.FC<Div>;
export declare const Separator: React.FC<SeparatorProps>;
export declare const Skeleton: React.FC<SkeletonProps>;
export declare const Progress: React.FC<ProgressProps>;
export declare const Table: React.FC<TableProps>;
export declare const TableHeader: React.FC<any>; export declare const TableBody: React.FC<any>; export declare const TableFooter: React.FC<any>;
export declare const TableRow: React.FC<any>; export declare const TableHead: React.FC<any>; export declare const TableCell: React.FC<any>; export declare const TableCaption: React.FC<any>;
export declare const Tooltip: React.FC<TooltipProps>; export declare const TooltipTrigger: React.FC<{ children?: React.ReactNode }>; export declare const TooltipContent: React.FC<TooltipContentProps>;
export declare const Dialog: React.FC<DialogProps>; export declare const DialogTrigger: React.FC<{ children?: React.ReactNode }>; export declare const DialogClose: React.FC<{ children?: React.ReactNode }>;
export declare const DialogContent: React.FC<DialogContentProps>; export declare const DialogHeader: React.FC<Div>; export declare const DialogFooter: React.FC<Div>;
export declare const DialogTitle: React.FC<Div>; export declare const DialogDescription: React.FC<Div>;
export declare const Breadcrumb: React.FC<BreadcrumbProps>; export declare const BreadcrumbList: React.FC<any>; export declare const BreadcrumbItem: React.FC<any>;
export declare const BreadcrumbLink: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement>>; export declare const BreadcrumbPage: React.FC<any>; export declare const BreadcrumbSeparator: React.FC<any>;
export declare const Kbd: React.FC<KbdProps>; export declare const KbdGroup: React.FC<any>;
