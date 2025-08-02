# Overview

This is a 3D multiplayer board game application called "Bridge Building Game" built with React, Three.js, and Express. Players work in teams to build bridges from their rafts to a central island by rolling dice and strategically placing planks. The game features a retro 80s arcade aesthetic with neon colors, floating animations, and immersive 3D environments including animated oceans, rafts, islands, and player characters.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes (August 2025)

## Online Host Gameplay Fixes (August 2025)
- Fixed critical host gameplay issues in online multiplayer:
  - Added missing `/api/rooms/:roomId/roll-dice` API endpoint for dice rolling in online games
  - Corrected player name mapping and display for host players
  - Fixed TypeScript type errors in OnlineSetup component for player types
  - Enhanced real-time game state synchronization between server and clients
- Improved team progress display toggle button:
  - Now updates in real-time during online games
  - Enhanced visual design with proper team colors (Rojo, Azul, Verde, Amarillo, Púrpura, Naranja)
  - Added smooth transitions and better progress indicators
  - Shows current planks vs target distance clearly
- Host can now properly see other player names and take turns in online games
- All players receive real-time updates of game state including team progress

## Complete Online Multiplayer System Implementation (August 2025)
- Built full backend API for multiplayer room management with Express routes:
  - POST /api/rooms/create - Creates new game rooms with unique IDs
  - GET /api/rooms/list - Lists all available rooms with player counts
  - POST /api/rooms/:roomId/join - Join existing rooms
  - GET /api/rooms/:roomId - Get room details with real-time updates
  - POST /api/rooms/:roomId/start - Host-only game initiation
  - POST /api/rooms/:roomId/leave - Leave rooms with host migration
- Implemented comprehensive frontend OnlineSetup component:
  - Room browser showing all available games with detailed info
  - Real-time room updates via polling every 2 seconds
  - Host creation with live player management
  - Guest joining with dynamic room state synchronization
  - Automatic validation and error handling for all operations
- Enhanced UI system with toggle-based team progress display
- Fixed round counter logic to prevent reset issues after round 2

## UI Improvements and Bug Fixes (August 2025)
- Simplified team progress display with toggleable "📊 VER PROGRESO" button
- Reduced visual noise by hiding progress cards by default
- Fixed round counter calculation using total player count instead of team count
- Enhanced retro 80s aesthetic throughout online multiplayer interface

## Migration to Standard Replit Environment (August 2025)
- Migrated project from Replit Agent to standard Replit environment
- Fixed missing tsx dependency that was preventing server startup
- Enhanced development mode authentication:
  - Auto-activates guest mode in development environment
  - Auto-login with default "Desarrollador" user after 500ms
  - Shows "[DEV]" indicator in auth screen title
  - Bypasses all verification steps for faster development iteration
- Server now runs cleanly on port 5000 with Express serving properly
- All 3D Bridge Building Game functionality preserved and working

## Simplified Local Setup Interface (August 2025)
- Removed player type selection in LocalSetup component
- Player 1 is automatically the real user, all others are NPCs
- Simplified interface shows clear [TÚ] and [NPC] indicators
- Only allows real player to edit their name
- Enhanced user experience with informational message explaining the setup

# Previous Changes (August 2025)

## Migration to Standard Replit Environment (August 2025)
- Migrated project from Replit Agent to standard Replit environment
- Fixed missing tsx dependency that was preventing server startup
- Enhanced development mode authentication:
  - Auto-activates guest mode in development environment
  - Auto-login with default "Desarrollador" user after 500ms
  - Shows "[DEV]" indicator in auth screen title
  - Bypasses all verification steps for faster development iteration
- Server now runs cleanly on port 5000 with Express serving properly
- All 3D Bridge Building Game functionality preserved and working

# Recent Changes (August 2025)

## Team-Based Victory System Implementation
- Implemented correct victory conditions based on team count (not player count):
  - 3 teams = 6 planks to win
  - 4 teams = 8 planks to win  
  - 5 teams = 10 planks to win
  - 6 teams = 12 planks to win
- Updated gameLogic.ts getDistanceToIsland() function to use team count
- Enhanced victory screen with specific team celebration and player names
- Added dual action buttons on game completion:
  - "Jugar de Nuevo" - restart with same configuration
  - "Volver al Menú" - return to main menu (reloads app)
- Automatic plank calculation in both LocalSetup and OnlineSetup components
- Enhanced win condition logging for debugging and verification

