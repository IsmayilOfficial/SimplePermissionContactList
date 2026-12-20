# Simple Permission Contact List (People)

A clean, lightweight contact browser ported from Android (Kotlin) to React, TypeScript, Vite, and Tailwind CSS.

**Live app:** [https://simplepermissioncontactlist.ai.studio/](https://simplepermissioncontactlist.ai.studio/)

## Screenshots

<p align="center">
  <img src="docs/images/contacts-list.png" alt="Contact list screen showing search, favourites filter, and contact cards" width="30%"/>
  <img src="docs/images/contact-details.png" alt="Contact details modal dialog" width="30%"/>
  <img src="docs/images/write-email.png" alt="Write an email screen pre-filled with recipient address" width="30%"/>
</p>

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
