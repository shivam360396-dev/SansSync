# SansSync – A 3D Time-Loop Adventure

## Overview

**SansSync** is a third-person 3D adventure puzzle game built for Reddit using the Devvit platform.

Players explore an abandoned futuristic environment, navigate through different areas, and solve challenges while experiencing a time-loop adventure.

The game focuses on exploration, movement, puzzle-solving, and improving your performance through repeated attempts.

SansSync is designed for players who enjoy adventure games, mysterious environments, and interactive challenges. Players can access the experience directly through its Reddit community.

### What can players do?
# SansSync – A 3D Time-Loop Adventure

## Overview

**SansSync** is a third-person 3D adventure puzzle game built for Reddit using the Devvit platform.

The game takes players into an abandoned futuristic environment where they can explore a 3D world, control a character, navigate the surroundings, and experience a time-loop-inspired adventure.

SansSync is designed for players who enjoy exploration, interactive environments, and adventure-based gameplay.

### What SansSync offers

- A third-person 3D game environment.
- Keyboard-based character movement.
- An abandoned futuristic city atmosphere.
- Exploration and adventure gameplay.
- A time-loop-inspired game concept.
- Score-related game functionality.

**Platform:** SansSync runs as a Reddit Devvit application. Players access it through the associated Reddit community.

---

## Gameplay Instructions

### How to Access the Game

