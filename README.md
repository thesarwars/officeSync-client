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
├── .next/ # Next.js build output
├── public/ # Public assets
├── src/
│ ├── app/ # Next.js App Router pages & layouts
│ │ ├── layout.tsx # Root layout
│ │ ├── page.tsx # Default landing page
│ │ └── globals.css # Global styles
│ ├── components/ # Reusable UI components
│ ├── Provider/ # Global provider setup (e.g., Redux)
│ ├── redux/ # Redux store & slices
│ ├── services/ # RTK Query API services
│ ├── types/ # Global TypeScript types
│ └── utils/ # Helper functions
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
└── postcss.config.mjs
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
