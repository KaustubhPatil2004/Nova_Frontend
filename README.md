# NOVA - No-Code Visual Automation

NOVA is a cloud-based, low-code/no-code test automation platform for web applications. It empowers QA engineers and teams to visually author, manage, and execute automated tests without writing code. NOVA features an interactive editor, smart locator selection, and cloud streaming for browser automation—no local browser installation required.

---

## Features

- **No-Code Visual Editor:**  
  Create, edit, and repair test cases using a drag-and-drop or step-by-step interface.

- **Cloud-Based Streaming Engine:**  
  Run tests in the cloud with live browser streaming. No need to install browsers or drivers locally.

- **Smart Locator Selection:**  
  Automatically selects the best locators for UI elements, reducing flaky tests and manual maintenance.

- **Easy Test Case Management:**  
  Add, edit, and repair test cases interactively. Manage test actions, cases, and suites with intuitive UI.

- **Interactive Suggestions:**  
  Get smart suggestions for commands and locators as you build your tests.

- **No Local Setup Required:**  
  Access all features via your browser—just log in and start automating.

---

## Project Structure

- **Frontend:**  
  - Built with React, TypeScript, Vite, and MUI.
  - Visual test authoring, management, and execution.
  - Resizable panels, rich UX, and cloud streaming integration.

- **Backend:**  
  - REST API for test actions, locators, and execution.
  - Manages browser automation, data storage, and cloud streaming.

---

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm or yarn

### Installation

```bash
git clone https://github.com/your-org/nova_frontend.git
cd nova_frontend
npm install
```

### Running the Frontend

```bash
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173) (default Vite port).

---

## Usage

1. **Login to NOVA.**
2. **Create or import test actions and cases.**
3. **Use the visual editor to build and repair test steps.**
4. **Run tests in the cloud—see live browser feedback.**
5. **Export, share, and manage your test suites.**

---

## Technologies Used

- React
- TypeScript
- Vite
- Material UI (MUI)
- Cloud streaming (WebSocket integration)
- REST API

---

## Folder Structure

```
src/
  components/      # UI components (Editor, Browser, TestAction, etc.)
  pages/           # App pages (Dashboard, TestActions, TestCases, etc.)
  api/             # API calls and integrations
  types/           # TypeScript types and interfaces
  config/          # App configuration
  routes/          # Routing setup
public/
  index.html       # App entry point
```

---

## Contributing

We welcome contributions! Please open issues or submit pull requests for improvements, bug fixes, or new features.

---

## License

MIT

---

## About NOVA

NOVA stands for **No-Code Visual Automation**.  
It is designed to make test automation accessible, scalable, and reliable for modern QA teams—no coding required.

---
