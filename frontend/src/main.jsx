import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from '@clerk/clerk-react';
import "./index.css";
import App from "./App.jsx";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  console.error("Missing Clerk Publishable Key in .env. development. UI will not work.");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ClerkProvider 
      publishableKey={PUBLISHABLE_KEY || 'pk_test_placeholder'} 
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: '#FF7F50', // Vibrant coral
          colorBackground: '#FFFBE6', // Very light creamy yellow
          colorText: '#333333',
          borderRadius: '1.5rem', // Bubbly but not broken
          fontFamily: '"Nunito", "Comic Sans MS", "Chalkboard SE", sans-serif',
        },
        elements: {
          card: {
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
            border: '4px solid #FFD700', // Thinner but still fun yellow border
            borderRadius: '2rem',
          },
          formButtonPrimary: {
            backgroundColor: '#00CED1', 
            fontSize: '1rem',
            fontWeight: 'bold',
            border: '3px solid #008B8B',
            boxShadow: '0 4px 0 #008B8B',
            textTransform: 'none',
            '&:hover': {
              backgroundColor: '#20B2AA',
              transform: 'translateY(1px)',
              boxShadow: '0 2px 0 #008B8B',
            }
          },
          headerTitle: {
            color: '#FF69B4', 
            fontSize: '1.5rem', // Smaller title so it doesn't break modal
            fontFamily: '"Fredoka One", "Comic Sans MS", cursive',
          },
          headerSubtitle: {
            color: '#1E90FF', 
            fontSize: '0.9rem',
          }
        }
      }}
    >
      <App />
    </ClerkProvider>
  </StrictMode>
);
