# KI Trading Hub - Replit Project Guide

## Overview

This is a comprehensive AI-powered trading web application called "KI Trading Hub" built with a modern full-stack architecture. The application provides real-time market data, AI-driven stock analysis, and an interactive chat interface for trading insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server
- **Tailwind CSS** with shadcn/ui components for styling
- **React Router (Wouter)** for client-side routing
- **TanStack Query** for data fetching and caching
- **React Hook Form** with Zod validation for form handling

### Backend Architecture
- **Node.js** with Express.js for the REST API server
- **TypeScript** throughout the entire stack
- **Drizzle ORM** with PostgreSQL for database operations
- **Session-based storage** with PostgreSQL session store
- **Proxy endpoints** for external API integration

### Database Schema
The application uses PostgreSQL with the following main entities:
- **Users**: Basic user authentication and management
- **Chat Sessions**: AI chat conversation management
- **Chat Messages**: Individual messages in chat sessions
- **Stock Analyses**: Stored AI analysis results
- **User Settings**: API keys and user preferences

## Key Components

### Market Data Integration
- **Yahoo Finance API** integration for real-time stock data
- **Market indices** tracking (DAX, NASDAQ, S&P 500)
- **Top movers** (gainers/losers) functionality
- **Auto-refresh** every 60 seconds for live data

### AI Assistant
- **OpenAI GPT-4** integration for stock analysis
- **Structured analysis** with short-term/medium-term predictions
- **Buy/Hold/Sell recommendations** with confidence scoring
- **German language** responses for user interface

### Real-time Features
- **Live market data** updates every 60 seconds
- **Auto-refresh** functionality across all components
- **Status indicators** for API connectivity and data freshness

### User Interface
- **Responsive design** with mobile-first approach
- **Dark/Light mode** support via CSS variables
- **Sidebar navigation** with collapsible menu
- **Dashboard** with market overview and charts
- **Settings page** for API key management

## Data Flow

1. **Market Data**: External APIs → Backend proxy → Frontend cache → UI components
2. **AI Analysis**: User input → Backend → OpenAI API → Database storage → Frontend display
3. **Chat System**: User messages → Backend processing → AI responses → Session storage
4. **Settings**: Frontend forms → Local storage + Backend API → Database persistence

## External Dependencies

### APIs and Services
- **OpenAI API**: For AI-powered stock analysis and chat functionality
- **Yahoo Finance API**: For real-time market data and stock information
- **Neon Database**: PostgreSQL hosting service for data persistence

### Key Libraries
- **@tanstack/react-query**: Data fetching and caching
- **drizzle-orm**: Type-safe database operations
- **@radix-ui**: Accessible UI components foundation
- **chart.js**: Financial charts and data visualization
- **wouter**: Lightweight React routing

## Deployment Strategy

### Development Environment
- **Vite dev server** for frontend hot-reloading
- **tsx** for TypeScript execution in development
- **Drizzle Kit** for database migrations
- **Environment variables** for API keys and database URL

### Production Build
- **Vite build** for optimized frontend bundle
- **esbuild** for backend compilation
- **Static file serving** through Express.js
- **PostgreSQL** database with connection pooling

### Environment Configuration
- `DATABASE_URL`: PostgreSQL connection string
- `OPENAI_API_KEY`: Stored per-user in settings
- `NODE_ENV`: Development/production environment flag

### Build Scripts
- `npm run dev`: Start development servers
- `npm run build`: Create production build
- `npm run start`: Run production server
- `npm run db:push`: Apply database schema changes

The application follows a monorepo structure with shared TypeScript types and utilities, enabling type safety across the entire stack while maintaining clear separation between frontend and backend concerns.