import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Animated } from "react-native";
import { useRef } from "react";

export default function _layout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "rgba(11, 15, 47, 0.3)", // more transparent now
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
          elevation: 5, // for Android shadow
        },
        tabBarIcon: ({ focused, size, color }) => {
          const scaleAnim = useRef(new Animated.Value(focused ? 1.3 : 1)).current;
          Animated.spring(scaleAnim, {
            toValue: focused ? 1.3 : 1,
            useNativeDriver: true,
            stiffness: 200,
            damping: 15,
          }).start();

          let iconName;
          if (route.name === "index") iconName = "home";
          else if (route.name === "wallet") iconName = "wallet";
          else if (route.name === "insight") iconName = "bar-chart";
          else if (route.name === "profile") iconName = "person";

          return (
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <Ionicons
                name={iconName}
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
