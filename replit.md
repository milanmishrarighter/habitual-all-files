# Daily Journal & Habit Tracker

## Overview

This is a personal productivity application that combines daily journaling with flexible habit tracking. The app allows users to write daily journal entries, track custom habits with configurable values, set tracking requirements, and monitor progress through visual analytics and warnings. It's designed as a utility-focused tool that prioritizes efficiency, readability, and consistent data entry.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a **React SPA** built with Vite, featuring a component-based architecture with TypeScript. The frontend follows a **tab-based navigation pattern** with five main views:
- **Journal Entry Form** - Daily writing with date picker, emoji selector, and habit tracking
- **Data Table View** - Comprehensive display of all journal entries and habit data
- **Fines/Warnings View** - Progress monitoring and habit compliance tracking
- **Settings View** - Habit configuration and management
- **Charts View** - Visual analytics and habit statistics

**UI Framework**: Built on **shadcn/ui components** with Radix UI primitives, providing a consistent design system with dark mode support. Uses **Tailwind CSS** for styling with custom color variables and Inter font for optimal readability.

**State Management**: Uses **TanStack Query** for server state management and local React state for UI interactions. No global state management library is used, keeping complexity minimal.

### Backend Architecture
**Express.js API** with a modular route structure. Currently implements an **in-memory storage interface** through the `MemStorage` class, designed to be easily replaceable with database persistence.

**Storage Pattern**: Uses a repository-like interface (`IStorage`) that abstracts data operations, making it database-agnostic. The current implementation uses Maps for in-memory storage but is structured to support easy migration to PostgreSQL.

### Data Architecture
**Database Schema** (designed for PostgreSQL with Drizzle ORM):
- **journal_entries** - Stores daily entries with content, emoji, date, and habit values as JSONB
- **habit_definitions** - Configurable habits with possible values and flexible tracking requirements

**Flexible Habit System**: Each habit can have custom values (e.g., "Yes/No/Minimal") and multiple tracking requirements with different periods (weekly/monthly/yearly) and frequencies.

### Design System
**Utility-Focused Approach**: Emphasizes efficiency and readability over visual flair. Uses a systematic color palette with both light and dark modes, with dark mode as the default for personal productivity use.

**Component Structure**: Modular components with clear separation of concerns, example components for development/testing, and comprehensive TypeScript typing throughout.

## External Dependencies

### Core Framework & Build Tools
- **Vite** - Build tool and development server
- **React 18** - Frontend framework with TypeScript
- **Express.js** - Backend web framework

### Database & ORM
- **Drizzle ORM** - Type-safe SQL ORM with PostgreSQL support
- **@neondatabase/serverless** - Neon database connector
- **Drizzle-kit** - Database migration and schema management

### UI & Styling
- **shadcn/ui** - Component library built on Radix UI primitives
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Headless UI components for accessibility
- **Lucide React** - Icon library

### State & Data Management
- **TanStack Query** - Server state management and caching
- **React Hook Form** - Form management with validation
- **Zod** - Schema validation and type safety

### Utilities
- **date-fns** - Date manipulation and formatting
- **class-variance-authority** - Utility for component variants
- **clsx & tailwind-merge** - Conditional className utilities