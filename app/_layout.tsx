import { Stack } from "expo-router";
import { WalletProvider } from "../context/WalletContext";

export default function RootLayout(): JSX.Element {
  return (
    <WalletProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </WalletProvider>
  );
}