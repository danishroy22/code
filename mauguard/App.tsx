import { Slot } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Suppress network error warnings
const originalError = console.error;
console.error = (...args: any[]) => {
  const errorString = args[0]?.toString?.() || String(args[0]);
  if (errorString?.includes?.('Network request failed') || 
      errorString?.includes?.('TypeError: Network request failed')) {
    return; // Silently skip network errors
  }
  originalError(...args);
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Slot />
    </GestureHandlerRootView>
  );
}
