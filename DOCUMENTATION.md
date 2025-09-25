
# Weighbridge Management System - Frontend Documentation

## 1. Project Overview

This document provides a detailed explanation of the frontend architecture, components, and workflow for the Weighbridge Management System. The application is a React-based single-page application (SPA) built with Vite, designed to monitor and manage weighbridge data for mine and port locations. It provides real-time updates, data filtering, and editing capabilities.

**Key Features:**
- Real-time dashboard with auto-refresh.
- Separate views for in-progress (Mine) and completed (Port) weighings.
- Data filtering and search.
- Manual entry and editing of weighbridge data.
- Data export to CSV and JSON.
- Notification system for user feedback.
- Responsive design with a collapsible sidebar.

## 2. Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18.x or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    ```
2.  Navigate to the project directory:
    ```bash
    cd DeliveryTrackingUI
    ```
3.  Install the dependencies:
    ```bash
    npm install
    ```

### Running the Application

-   **Development Mode:**
    ```bash
    npm run dev
    ```
    This will start the Vite development server, typically at `http://localhost:5173`.

-   **Production Build:**
    ```bash
    npm run build
    ```
    This command bundles the application for production in the `dist` directory.

-   **Linting:**
    ```bash
    npm run lint
    ```
    This will run ESLint to check for code quality and style issues.

## 3. Project Structure

```
DeliveryTrackingUI/
├── .env                # Environment variables
├── .gitignore          # Git ignore file
├── eslint.config.js    # ESLint configuration
├── index.html          # Main HTML entry point
├── package.json        # Project dependencies and scripts
├── README.md           # Project README
├── vite.config.js      # Vite configuration
├── public/             # Public assets
│   └── vite.svg
└── src/                # Source code
    ├── App.css             # Main app styles
    ├── App.jsx             # Main application component
    ├── index.css           # Global styles (Tailwind)
    ├── main.jsx            # Application entry point
    ├── assets/             # Image and font assets
    │   └── react.svg
    ├── components/         # Reusable React components
    │   ├── AddEntryForm.jsx
    │   ├── EditNetPBModal.jsx
    │   ├── ExportData.jsx
    │   ├── Header.jsx
    │   ├── MineWeighbridgeTable.jsx
    │   ├── NotificationSystem.jsx
    │   ├── PortWeighbridgeTable.jsx
    │   ├── Sidebar.jsx
    │   └── StatsCards.jsx
    ├── hooks/              # Custom React hooks
    │   ├── useAutoRefresh.js
    │   ├── useDeliveryData.js
    │   └── useNotifications.js
    └── services/           # API communication layer
        └── api.js
```

## 4. Dependencies

### Main Dependencies

-   `react`: Core library for building the user interface.
-   `react-dom`: Serves as the entry point to the DOM and for rendering React components.
-   `lucide-react`: A library of simply beautiful icons.
-   `tailwindcss`: A utility-first CSS framework for rapid UI development.

### Development Dependencies

-   `@vitejs/plugin-react`: Vite plugin for React.
-   `eslint`: For code linting and quality control.
-   `@tailwindcss/vite`: Vite plugin for Tailwind CSS.

## 5. Workflow

### Data Flow

1.  The main `App.jsx` component initializes the `useDeliveryData` hook, which is responsible for fetching and managing all weighbridge data.
2.  `useDeliveryData` calls the `fetchEvents` function, which constructs a URL with the appropriate filters (date range, matricule) and sends a request to the backend API via the `services/api.js` module.
3.  The `api.js` service handles the actual `fetch` request, processes the response, and returns the data. It is designed to handle the `ServiceResult` wrapper from the backend.
4.  The fetched data is then split into `mineData` (in-progress) and `portData` (completed) within the `useDeliveryData` hook.
5.  This data is passed down as props to the `MineWeighbridgeTable` and `PortWeighbridgeTable` components for rendering.
6.  The `useAutoRefresh` hook periodically calls the `refresh` function from `useDeliveryData` to keep the data up-to-date.

### User Interactions

