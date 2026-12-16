/* @ds-bundle: {"format":4,"namespace":"ArkUI","components":[{"name":"Button"},{"name":"Toggle"},{"name":"Input"},{"name":"Textarea"},{"name":"Label"},{"name":"Checkbox"},{"name":"Switch"},{"name":"RadioGroup"},{"name":"Select"},{"name":"Slider"},{"name":"Tabs"},{"name":"Breadcrumb"},{"name":"Card"},{"name":"Accordion"},{"name":"Separator"},{"name":"Table"},{"name":"Alert"},{"name":"Progress"},{"name":"Skeleton"},{"name":"Tooltip"},{"name":"Dialog"},{"name":"Badge"},{"name":"Avatar"},{"name":"Kbd"}]} */
(function () {
  "use strict";
  var React = window.React;
  var h = React.createElement;

  function cn() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) out.push(arguments[i]);
    return out.join(" ");
  }
  function useControllable(value, defaultValue, onChange) {
    var st = React.useState(defaultValue);
    var isC = value !== undefined;
    var v = isC ? value : st[0];
    var set = function (nv) { if (!isC) st[1](nv); if (onChange) onChange(nv); };
    return [v, set];
  }

  /* Lucide-style icons (24px grid, stroke 2, currentColor) */
  var ICONS = {
    check: ["M20 6 9 17l-5-5"],
    chevronDown: ["m6 9 6 6 6-6"],
    chevronRight: ["m9 18 6-6-6-6"],
    x: ["M18 6 6 18", "m6 6 12 12"],
    circleAlert: [{ t: "circle", a: { cx: 12, cy: 12, r: 10 } }, "M12 8v4", "M12 16h.01"],
    info: [{ t: "circle", a: { cx: 12, cy: 12, r: 10 } }, "M12 16v-4", "M12 8h.01"]
  };
  function Icon(props) {
    var parts = ICONS[props.name] || [];
    return h("svg", {
      className: cn("ui-icon", props.className), width: props.size || 16, height: props.size || 16, viewBox: "0 0 24 24",
      fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true
    }, parts.map(function (p, i) {
      return typeof p === "string" ? h("path", { key: i, d: p }) : h(p.t, Object.assign({ key: i }, p.a));
    }));
  }
  function simple(tag, base) {
    var C = React.forwardRef(function (p, ref) {
      var className = p.className, rest = Object.assign({}, p); delete rest.className;
      return h(tag, Object.assign({ ref: ref, className: cn(base, className) }, rest));
    });
    return C;
  }

  /* Button */
  var Button = React.forwardRef(function (p, ref) {
    var variant = p.variant || "default", size = p.size || "default";
    var rest = Object.assign({}, p); delete rest.variant; delete rest.size; delete rest.className; delete rest.asChild;
    var cls = cn("ui-btn", "ui-btn--" + variant, size !== "default" && "ui-btn--size-" + size, p.className);
    if (p.href) return h("a", Object.assign({ ref: ref, className: cls }, rest));
    return h("button", Object.assign({ ref: ref, type: "button", className: cls, "data-slot": "button" }, rest));
  });

  /* Badge */
  function Badge(p) {
    var rest = Object.assign({}, p); delete rest.variant; delete rest.className;
    return h("span", Object.assign({ "data-slot": "badge", className: cn("ui-badge", "ui-badge--" + (p.variant || "default"), p.className) }, rest));
  }

  /* Card */
  var Card = simple("div", "ui-card");
  var CardHeader = simple("div", "ui-card-header");
  var CardTitle = simple("div", "ui-card-title");
  var CardDescription = simple("div", "ui-card-description");
  var CardAction = simple("div", "ui-card-action");
  var CardContent = simple("div", "ui-card-content");
  var CardFooter = simple("div", "ui-card-footer");

  /* Inputs */
  var Input = simple("input", "ui-input");
  var Textarea = simple("textarea", "ui-textarea");
  var Label = simple("label", "ui-label");

  /* Checkbox */
  function Checkbox(p) {
    var s = useControllable(p.checked, !!p.defaultChecked, p.onCheckedChange);
    var on = s[0] === true;
    return h("button", {
      type: "button", role: "checkbox", id: p.id, "aria-checked": on, "aria-invalid": p["aria-invalid"], "aria-label": p["aria-label"],
      "data-state": on ? "checked" : "unchecked", disabled: p.disabled, className: cn("ui-checkbox", p.className),
      onClick: function () { s[1](!on); }
    }, on ? h(Icon, { name: "check" }) : null);
  }

  /* Switch */
  function Switch(p) {
    var s = useControllable(p.checked, !!p.defaultChecked, p.onCheckedChange);
    var on = s[0] === true;
    return h("button", {
      type: "button", role: "switch", id: p.id, "aria-checked": on, "aria-label": p["aria-label"],
      "data-state": on ? "checked" : "unchecked", disabled: p.disabled, className: cn("ui-switch", p.className),
      onClick: function () { s[1](!on); }
    }, h("span", { className: "ui-switch-thumb", "data-state": on ? "checked" : "unchecked" }));
  }

  /* RadioGroup */
  var RadioCtx = React.createContext(null);
  function RadioGroup(p) {
    var s = useControllable(p.value, p.defaultValue, p.onValueChange);
    return h(RadioCtx.Provider, { value: { value: s[0], set: s[1], disabled: p.disabled } },
      h("div", { role: "radiogroup", className: cn("ui-radio-group", p.className), style: p.style }, p.children));
  }
  function RadioGroupItem(p) {
    var ctx = React.useContext(RadioCtx) || {};
    var on = ctx.value === p.value;
    return h("button", {
      type: "button", role: "radio", id: p.id, "aria-checked": on, "data-state": on ? "checked" : "unchecked",
      disabled: p.disabled || ctx.disabled, className: cn("ui-radio", p.className), value: p.value,
      onClick: function () { ctx.set && ctx.set(p.value); }
    }, on ? h("span", { className: "ui-radio-dot" }) : null);
  }

  /* Select (native) */
  var Select = React.forwardRef(function (p, ref) {
    var rest = Object.assign({}, p); delete rest.className; delete rest.size; delete rest.onValueChange; delete rest.placeholder;
    var onChange = function (e) { if (p.onChange) p.onChange(e); if (p.onValueChange) p.onValueChange(e.target.value); };
    var kids = p.placeholder ? [h("option", { key: "__ph", value: "", disabled: true }, p.placeholder)].concat(React.Children.toArray(p.children)) : p.children;
    if (p.placeholder && p.value === undefined && p.defaultValue === undefined) rest.defaultValue = "";
    return h("div", { className: cn("ui-select", p.size === "sm" && "ui-select--sm", p.className) },
      h("select", Object.assign({ ref: ref }, rest, { onChange: onChange }), kids),
      h(Icon, { name: "chevronDown", className: "ui-select-icon" }));
  });

  /* Slider */
  function Slider(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
    var s = useControllable(p.value, p.defaultValue == null ? min : p.defaultValue, p.onValueChange);
    var pct = ((s[0] - min) / (max - min)) * 100;
    return h("input", {
      type: "range", min: min, max: max, step: p.step || 1, value: s[0], disabled: p.disabled, id: p.id, "aria-label": p["aria-label"],
      className: cn("ui-slider", p.className), style: Object.assign({ "--ui-pct": pct + "%" }, p.style),
      onChange: function (e) { s[1](Number(e.target.value)); }
    });
  }

  /* Toggle */
  function Toggle(p) {
    var s = useControllable(p.pressed, !!p.defaultPressed, p.onPressedChange);
    var rest = Object.assign({}, p);
    ["pressed", "defaultPressed", "onPressedChange", "variant", "size", "className"].forEach(function (k) { delete rest[k]; });
    return h("button", Object.assign({}, rest, {
      type: "button", "aria-pressed": s[0], "data-state": s[0] ? "on" : "off",
      className: cn("ui-toggle", p.variant === "outline" && "ui-toggle--outline", p.size && p.size !== "default" && "ui-toggle--size-" + p.size, p.className),
      onClick: function () { s[1](!s[0]); }
    }));
  }

  /* Tabs */
  var TabsCtx = React.createContext(null);
  function Tabs(p) {
    var s = useControllable(p.value, p.defaultValue, p.onValueChange);
    return h(TabsCtx.Provider, { value: { value: s[0], set: s[1] } }, h("div", { className: cn("ui-tabs", p.className), style: p.style }, p.children));
  }
  function TabsList(p) { return h("div", { role: "tablist", className: cn("ui-tabs-list", p.className), style: p.style }, p.children); }
  function TabsTrigger(p) {
    var ctx = React.useContext(TabsCtx); var on = ctx.value === p.value;
    return h("button", {
      type: "button", role: "tab", "aria-selected": on, "data-state": on ? "active" : "inactive", disabled: p.disabled,
      className: cn("ui-tabs-trigger", p.className), onClick: function () { ctx.set(p.value); }
    }, p.children);
  }
  function TabsContent(p) {
    var ctx = React.useContext(TabsCtx);
    if (ctx.value !== p.value) return null;
    return h("div", { role: "tabpanel", "data-state": "active", className: cn("ui-tabs-content", p.className), style: p.style }, p.children);
  }

  /* Accordion */
  var AccCtx = React.createContext(null), AccItemCtx = React.createContext(null);
  function Accordion(p) {
    var multiple = p.type === "multiple";
    var init = p.defaultValue == null ? (multiple ? [] : "") : p.defaultValue;
    var s = useControllable(p.value, init, p.onValueChange);
    var isOpen = function (v) { return multiple ? s[0].indexOf(v) >= 0 : s[0] === v; };
    var toggle = function (v) {
      if (multiple) s[1](isOpen(v) ? s[0].filter(function (x) { return x !== v; }) : s[0].concat([v]));
      else s[1](isOpen(v) ? (p.collapsible === false ? v : "") : v);
    };
    return h(AccCtx.Provider, { value: { isOpen: isOpen, toggle: toggle } }, h("div", { className: cn("ui-accordion", p.className), style: p.style }, p.children));
  }
  function AccordionItem(p) {
    var ctx = React.useContext(AccCtx); var open = ctx.isOpen(p.value);
    return h(AccItemCtx.Provider, { value: { value: p.value, open: open } },
      h("div", { className: cn("ui-accordion-item", p.className), "data-state": open ? "open" : "closed" }, p.children));
  }
  function AccordionTrigger(p) {
    var ctx = React.useContext(AccCtx), item = React.useContext(AccItemCtx);
    return h("h3", { className: "ui-accordion-header" }, h("button", {
      type: "button", "aria-expanded": item.open, "data-state": item.open ? "open" : "closed",
      className: cn("ui-accordion-trigger", p.className), onClick: function () { ctx.toggle(item.value); }
    }, p.children, h(Icon, { name: "chevronDown" })));
  }
  function AccordionContent(p) {
    var item = React.useContext(AccItemCtx);
    if (!item.open) return null;
    return h("div", { role: "region", "data-state": "open", className: "ui-accordion-content" }, h("div", { className: p.className }, p.children));
  }

  /* Alert */
  function Alert(p) {
    var rest = Object.assign({}, p); delete rest.variant; delete rest.className;
    return h("div", Object.assign({ role: "alert", className: cn("ui-alert", p.variant === "destructive" && "ui-alert--destructive", p.className) }, rest));
  }
  var AlertTitle = simple("div", "ui-alert-title");
  var AlertDescription = simple("div", "ui-alert-description");

  /* Avatar */
  var AvatarCtx = React.createContext(null);
  function Avatar(p) {
    var st = React.useState("loading");
    return h(AvatarCtx.Provider, { value: { status: st[0], setStatus: st[1] } },
      h("span", { className: cn("ui-avatar", p.size && p.size !== "default" && "ui-avatar--" + p.size, p.className), style: p.style }, p.children));
  }
  function AvatarImage(p) {
    var ctx = React.useContext(AvatarCtx);
    if (ctx.status === "error" || !p.src) return null;
    return h("img", {
      src: p.src, alt: p.alt || "", className: cn("ui-avatar-image", p.className),
      style: ctx.status === "loaded" ? null : { position: "absolute", opacity: 0 },
      onLoad: function () { ctx.setStatus("loaded"); }, onError: function () { ctx.setStatus("error"); }
    });
  }
  function AvatarFallback(p) {
    var ctx = React.useContext(AvatarCtx);
    if (ctx.status === "loaded") return null;
    return h("span", { className: cn("ui-avatar-fallback", p.className) }, p.children);
  }

  /* Separator */
  function Separator(p) {
    var o = p.orientation || "horizontal";
    return h("div", { role: p.decorative === false ? "separator" : "none", "aria-orientation": o, "data-orientation": o, className: cn("ui-separator", p.className), style: p.style });
  }

  /* Skeleton */
  var Skeleton = simple("div", "ui-skeleton");

  /* Progress */
  function Progress(p) {
    var v = p.value || 0;
    return h("div", { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": v, className: cn("ui-progress", p.className), style: p.style },
      h("div", { className: "ui-progress-indicator", style: { transform: "translateX(-" + (100 - v) + "%)" } }));
  }

  /* Table */
  function Table(p) {
    var rest = Object.assign({}, p); delete rest.className;
    return h("div", { className: "ui-table-container" }, h("table", Object.assign({ className: cn("ui-table", p.className) }, rest)));
  }
  var TableHeader = simple("thead", "ui-table-header");
  var TableBody = simple("tbody", "ui-table-body");
  var TableFooter = simple("tfoot", "ui-table-footer");
  var TableRow = simple("tr", "ui-table-row");
  var TableHead = simple("th", "ui-table-head");
  var TableCell = simple("td", "ui-table-cell");
  var TableCaption = simple("caption", "ui-table-caption");

  /* Tooltip */
  var TipCtx = React.createContext(null);
  function Tooltip(p) {
    var s = useControllable(p.open, !!p.defaultOpen, p.onOpenChange);
    return h(TipCtx.Provider, { value: { open: s[0], set: s[1] } },
      h("span", { className: "ui-tooltip", onMouseEnter: function () { s[1](true); }, onMouseLeave: function () { s[1](false); },
        onFocus: function () { s[1](true); }, onBlur: function () { s[1](false); } }, p.children));
  }
  function TooltipTrigger(p) { return h(React.Fragment, null, p.children); }
  function TooltipContent(p) {
    var ctx = React.useContext(TipCtx);
    if (!ctx.open) return null;
    return h("span", { role: "tooltip", "data-side": p.side || "top", className: cn("ui-tooltip-content", p.className) }, p.children, h("span", { className: "ui-tooltip-arrow" }));
  }

  /* Dialog */
  var DlgCtx = React.createContext(null);
  function Dialog(p) {
    var s = useControllable(p.open, !!p.defaultOpen, p.onOpenChange);
    React.useEffect(function () {
      if (!s[0]) return;
      var onKey = function (e) { if (e.key === "Escape") s[1](false); };
      document.addEventListener("keydown", onKey);
      return function () { document.removeEventListener("keydown", onKey); };
    }, [s[0]]);
    return h(DlgCtx.Provider, { value: { open: s[0], set: s[1] } }, p.children);
  }
  function DialogTrigger(p) {
    var ctx = React.useContext(DlgCtx);
    return h("span", { style: { display: "contents" }, onClick: function () { ctx.set(true); } }, p.children);
  }
  function DialogClose(p) {
    var ctx = React.useContext(DlgCtx);
    return h("span", { style: { display: "contents" }, onClick: function () { ctx.set(false); } }, p.children);
  }
  function DialogContent(p) {
    var ctx = React.useContext(DlgCtx);
    if (!ctx.open) return null;
    return h(React.Fragment, null,
      h("div", { className: "ui-dialog-overlay", "data-state": "open", onClick: function () { ctx.set(false); } }),
      h("div", { role: "dialog", "aria-modal": true, "data-state": "open", className: cn("ui-dialog-content", p.className), style: p.style },
        p.children,
        p.showCloseButton === false ? null : h("button", { type: "button", className: "ui-dialog-close", "aria-label": "Close", onClick: function () { ctx.set(false); } }, h(Icon, { name: "x" }))));
  }
  var DialogHeader = simple("div", "ui-dialog-header");
  var DialogFooter = simple("div", "ui-dialog-footer");
  var DialogTitle = simple("h2", "ui-dialog-title");
  var DialogDescription = simple("p", "ui-dialog-description");

  /* Breadcrumb */
  function Breadcrumb(p) { return h("nav", { "aria-label": "breadcrumb", className: p.className }, p.children); }
  var BreadcrumbList = simple("ol", "ui-breadcrumb-list");
  var BreadcrumbItem = simple("li", "ui-breadcrumb-item");
  var BreadcrumbLink = simple("a", "ui-breadcrumb-link");
  function BreadcrumbPage(p) { return h("span", { role: "link", "aria-disabled": true, "aria-current": "page", className: cn("ui-breadcrumb-page", p.className) }, p.children); }
  function BreadcrumbSeparator(p) {
    return h("li", { role: "presentation", "aria-hidden": true, className: cn("ui-breadcrumb-separator", p.className) }, p.children || h(Icon, { name: "chevronRight" }));
  }

  /* Kbd */
  var Kbd = simple("kbd", "ui-kbd");
  var KbdGroup = simple("span", "ui-kbd-group");

  window.ArkUI = {
    cn: cn, Icon: Icon,
    Button: Button, Badge: Badge,
    Card: Card, CardHeader: CardHeader, CardTitle: CardTitle, CardDescription: CardDescription, CardAction: CardAction, CardContent: CardContent, CardFooter: CardFooter,
    Input: Input, Textarea: Textarea, Label: Label, Checkbox: Checkbox, Switch: Switch,
    RadioGroup: RadioGroup, RadioGroupItem: RadioGroupItem, Select: Select, Slider: Slider, Toggle: Toggle,
    Tabs: Tabs, TabsList: TabsList, TabsTrigger: TabsTrigger, TabsContent: TabsContent,
    Accordion: Accordion, AccordionItem: AccordionItem, AccordionTrigger: AccordionTrigger, AccordionContent: AccordionContent,
    Alert: Alert, AlertTitle: AlertTitle, AlertDescription: AlertDescription,
    Avatar: Avatar, AvatarImage: AvatarImage, AvatarFallback: AvatarFallback,
    Separator: Separator, Skeleton: Skeleton, Progress: Progress,
    Table: Table, TableHeader: TableHeader, TableBody: TableBody, TableFooter: TableFooter, TableRow: TableRow, TableHead: TableHead, TableCell: TableCell, TableCaption: TableCaption,
    Tooltip: Tooltip, TooltipTrigger: TooltipTrigger, TooltipContent: TooltipContent,
    Dialog: Dialog, DialogTrigger: DialogTrigger, DialogClose: DialogClose, DialogContent: DialogContent, DialogHeader: DialogHeader, DialogFooter: DialogFooter, DialogTitle: DialogTitle, DialogDescription: DialogDescription,
    Breadcrumb: Breadcrumb, BreadcrumbList: BreadcrumbList, BreadcrumbItem: BreadcrumbItem, BreadcrumbLink: BreadcrumbLink, BreadcrumbPage: BreadcrumbPage, BreadcrumbSeparator: BreadcrumbSeparator,
    Kbd: Kbd, KbdGroup: KbdGroup
  };
  window.ShadcnUI = window.ArkUI; // backwards-compatible alias
})();
