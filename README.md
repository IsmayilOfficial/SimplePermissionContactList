# Simple Permission Contact List (People)

A clean, lightweight contact browser ported from Android (Kotlin) to React, TypeScript, Vite, and Tailwind CSS.

**Live app:** [https://simplepermissioncontactlist.ai.studio/](https://simplepermissioncontactlist.ai.studio/)

## Screenshots

<p align="center">
  <img src="docs/images/contacts-list.png" alt="Contact list screen showing search, favourites filter, and contact cards" width="30%"/>
  <img src="docs/images/contact-details.png" alt="Contact details modal dialog" width="30%"/>
  <img src="docs/images/write-email.png" alt="Write an email screen pre-filled with recipient address" width="30%"/>
</p>

## Languages & Tools

<p align="left">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide React" />
</p>

| Language / Tool | Where it is used |
| --- | --- |
| **TypeScript** | Used across the entire app for strict typing and logic: domain models & search (`src/domain/contact.ts`), data repositories (`src/data/`), state management (`src/state/useContactsController.ts`), UI components (`src/components/`, `src/App.tsx`), and `vite.config.ts`. Also runs type checking via `tsc --noEmit`. |
| **React 19** | Drives the UI rendering, screen switching (contacts list vs. email composer), modal dialogs (`PermissionDialog`, `ContactDetailsDialog`), and custom hook state (`useContactsController`). |
| **HTML5** | Defines the root page shell, SEO/OpenGraph metadata, and React mount point (`index.html`), plus semantic form, dialog, and `tel:`/`mailto:` anchor elements. |
| **CSS3 & Tailwind CSS v4** | Powers the glassmorphic gradient canvas (`GlassCanvas`), rounded contact cards, search bar, and responsive layout via utility classes and `src/index.css` (`@tailwindcss/vite`). |
| **Vite** | Serves the local development environment on port `3000` (`npm run dev`) and bundles the production assets (`npm run build`). |
| **Lucide React** | Provides crisp SVG icons for search, calling, emailing, starring favourites, contact details, back navigation, and the permission prompt. |
| **Browser Web APIs** | Uses `localStorage` (`src/data/favouritesRepository.ts`, `src/state/useContactsController.ts`) to persist saved favourites and permission status, plus `tel:` and `mailto:` links for device call/email handoff. |
| **Node.js & npm** | Manages project dependencies (`package.json`) and runs development, type-check, and build scripts. |

## Features

- **Permission-gated contacts access**: Prompts for contact access on first launch and handles grant/deny states cleanly.
- **Live search**: Filters contacts across names, phone numbers, and email addresses.
- **Saved favourites**: Star contacts to save them locally (`localStorage`) and toggle between all contacts and favourites.
- **Contact details**: Inspect full contact details in a modal dialog, including multi-line phone numbers and email addresses.
- **Quick call & email compose**: Launch `tel:` calls or compose an email with a pre-filled recipient and `mailto:` handoff.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
