"use client";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { MusicProvider } from "@/context/MusicContext";

function AuthenticatedProviders({ children }) {
  const { isAuthenticated } = useAuth();

  return (
    <NotificationProvider isAuthenticated={isAuthenticated}>
      <MusicProvider>
        {children}
      </MusicProvider>
    </NotificationProvider>
  );
}

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <AuthenticatedProviders>
        {children}
      </AuthenticatedProviders>
    </AuthProvider>
  );
}