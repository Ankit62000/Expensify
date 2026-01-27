import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

interface MenuItem {
  icon: string;
  label: string;
  premium?: boolean;
  route?: string;
}

const MENU: MenuItem[] = [
  { icon: "star-outline", label: "Get Premium", premium: true },
  { icon: "bar-chart-outline", label: "Records" },
  { icon: "card-outline", label: "Bank Sync" },
  { icon: "download-outline", label: "Imports" },
  { icon: "receipt-outline", label: "Receipts" },
  { icon: "pricetag-outline", label: "Tags" },
  { icon: "wallet-outline", label: "Cards" },
  { icon: "cash-outline", label: "Set Budget", route: "Set Budget" },
  { icon: "lock-closed-outline", label: "CVV", route: "CVV" },
  { icon: "list-outline", label: "Lists", route: "Lists" },
  { icon: "settings-outline", label: "Settings", route: "Settings" },
];

export default function CustomDrawer(): JSX.Element {
  return (
    <LinearGradient colors={["#0B0F2F", "#1A1E4F"]} style={styles.container}>
      {/* Profile */}
      <View style={styles.profile}>
        <View style={styles.profileRow}>
          <Image
            source={require('../assets/images/favicon.png')}
            style={styles.profileImage}
          />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.name}>Ankit Kumar</Text>
            <Text style={styles.sub}>Expensify</Text>
          </View>
        </View>
      </View>

      {/* Menu */}
      {MENU.map((item, index) => (
        <View key={index}>
          {/* Line ABOVE Get Premium */}
          {item.premium && <View style={styles.divider} />}

          <TouchableOpacity style={styles.item}>
            <Ionicons name={item.icon as any} size={18} color="#FACC15" />
            <Text
              style={[
                styles.label,
                item.premium && styles.premiumText,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>

          {/* Line BELOW Get Premium */}
          {item.premium && <View style={styles.divider} />}
        </View>
      ))}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  profile: {
    marginBottom: 24,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#FACC15",
  },
  name: {
    color: "#FACC15",
    fontSize: 16,
    fontWeight: "600",
  },
  sub: {
    color: "#9CA3AF",
    fontSize: 12,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
    marginHorizontal: -20,
    marginVertical: 1,
  },
  premiumText: {
    color: "#FACC15",
    fontWeight: "600",
  },
  label: {
    color: "#E5E7EB",
    marginLeft: 16,
    fontSize: 14,
  },
});