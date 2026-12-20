# People — Simple Permission Contact List

A lightweight, permission-gated contact browser ported from native Android (Kotlin) to React, TypeScript, Vite, and Tailwind CSS.

**Live Demo:** [https://simplepermissioncontactlist.ai.studio/](https://simplepermissioncontactlist.ai.studio/)

<p align="left">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Lucide_Icons-F56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide React" />
</p>

---

## Screenshots

<p align="center">
  <img src="docs/images/contacts-list.png" alt="Contact list screen with live search, favourites toggle, and contact cards" width="30%" />
  <img src="docs/images/contact-details.png" alt="Contact details modal dialog" width="30%" />
  <img src="docs/images/write-email.png" alt="Email composition screen pre-filled with recipient address" width="30%" />
</p>

---

## Core Capabilities

- **Permission-Gated Access Flow**: Prompts for contact access on initial launch (`Allow` / `Don't allow`), displays an explicit recovery state when denied, and remembers granted access across reloads.
- **Multi-Field Live Search**: Case-insensitive filtering across contact names, phone numbers, and email addresses (`ContactSearch.filter`).
- **Favourites Persistence**: Star or unstar contacts with state persisted in `localStorage` and filter the list between all contacts and saved favourites.
- **Contact Details Modal**: Inspect full contact records, including multi-line phone numbers and email addresses, with clean empty-field fallbacks.
- **Native Action Handoff**: Initiate calls directly via `tel:` links (automatically picking the first valid phone line) or open the built-in email composer (`WriteEmailView`) that constructs a standard `mailto:` URI.

---

## Architecture & Project Structure

The codebase follows a clean layered separation adapted from the original Android MVVM architecture:

- **Domain (`src/domain/`)**: Pure TypeScript entities (`Contact`) and stateless helpers (`ContactSearch`, `getPrimaryPhone`, `getInitials`).
- **Data (`src/data/`)**: Interface-backed repositories (`ContactsRepository`, `FavouritesRepository`) decoupling contact retrieval and persistence from UI state.
- **State (`src/state/`)**: `useContactsController` hook managing permission lifecycle, loading/error/empty UI states (`ContactsMessage`), search queries, and favourite toggles.
- **Presentation (`src/components/`, `src/App.tsx`)**: Modular React components styled with Tailwind CSS utility classes over a shared glassmorphic canvas.

```text
.
├── docs/
│   └── images/                      # App screenshots referenced in documentation
├── public/                          # Static assets served directly by Vite
├── src/
│   ├── components/
│   │   ├── ContactCard.tsx          # Contact row card with Call, Email, Save, Details actions
│   │   ├── ContactDetailsDialog.tsx # Accessible modal dialog for full contact inspection
│   │   ├── GlassCanvas.tsx          # Shared gradient backdrop and responsive container
│   │   ├── PermissionDialog.tsx     # Contacts access permission prompt modal
│   │   └── WriteEmailView.tsx       # Email composer with multi-recipient mailto: handoff
│   ├── data/
│   │   ├── contactsRepository.ts    # ContactsRepository interface & SampleContactsRepository
│   │   └── favouritesRepository.ts  # FavouritesRepository interface & localStorage adapter
│   ├── domain/
│   │   └── contact.ts               # Contact model, search filter, phone & initials helpers
│   ├── state/
│   │   └── useContactsController.ts # Centralized UI state, filtering, and permission flow
│   ├── App.tsx                      # Root view orchestrating list, dialogs, and email view
│   ├── index.css                    # Tailwind CSS v4 entry and base typography rules
│   └── main.tsx                     # React 19 DOM mount entry point
├── index.html                       # Document shell and OpenGraph metadata
├── package.json                     # Dependencies and npm scripts
├── tsconfig.json                    # Strict TypeScript compiler configuration
└── vite.config.ts                   # Vite server (0.0.0.0:3000) and plugin setup
```

---

## Tech Stack & Tooling

| Language / Tool | Role in Project |
| --- | --- |
| **TypeScript 5.7** | Enforces strict static typing across domain logic, repository contracts, state hooks, React components, and `vite.config.ts`. |
| **React 19** | Renders declarative UI views, accessible dialogs, and hooks-based state transitions (`useContactsController`). |
| **HTML5** | Structures `index.html` metadata/mount container and semantic interactive elements (`dialog`, form inputs, `tel:`/`mailto:` anchors). |
| **CSS3 & Tailwind CSS v4** | Implements the glassmorphic card aesthetic, gradient surfaces, and responsive spacing via `@tailwindcss/vite` and `src/index.css`. |
| **Vite 6** | Powers fast HMR-free local serving on port `3000` (`npm run dev`) and optimized static bundling into `dist/` (`npm run build`). |
| **Lucide React** | Supplies crisp vector icons for search, phone, mail, favourites, details, navigation, and permission prompts. |
| **Browser Web APIs** | Uses `localStorage` for persisting favourites and permission status, plus `tel:` and `mailto:` URI schemes for OS app handoff. |
| **Node.js & npm** | Executes dependency management, TypeScript linting (`tsc --noEmit`), and production builds. |

---

## Getting Started

### Prerequisites

- **Node.js** `22.x` or later
- **npm** `10.x` or later

### Local Development

```bash
npm install
npm run dev
```

The development server binds to `0.0.0.0:3000`. Open `http://localhost:3000` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on host `0.0.0.0` and port `3000`. |
| `npm run lint` | Runs strict TypeScript type checking (`tsc --noEmit`) without emitting artifacts. |
| `npm run build` | Type-checks the project and builds the production bundle into `dist/`. |

---

## Persistence & Platform Notes

- **Local Storage Keys**:
  - `people_preferences.favourite_contact_ids` — JSON array of starred contact IDs.
  - `people_preferences.contacts_permission_granted` — Tracks whether contacts access has been granted.
- **Contacts Data Source**: Because standard web browsers do not expose Android's `ContactsContract` provider, granting access loads an in-memory sorted sample dataset via `SampleContactsRepository` (including multi-line and missing-field edge cases). The `ContactsRepository` interface can be swapped for an API-backed implementation without modifying UI or state code.