## Authentication and Game Mode System
- Added guest mode authentication without verification requirement
- Created complete LocalSetup component for offline multiplayer configuration:
  - Minimum 3 teams and 2 players per team validation
  - Custom player name input for all participants
  - Automatic victory condition calculation based on team count
  - Full validation and error handling
- Developed OnlineSetup component for online multiplayer:
  - Host mode with room creation and player waiting system
  - Search mode for joining existing games
  - Same minimum player requirements as local mode
  - Uses authenticated username instead of custom names
  - Room code generation for game identification
- Updated Game component to handle auth → menu → setup → game flow
- Integrated both setup modes with main game execution

# Previous Changes

## Authentication and Menu Flow Redesign
- Redesigned authentication to use "La Isla" branding with Habbo Origins integration
- Created new MainMenu component with game mode selection:
  1. Modo Local - Local multiplayer games
  2. Modo en Línea - Online multiplayer with Habbo account
  3. Crear Partida Privada - Private game creation
  4. Unirse como Espectador - Spectator mode
  5. Reglas e Instrucciones - Rules and instructions
  6. Información del Equipo - Developer credits (MatePlata y .:Josefaura:.)
- Updated Game component to handle new auth → menu → game flow
- Online mode bypasses name selection and uses verified Habbo account name
- Added proper Habbo trademark attribution as permitted by fan site policy

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for the main application framework
- **Three.js ecosystem** (@react-three/fiber, @react-three/drei, @react-three/postprocessing) for 3D rendering and scene management
- **Vite** as the build tool and development server with hot module replacement
- **Tailwind CSS** with shadcn/ui component library for styling and UI components
- **Zustand** for client-side state management with subscriptions for game logic
- **Radix UI** primitives for accessible, headless UI components

## Component Structure
- **Game Setup**: Player configuration and team assignment interface
- **3D Scene Components**: Ocean, Raft, Island, Plank, and Player 3D models with animations
- **Game Logic**: Turn-based dice rolling system with win condition checking
- **UI System**: Heads-up display for game controls, progress tracking, and player information

## Backend Architecture
- **Express.js** server with TypeScript support
- **Memory-based storage** interface with extensible CRUD operations
- **RESTful API structure** with /api prefix routing
- **Development middleware** for request logging and error handling
- **Production build support** with static file serving

## Database Design
- **Drizzle ORM** configured for PostgreSQL with type-safe schema definitions
- **User schema** with username/password fields and unique constraints
- **Migration support** through drizzle-kit for schema versioning
- **Neon Database** integration via serverless connection pooling

## Game State Management
- **Zustand stores** for game state, audio controls, and player management
- **Turn-based logic** with dice rolling mechanics and plank placement
- **Team coordination** with progress tracking toward island objectives
- **Win condition detection** when teams successfully bridge to the island

## 3D Rendering Pipeline
- **Canvas-based rendering** with shadow mapping and lighting effects
- **Keyboard controls** integration for game interactions
- **Asset loading** support for GLTF models, textures, and audio files
- **Animation system** for floating objects, water effects, and player movements
- **Camera positioning** with fixed perspective optimized for gameplay visibility

# External Dependencies

## Core Framework Dependencies
- **React Three Fiber**: 3D scene graph and rendering engine
- **Vite**: Frontend build tool and development server
- **Express.js**: Backend web application framework
- **TypeScript**: Type safety across frontend and backend

## Database and ORM
- **Drizzle ORM**: Type-safe database operations and schema management
- **Neon Database**: Serverless PostgreSQL hosting via @neondatabase/serverless
- **PostgreSQL**: Primary database engine for user data persistence

## UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Headless component primitives for accessibility
- **shadcn/ui**: Pre-built component library built on Radix
- **Lucide React**: Icon library for UI elements

## Audio and Interaction
- **Audio API**: Browser-native audio for sound effects and music
- **Keyboard Controls**: drei library for input handling
- **Query Client**: TanStack React Query for server state management

## Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution for development server
- **PostCSS**: CSS processing with Tailwind integration
- **Autoprefixer**: Automatic vendor prefix handling

## 3D Graphics and Animation
- **Three.js**: Core 3D graphics library
- **React Three Drei**: Utility components for Three.js
- **React Three Postprocessing**: Visual effects and shaders
- **GLSL**: Shader language support via vite-plugin-glsl