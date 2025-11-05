# 🏢 OfficeSync — Client App

A modern **Next.js + TypeScript** client application for **OfficeSync**, built with scalability, maintainability, and performance in mind.  
This project uses **pnpm**, **Tailwind CSS**, and **Redux Toolkit (RTK Query)** for an optimized developer experience.

## 🚀 Tech Stack

```

- ⚛️ **Next.js 16 (App Router)**
- 🧠 **TypeScript**
- 🎨 **Tailwind CSS**
- 🔄 **Redux Toolkit + RTK Query**
- 🧹 **ESLint + Prettier**
- ⚙️ **pnpm (Package Manager)**
```

## 🧩 Project Structure

```
officesync-client/
.
├── app
│   ├── (auth)
│   │   ├── login
│   │   │   └── page.tsx
│   │   ├── onboarding
│   │   │   └── page.tsx
│   │   ├── signup
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (secure)
│   │   ├── dashboard
│   │   │   └── page.tsx
│   │   ├── emails
│   │   │   └── page.tsx
│   │   ├── projects
│   │   │   └── page.tsx
│   │   ├── settings
│   │   │   └── page.tsx
│   │   ├── tasks
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── layout.tsx
├── components
│   ├── icons
│   │   └── MicrosoftOutlook.tsx
│   ├── layouts
│   │   ├── breadcrumb.tsx
│   │   ├── sidebar.tsx
│   │   └── topbar.tsx
│   ├── modules
│   │   ├── auth
│   │   │   └── AuthCard.tsx
│   │   ├── emails
│   │   ├── projects
│   │   ├── settings
│   │   │   └── theme-switcher.tsx
│   │   └── tasks
│   ├── shared
│   │   ├── ErrorBoundary.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── Logo.tsx
│   └── ui
│       ├── Button.tsx
│       └── Card.tsx
├── hooks
│   ├── useAuth.ts
│   └── useUser.ts
├── lib
│   ├── api
│   │   ├── authApi.ts
│   │   └── baseApi.ts
│   ├── utils
│   │   ├── auth.ts
│   │   └── helpers.ts
│   └── store.ts
├── providers
│   ├── auth-provider.tsx
│   └── theme-provider.tsx
├── public
│   └── assets
│       └── logo.svg
├── services
│   └── authService.ts
├── styles
│   ├── globals.css
│   └── theme.css
├── types
│   └── auth.d.ts
├── .DS_Store
├── .env
├── .env.local
├── .gitignore
├── eslint.config.mjs
├── middleware.ts
├── next-env.d.ts
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── postcss.config.mjs
├── prettier.config.mjs
├── README.md
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

## Getting Started

### Prerequisites

- Node.js 20 and pnpm
- Git

### Installation

```
git clone https://github.com/yourusername/officesync-client.git
cd officesync-client
pnpm install

```

##Run Development Server

Start the dev server:

```
pnpm dev
```
