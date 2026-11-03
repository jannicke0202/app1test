import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";


import { AnimatedSplashOverlay } from "@/components/animated-icon";
import LoadingView from "@/components/LoadingView";
import { AuthProvider, useAuth } from "@/context/Authcontext";
import { MockLocationProvider } from "@/context/mockLocationContext";
import { useColorScheme } from "react-native";
import "../global.css";

SplashScreen.preventAutoHideAsync();

/**
 * Decides which screens exist based on login state.
 * Stack.Protected removes the guarded routes entirely when the guard is false,
 * so expo-router redirects automatically on login and logout.
 */
function RootNavigator() {
  const { user, isLoading } = useAuth();

  // Avoid flashing the login screen while the saved session is being restored
  if (isLoading) return <LoadingView message="Restoring session..." />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="challenge" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="auth" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <MockLocationProvider>
          <AnimatedSplashOverlay />
          <RootNavigator />
        </MockLocationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}