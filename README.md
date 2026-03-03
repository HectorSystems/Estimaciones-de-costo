# Estimo Master Hub

Estimo Master Hub is a comprehensive construction project management and estimation tool designed to streamline the workflow of construction professionals. It provides a robust set of features for managing estimates, APUs (Análisis de Precios Unitarios), resources, clients, and projects.

## Features

- **Project Management**: Create and manage construction projects with detailed descriptions, timelines, and task lists.
- **Estimate Management**: Build and track detailed project estimates with ease.
- **APU & Resource Management**: Manage unit costs for materials, equipment, and personnel.
- **Client Management**: Keep track of client information and project associations.
- **AI Assistant**: Leverage AI to assist with complex calculations and project insights.
- **Import & OCR**: Advanced data import capabilities with AI-powered OCR for scanned documents.
- **Responsive Dashboard**: Real-time statistics and analytics on a modern, responsive dashboard.

## Installation

To set up the project locally, follow these steps:

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/estimo-master-hub.git
    cd estimo-master-hub
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up environment variables**:
    Create a `.env.local` file in the root directory and add your Gemini API key:
    ```env
    NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Usage Examples

### Creating a New Project

1.  Navigate to the **Projects** section from the sidebar.
2.  Click on the **New Project** button.
3.  Fill in the project name, description, and set the start and end dates.
4.  Click **Create Project** to save.

### Managing Project Tasks

1.  On a project card, click on the **Tasks** indicator (e.g., "0/3 Tasks").
2.  In the task management panel, you can add new tasks, mark them as completed, or delete them (with a confirmation dialog).
3.  The task progress bar on the project card will update automatically.

## Contribution Guidelines

We welcome contributions to Estimo Master Hub! To contribute:

1.  **Fork the repository**.
2.  **Create a new branch** for your feature or bug fix:
    ```bash
    git checkout -b feature/your-feature-name
    ```
3.  **Make your changes** and ensure they follow the project's coding standards.
4.  **Commit your changes**:
    ```bash
    git commit -m "Add your descriptive commit message"
    ```
5.  **Push to the branch**:
    ```bash
    git push origin feature/your-feature-name
    ```
6.  **Create a Pull Request** describing your changes in detail.

## License

This project is licensed under the MIT License.
