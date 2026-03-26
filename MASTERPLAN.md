# CogniCore Personal Assistant - Masterplan

## 1. Grand Architecture

CogniCore is a client-side React application built with Vite and TypeScript. It leverages the Google Gemini API for its AI capabilities and uses Tailwind CSS for styling. The architecture is designed to be modular and scalable, with a clear separation of concerns.

- **State Management:** Primarily managed by React Hooks (`useState`, `useCallback`) within the main `App` component. Global state is passed down through props.
- **API Interaction:** All communication with the Gemini API is centralized in a dedicated service module (`services/geminiService.ts`). This isolates API logic and makes it easy to manage and update.
- **UI Components:** The UI is broken down into small, reusable functional components located in the `components/` directory.
- **Type Safety:** TypeScript is used throughout the project to ensure type safety and improve developer experience. All shared types are defined in `types.ts`.

## 2. Component Hierarchy

The application has a clear component tree structure:

```
App
├── Sidebar
│   └── NavItem (reusable button for spaces/tools)
├── Header
│   └── (Thinking Mode Toggle)
└── Main Content Area
    ├── ChatView (for Notes, Ideas, etc.)
    │   ├── MessageBubble
    │   └── ChatInput
    ├── MediaView
    │   └── ChatInput
    ├── WebView
    │   ├── MessageBubble
    │   └── ChatInput
    └── MapsView
        ├── MessageBubble
        └── ChatInput
```

## 3. Data Models (`types.ts`)

- **`Space`**: An enum representing the different sections of the app (Notes, Media, etc.).
- **`Message`**: The core interface for all chat communications, defining the sender (`role`), content, and optional metadata like grounding `sources`, `image`, `video`, or `audioContent`.
- **`ThinkingMode`**: A type alias for `'standard'` or `'deep'`.
- **`ApiServiceError`**: A custom error class for handling API failures gracefully.
- **API Options**: Interfaces like `ImageEditOptions` and `VideoGenerateOptions` define the structure for requests to the `geminiService`.

## 4. Service Signatures (`services/geminiService.ts`)

The service module exposes a set of asynchronous functions, each responsible for a specific Gemini API interaction. All functions handle errors by throwing a consistent `ApiServiceError`.

- `getAiResponse(prompt, thinkingMode, history)`: Handles standard and deep-thinking chat completions.
- `getGroundedResponse(prompt, useMaps)`: Performs grounded searches using Google Search or Google Maps.
- `generateImage(prompt, aspectRatio)`: Generates an image using Imagen.
- `editImage({ prompt, image })`: Edits an existing image using Gemini Flash Image.
- `generateVideo({ prompt, image, aspectRatio })`: Generates a video using Veo.
- `generateSpeech(text)`: **(Upcoming)** Generates audio from text using the TTS model.
