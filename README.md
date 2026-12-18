# Crochet Buddy

Crochet Buddy is a personal crochet pattern editor and progress tracker
built with Vanilla JavaScript.

## Features

- Create, edit, delete and search crochet projects.
- Save original patterns and personal modifications.
- Manage pattern rows and instructions.
- Track stitches, repeats and row completion.
- Load predefined pattern templates.
- Calculate estimated stitches and rows based on gauge.
- Automatically save projects and progress.
- Switch between light and dark themes.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript (ES Modules)
- LocalStorage, SessionStorage and Cookies
- JSON and Fetch API

## Development Tools

- Node.js and npm
- Jest
- Prettier
- ESLint
- Husky
- lint-staged
- Git

## Installation

Install development dependencies:

```bash
npm install
```

Run the application using WebStorm's built-in HTTP server or:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser.

## Available Commands

| Command              | Description             |
| -------------------- | ----------------------- |
| npm test             | Run unit tests          |
| npm run lint         | Analyze JavaScript code |
| npm run format       | Format project files    |
| npm run format:check | Check code formatting   |

## Data Storage

Projects and progress are stored in LocalStorage.
SessionStorage is used to remember the selected project and active view.
Cookies are used to remember the selected theme.

The application does not require a backend or an external database.

## Author

Ani Chichinadze
