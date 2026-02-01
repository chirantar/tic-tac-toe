# Multiplayer Tic-Tac-Toe

A real-time, two-player Tic-Tac-Toe game using pure HTML/CSS/JS and Firebase Realtime Database.

## Features
- **Real-time Synchronization**: Instant updates across browsers.
- **Room System**: Unique URLs allow distinct simultaneous games.
- **Automatic Matchmaking**: First to join is X, second is O.
- **Responsive UI**: Dark theme, mobile-friendly.

## Setup Instructions

### 1. Configure Firebase
Since this is a client-side app, you need your own Firebase project.
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new project.
3. Enable **Realtime Database** in "Test Mode" (allow read/write for everyone for simplicity, or configure rules).
   - Rules for Test Mode:
     ```json
     {
       "rules": {
         ".read": true,
         ".write": true
       }
     }
     ```
4. Register a Web App in the Project Overview.
5. Copy the `firebaseConfig` object.

### 2. Update Code
1. Open `firebase-config.js`.
2. Replace the placeholder config with your actual Firebase config keys.

## How to Run Locally
Simply open `index.html` in your browser.
- **Tip**: To test multiplayer locally, open `index.html`, copy the generated link (e.g., `...index.html?game=abc12`), and open it in a **new Incognito window** or a different browser.

## How to Deploy on GitHub Pages
1. Push this repository to GitHub.
2. Go to Repository Settings -> Pages.
3. Select `main` branch as source.
4. Your game will be live at `https://<user>.github.io/<repo>/`.

## How to Play
1. Open the game. You are assigned Player X.
2. Click "Copy" to share the link with a friend.
3. When they join, they become Player O.
4. Take turns clicking cells.
5. First to 3 in a row wins!
