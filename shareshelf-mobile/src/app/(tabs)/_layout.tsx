import { Tabs } from "expo-router";
import { Text } from "react-native";
import { theme } from "../../constants/theme";

const symbols: Record<string, string> = { index: "⌕", shares: "＋", communities: "♧", borrowings: "↔", profile: "♙" };

export default function TabLayout() {
  return (
    <Tabs screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.muted,
      tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border, height: 64, paddingTop: 7, paddingBottom: 8 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
      tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>{symbols[route.name] || "•"}</Text>
    })}>
      <Tabs.Screen name="index" options={{ title: "Keşfet" }} />
      <Tabs.Screen name="shares" options={{ title: "Paylaşım" }} />
      <Tabs.Screen name="communities" options={{ title: "Topluluk" }} />
      <Tabs.Screen name="borrowings" options={{ title: "Ödünçler" }} />
      <Tabs.Screen name="profile" options={{ title: "Profil" }} />
    </Tabs>
  );
}