1. Visit the SansSync Reddit community: [r/sanssync_dev](https://www.reddit.com/r/sanssync_dev/).
2. Open the SansSync game experience.
3. Enter the game through the available game interface.
4. Use the keyboard to control your character and explore the environment.

### Keyboard Controls

| Key | Action |
|---|---|
| W | Move forward |
| S | Move backward |
| A | Move left |
| D | Move right |
| Arrow Keys | Directional movement |

Click inside the game area if keyboard input is not responding.

---

## Technology Stack

SansSync is built using:

- **Reddit Devvit:** Application platform and deployment.
- **React 19:** Frontend user interface.
- **Vite 8:** Frontend build system.
- **TypeScript 6:** Type-safe development.
- **Three.js:** 3D rendering.
- **React Three Fiber:** React integration for Three.js.
- **React Three Drei:** Additional 3D utilities.
- **Hono:** Backend routing and server-side logic.
- **Tailwind CSS 4:** Styling and layout.

---

## Project Structure

The project separates frontend and backend functionality.

- `src/client/` – Game interface and client-side functionality.
- `src/server/` – Backend routes and server-side functionality.
- `dist/client/` – Built frontend application.
- `dist/server/` – Built backend application.

The Devvit configuration defines two frontend entrypoints:

- `default` – Loads `splash.html`.
- `game` – Loads `game.html`.

The backend starts from the configured `index.cjs` entrypoint.

---

## Requirements

To develop or run the project locally, install:

- Node.js 24 or newer.
- npm.
- Git.
- A Reddit account.
- Access to the Reddit Developer Platform.
- Devvit CLI.

---

## Installation

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd sanssync
```

### 2. Install dependencies

```bash
npm install
```

### 3. Authenticate with Reddit

```bash
npm run login
```

Follow the CLI instructions to authenticate your Reddit developer account.

---

## Development

Start the Devvit playtest environment:

```bash
npm run dev
```

This runs `devvit playtest`, allowing you to test the application through Reddit.

The development workflow also uses Vite to build the frontend when source files change.

---

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the Devvit playtest environment. |
| `npm run build` | Builds the application using Vite. |
| `npm run deploy` | Runs type checks, linting, and uploads the application to Devvit. |
| `npm run launch` | Deploys and publishes the application. |
| `npm run login` | Authenticates with Reddit. |
| `npm run lint` | Checks TypeScript and TSX source files using ESLint. |
| `npm run test:types` | Runs TypeScript project checks. |
| `npm run test:unit` | Runs available unit tests. |
| `npm run prettier` | Formats project files using Prettier. |

---

## Configuration

The application configuration is defined in `devvit.json`.

### Reddit Application Configuration

- Application name: `sanssync`
- Development subreddit: `sanssync_dev`
- Frontend directory: `dist/client`
- Backend directory: `dist/server`
- Backend entrypoint: `index.cjs`

### Frontend Entrypoints

The application defines two entrypoints:

- `default`: Uses `splash.html` as the default post experience.
- `game`: Uses `game.html` as the game experience.

### Moderator Menu

The application registers the following subreddit moderator menu actions:

1. **Create a new post:** Sends a request to `/internal/menu/post-create`.
2. **Example form:** Sends a request to `/internal/menu/example-form`.

These actions are available to moderators through the configured subreddit menu.

### Form Integration

The application registers an example form endpoint:

`/internal/form/example-submit`

### Installation Trigger

The application registers an installation trigger:

`/internal/triggers/on-app-install`

These integrations are configured through the Devvit application configuration.

---

## Deployment

SansSync uses Reddit Devvit for application deployment and publishing.

### Step 1: Authenticate

```bash
npm run login
```

### Step 2: Deploy

```bash
npm run deploy
```

This command automatically:

1. Runs TypeScript checks.
2. Runs ESLint.
3. Uploads the application using `devvit upload`.

### Step 3: Publish

```bash
npm run launch
```

This command:

1. Runs the deployment workflow.
2. Publishes the application using `devvit publish`.

Follow the Devvit CLI instructions and complete the required review process.

---

## Testing and Troubleshooting

### Game does not load

- Refresh the Reddit page.
- Check your internet connection.
- Check the browser developer console for errors.

### Keyboard controls are not responding

- Click inside the game area.
- Make sure the game has focus.
- Try the WASD or arrow keys again.

### Development or deployment fails

- Verify that Node.js 24 or newer is installed.
- Run `npm install`.
- Run `npm run test:types` to identify TypeScript errors.
- Run `npm run lint` to identify linting errors.
- Check the Devvit CLI output for further details.

---

## Project Information

| Detail | Information |
|---|---|
| Project | SansSync |
| Platform | Reddit Devvit |
| Category | 3D Adventure Puzzle Game |
| Frontend | React + TypeScript |
| 3D Engine | Three.js |
| Backend | Hono |
| Community | r/sanssync_dev |
| License | BSD-3-Clause |

---

## Acknowledgements

Built using Reddit's Devvit platform and open-source technologies.

Developed as part of the Reddit Game of the Day Hackathon.
- Explore a 3D futuristic environment.
- Control a character and move through the game world.
- Navigate obstacles and explore different locations.
- Experience time-loop-inspired puzzle gameplay.
- Play through the available game environments.
- Track game scores and compete through the leaderboard, where enabled.

**Important:** SansSync runs inside Reddit through the Devvit platform. An internet connection and access to the relevant Reddit community are required.

---

## Gameplay and Controls

SansSync uses a third-person perspective.

### Keyboard Controls

| Key | Action |
|---|---|
| W | Move forward |
| S | Move backward |
| A | Move left |
| D | Move right |
| Arrow Keys | Move in the corresponding direction |

Controls may depend on the current gameplay screen and supported input options.

### How to Play

1. Open SansSync from its Reddit community.
2. Start the game.
3. Explore the available 3D environment.
4. Use the keyboard to move your character.
5. Explore the surroundings and interact with the available challenges.
6. Complete the available objectives and improve your performance.

---

## Game Features

### 1. 3D Environment
Explore a futuristic environment designed around an abandoned city atmosphere.

### 2. Third-Person Movement
Control a character using keyboard-based movement.

### 3. Adventure and Puzzle Gameplay
Explore the environment and engage with the available challenges.

### 4. Time-Loop Theme
The game is built around a time-loop adventure concept, encouraging players to explore and improve through repeated attempts.

### 5. Multiple Environments
The project includes different world environments designed to provide variety in exploration.

### 6. Score System
The game includes score-related backend functionality to support tracking player performance.

---

## Technology Stack

SansSync is developed using the following technologies:

- **Reddit Devvit:** Platform for running the game on Reddit.
- **React:** Builds the game's user interface.
- **Vite:** Handles frontend development and building.
- **TypeScript:** Provides type safety.
- **Tailwind CSS:** Handles interface styling.
- **Hono:** Handles backend routes and server-side logic.
- **Redis:** Used for supported game data storage through Devvit.

---

## Project Setup (For Developers)

### Requirements

Before setting up the project, make sure you have:

- Node.js 22
- npm
- A Reddit account
- Access to the Reddit Developer Platform
- Git (recommended)

### Installation

1. Clone the project repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   ```

2. Navigate to the project directory:

   ```bash
   cd sanssync
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Log in to Reddit through the Devvit CLI:

   ```bash
   npm run login
   ```

5. Follow the Devvit CLI instructions to connect your Reddit developer account.

---

## Development

To start working on the application, run:

```bash
npm run dev
```

This starts the development workflow for testing the application through Reddit's Devvit development environment.

Make changes to the source files and test the game using the available development workflow.

---

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the development workflow. |
| `npm run build` | Builds the frontend and backend projects. |
| `npm run deploy` | Uploads a new application version. |
| `npm run launch` | Submits the application for review and launch. |
| `npm run login` | Logs in to the Reddit developer account. |
| `npm run type-check` | Checks the project for TypeScript and code quality issues. |

---

## Configuration and Deployment

SansSync uses Reddit Devvit for deployment and hosting.

### Configuration

1. Make sure your Reddit account is connected to the developer platform.
2. Check the project's Devvit configuration.
3. Ensure the required permissions and platform settings are configured.
4. Ensure any required storage or backend configuration is available.

### Deployment

1. Open a terminal in the project directory.
2. Log in using:

   ```bash
   npm run login
   ```

3. Build the application:

   ```bash
   npm run build
   ```

4. Upload the application:

   ```bash
   npm run deploy
   ```

5. Follow the Devvit CLI instructions to submit the appropriate version for review:

   ```bash
   npm run launch
   ```

The application must satisfy Reddit's developer platform requirements before it can be approved for public availability.

---

## Troubleshooting

**The development server does not start**

- Check that Node.js 22 is installed.
- Run `npm install` again.
- Check the terminal for dependency or configuration errors.

**The game does not load**

- Refresh the Reddit page.
- Check your internet connection.
- Check the development console for errors.

**Deployment fails**

- Make sure you are logged in to the correct Reddit account.
- Run the build command and resolve any errors.
- Check the Devvit CLI output for deployment issues.

**The game does not respond to keyboard input**

- Make sure the game area is active.
- Click inside the game area and try the movement controls again.

---

## Project Information

- **Project Name:** SansSync
- **Platform:** Reddit Devvit
- **Application Type:** Interactive 3D Adventure Game
- **Development Framework:** React + TypeScript
- **Backend:** Hono
- **Community:** r/sanssync_dev

SansSync is built as part of the Reddit Game of the Day Hackathon.

---

## Acknowledgements

Thanks to Reddit and the Devvit developer community for providing the platform and tools to build interactive experiences directly within Reddit.