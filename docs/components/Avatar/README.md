# Avatar
An image element with a fallback for representing the user.

32px circle (`sm` 24px, `lg` 40px). `AvatarImage` covers it; while loading or on error, `AvatarFallback` shows initials on `muted`.

The consumer provides the image URL and one or two initials. Stack avatars with a negative margin and a 2px `background` ring.
