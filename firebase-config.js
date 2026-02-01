// Firebase Configuration
// REPLACE the values below with your own project key from the Firebase Console:
// Project Settings -> General -> "Your apps" section -> SDK setup and configuration (CDN)

const firebaseConfig = {
  apiKey: "AIzaSyCAdN6pdeg8bFeHCrRPxQlQ7zKFdoCv5CY",
  authDomain: "tic-tac-toe-5dd7e.firebaseapp.com",
  databaseURL: "https://tic-tac-toe-5dd7e-default-rtdb.firebaseio.com",
  projectId: "tic-tac-toe-5dd7e",
  storageBucket: "tic-tac-toe-5dd7e.firebasestorage.app",
  messagingSenderId: "538961670643",
  appId: "1:538961670643:web:ef1ba07ed57b46a582e286"
};

// Expose checks for empty config
function isConfigured() {
  return firebaseConfig.apiKey !== "API_KEY";
}
