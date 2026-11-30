# Breadcrumb
Displays the path to the current resource using a hierarchy of links.

14px `muted-foreground` links that darken to `foreground` on hover; the current page is `foreground` and not a link; separators are a 14px chevron-right.

Compose `Breadcrumb` → `BreadcrumbList` → `BreadcrumbItem` (`BreadcrumbLink` or `BreadcrumbPage`) with `BreadcrumbSeparator` between items.
