# Skill: Design System Tokens (Tailwind 4)

## Description
Centralized repository for all visual variables and theme settings.

## Core Palette (Oklch)
- **Primary:** `oklch(60% 0.15 250)` (Brand Blue)
- **Surface:** `oklch(98% 0.01 250)` (Light Mode) / `oklch(15% 0.02 250)` (Dark Mode)

## Design Rules
- **Border Radius:** Use `rounded-2xl` (1rem) for tweet cards; `rounded-full` for avatars.
- **Shadows:** Use soft, multi-layered shadows: `shadow-[0_8px_30px_rgb(0,0,0,0.04)]`.
- **Spacing:** Stick to the 4px grid (rem increments of 0.25).

## Usage Example
When defining a new component, use the `@theme` block:
```css
@theme {
  --color-brand-primary: oklch(60% 0.15 250);
  --animate-tweet-in: slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}