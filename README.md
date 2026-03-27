[🇩🇪 Deutsch](README.de.md) | [🇬🇧 English](README.md)

# CogniCore Personal Assistant

CogniCore is a modern, all-in-one personal assistant designed to be a true extension of your mind. It captures thoughts, structures knowledge, plans work, and creates/understands media. Built with React and powered by the Google Gemini API, it offers a seamless, intelligent, and responsive user experience.

## Features

- **Conversational Interface:** A powerful chat interface to interact with the assistant for a wide range of tasks.
- **Thinking Modes:** Switch between `Standard` mode for quick tasks (Gemini Flash) and `Deep` mode for complex queries that require deeper reasoning (Gemini Pro with max thinking budget).
- **Media Studio:**
  - **Image Generation:** Create high-quality images from text prompts with various aspect ratios using Imagen 4.
  - **Image Editing:** Upload an image and use natural language to describe edits.
  - **Video Generation:** Generate short videos from text prompts or a starting image, with control over the aspect ratio.
- **Grounded Answers:**
  - **Web Search:** Get up-to-date and accurate information from the web, with responses grounded in Google Search results and including citations.
  - **Maps & Places:** Find information about places, get directions, and plan routes with answers grounded in Google Maps.
- **Robust & Responsive UI:** A clean, modern interface built with Tailwind CSS that works beautifully across all screen sizes, from mobile to desktop.
- **Error Handling:** Clear and user-friendly error messages to guide the user when things go wrong.


## Data Artifacts & Versioning

- `migrated_prompt_history/*.json` is **not required** for app runtime.
- These files are migration/debug conversation archives from development sessions.
- They are now ignored via `.gitignore` (`migrated_prompt_history/`) to avoid committing local history artifacts.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS
- **AI:** Google Gemini API (`gemini-2.5-pro`, `gemini-2.5-flash`, `imagen-4.0-generate-001`, `veo-3.1-fast-generate-preview`, etc.)

## Getting Started

### "One-Click" Setup (Windows)

The easiest way to run CogniCore locally is by using the provided batch files (Docker Desktop is required):

1.  **Prerequisite:** Install and start [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2.  **Start:** Double-click the `start.bat` file.
    *   On the first run, you will be asked for your **Gemini API Key**.
    *   The application will automatically install, start, and open in your default browser on the first free port starting at `3000`.
3.  **Stop:** Run `stop.bat` to safely stop the application containers in the background.
4.  **Reset:** Run `reset.bat` to completely remove the containers and images (e.g., for a clean reinstall).

### Manual Installation (Node.js)

If you prefer not to use Docker, you can start the project manually:

1.  **Dependencies:** Run `npm install`.
2.  **API Key:** Create a `.env` file in the root directory and add your key: `API_KEY=your_api_key_here`
3.  **Start:** Run `npm run dev`. The dev server will use the first free port starting at `3000` and print the exact URL in the terminal.

---
*This project was bootstrapped based on a detailed functional specification for a comprehensive personal assistant.*

## Filename Validation (Windows-safe paths)

To prevent Windows-incompatible paths from entering `main`, the repository includes a filename validator:

- Run manually: `npm run validate:filenames`
- CI: runs early in `.github/workflows/ci.yml` before dependency installation and build steps.

### Optional local pre-commit hook

To stop invalid paths before pushing:

1. Run `npm run setup:precommit`
2. Commit as usual (the hook executes `npm run validate:filenames`)
