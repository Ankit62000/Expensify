import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Animated } from "react-native";

export default function _layout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "rgba(11, 15, 47, 0.3)",
          height: 70,
          paddingBottom: 10,
          paddingTop: 10,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          position: "absolute",
          borderTopWidth: 0,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        tabBarIcon: ({ focused, size, color }): JSX.Element => {
          const scaleAnim = new Animated.Value(focused ? 1.3 : 1);

          Animated.spring(scaleAnim, {
            toValue: focused ? 1.3 : 1,
            useNativeDriver: true,
            stiffness: 200,
            damping: 15,
          }).start();

          let iconName: string;
          if (route.name === "index") iconName = "home";
          else if (route.name === "wallet") iconName = "wallet";
          else if (route.name === "insight") iconName = "bar-chart";
          else iconName = "person";

          return (
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <Ionicons
                name={iconName as keyof typeof Ionicons.glyphMap}
                size={size}
                color={focused ? "#F97316" : "#9CA3AF"}
              />
            </Animated.View>
          );
        },
        tabBarActiveTintColor: "#F97316",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarLabelStyle: { fontSize: 12, marginBottom: 5, color: "#fff" },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="wallet" options={{ title: "Wallet" }} />
      <Tabs.Screen name="insight" options={{ title: "Insight" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}