-   **Navigation:** The user can switch between different views (Dashboard, Mine, Port, etc.) using the `Sidebar`. This updates the `activeMenu` state in `App.jsx`, which in turn determines which content to render.
-   **Editing Data:** Users can edit the `NETPB` value in the `MineWeighbridgeTable`. This action opens the `EditNetPBModal`, and on saving, the `updateNetPB` function from `useDeliveryData` is called to persist the change to the backend.
-   **Notifications:** The `useNotifications` hook provides functions (`showSuccess`, `showError`, etc.) to display transient notifications to the user for actions like successful updates or errors. These are rendered by the `NotificationSystem` component.

## 6. Components

### `App.jsx`

The main component that orchestrates the entire application. It manages the global state, including the active menu, sidebar visibility, and fetched data. It renders the main layout, including the `Sidebar`, `Header`, and the content for the active menu.

### `Sidebar.jsx`

A collapsible navigation sidebar. It allows users to switch between different sections of the application. The `activeMenu` state determines the highlighted item.

### `Header.jsx`

Displays the title of the current page based on the `activeMenu` state. It also shows the current date and a notification bell.

### `MineWeighbridgeTable.jsx`

Renders a table of "in-progress" weighings (where `EndTime` is null). It includes functionality to refresh the data and a button to edit the `NETPB` for each entry.

### `PortWeighbridgeTable.jsx`

Renders a table of "completed" weighings (where `EndTime` has a value). It displays historical data.

### `AddEntryForm.jsx`

A form for manually adding new weighbridge entries. It is currently enabled for the "Mine" context and disabled for the "Port".

### `EditNetPBModal.jsx`

A modal dialog that allows users to edit the `NETPB` value for a specific weighbridge entry.

### `ExportData.jsx`

Provides buttons to export the currently displayed data to either CSV or JSON format.

### `NotificationSystem.jsx`

A container for displaying notifications. It receives an array of notification objects and renders them in the top-right corner of the screen.

### `StatsCards.jsx`

Displays key performance indicators (KPIs) in a card format, such as total weights.

## 7. Hooks

### `useDeliveryData.js`

The primary custom hook for data management. It handles:
-   Fetching data from the `/api/events` endpoint.
-   Filtering data based on date range and matricule.
-   Separating data into `mineData` and `portData`.
-   Providing a `refresh` function to re-fetch data.
-   Exposing an `updateNetPB` function to update data on the backend.

### `useAutoRefresh.js`

A simple hook that takes a callback and an interval. It repeatedly calls the callback function at the specified interval, providing a mechanism for auto-refreshing data.

### `useNotifications.js`

Manages the state for notifications. It provides functions to add and remove notifications, as well as helper functions (`showSuccess`, `showError`, etc.) for common notification types.

## 8. Services

### `api.js`

This module is the single point of contact with the backend API. It abstracts away the `fetch` logic and handles the structure of the API responses.

-   **`request(endpoint, options)`:** A unified helper function for making API requests. It automatically sets JSON headers, stringifies the body, and handles potential errors and the `ServiceResult` wrapper from the backend.
-   **`fetchMatricules()`:** Fetches a list of all available matricules.
-   **`fetchMineWeighbridge()` / `fetchPortWeighbridge()`:** These functions are kept for compatibility but the main data fetching is now centralized in `useDeliveryData`.
-   **`updateMineNetPB(id, value)`:** Sends a POST request to update the `NETPB` value for a given event ID.
-   **`addMineEntry(payload)`:** Sends a POST request to create a new weighbridge entry.

## 9. Styling

The project uses **Tailwind CSS** for styling. Global styles and Tailwind's base layers are defined in `src/index.css`. Component-specific styles are applied directly in the JSX files using Tailwind's utility classes. Some additional custom styles are present in `src/App.css`.

## 10. Environment Variables

The application can be configured using a `.env` file in the project root.

-   `VITE_API_URL`: The base URL for the backend API.
    -   Example: `VITE_API_URL=https://localhost:44316/api`
-   `VITE_REFRESH_INTERVAL`: The interval (in milliseconds) for auto-refreshing the data.
    -   Example: `VITE_REFRESH_INTERVAL=30000`
