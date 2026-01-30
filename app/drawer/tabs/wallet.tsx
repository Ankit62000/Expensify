import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useWallet } from "../../../context/WalletContext";

export default function Wallet() {
  const { balance, cards, addCard } = useWallet();

  const handleAddCard = () => {
    addCard({
      number: "4321 8765 2109 6543",
      name: "ANKIT",
      expiry: "12/27",
      cvv: "123",
      brand: "logo-visa",
      colors: ["#22D3EE", "#3B82F6"],
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0B0F2F" }}>
      <LinearGradient colors={["#0B0F2F", "#1A1E4F"]} style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* HEADER */}
          <View style={styles.header}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
            <Text style={styles.headerTitle}>Wallet</Text>
            <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
          </View>

          <Text style={styles.subTitle}>Cards</Text>

          {/* CARD STACK */}
          <View style={styles.cardStack}>
            {cards.length === 0 ? (
              <Text style={{ color: "#9CA3AF" }}>No cards added</Text>
            ) : (
              cards.map((card, index) => {
                const offset = index * 14;
                const scale = 1 - index * 0.05;

                return (
                  <LinearGradient
                    key={card.id}
                    colors={card.colors}
                    style={[
                      styles.card,
                      {
                        top: offset,
                        transform: [{ scale }],
                        zIndex: cards.length - index,
                      },
                    ]}
                  >
                    <Ionicons name="card" size={28} color="#fff" />

                    <Text style={styles.cardNumber}>
                      {card.number}
                    </Text>

                    <View style={styles.cardRow}>
                      <View>
                        <Text style={styles.cardLabel}>{card.name}</Text>
                        <Text style={styles.cardDate}>{card.expiry}</Text>
                      </View>

                      <Ionicons name={card.brand} size={36} color="#fff" />
                    </View>
                  </LinearGradient>
                );
              })
            )}
          </View>

          {/* BALANCE */}
          <View style={styles.balanceBox}>
            <Text style={styles.balanceDots}>•••</Text>
            <Text style={styles.balanceAmount}>
              ₹{balance.toLocaleString("en-IN")}
            </Text>
            <Text style={styles.balanceLabel}>Available Balance</Text>
          </View>

          {/* ADD CARD */}
          <View style={styles.addCard}>
            <Pressable style={styles.addBtn} onPress={handleAddCard}>
              <Ionicons name="add" size={18} color="#FACC15" />
              <Text style={styles.addText}>Add card</Text>
            </Pressable>

            <Text style={styles.addHint}>
              Add your credit / debit card
            </Text>
          </View>

        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  headerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  subTitle: {
    color: "#FACC15",
    textAlign: "center",
    marginBottom: 20,
  },

  cardStack: {
    alignItems: "center",
    marginBottom: 30,
      height: 200, // 🔥 REQUIRED

  },

  fakeCard: {
    position: "absolute",
    width: "88%",
    height: 190,
    borderRadius: 20,
    opacity: 0.9,
  },

  card: {
    position: "absolute",
    width: "90%",
    height: 200,
    borderRadius: 22,
    padding: 20,
    justifyContent: "space-between",
  },

  cardNumber: {
    color: "#fff",
    fontSize: 16,
    letterSpacing: 2,
    marginTop: 20,
  },

  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardLabel: {
    color: "#fff",
    fontWeight: "600",
  },

  cardDate: {
    color: "#E5E7EB",
    fontSize: 12,
  },

  balanceBox: {
    alignItems: "center",
    marginBottom: 30,
  },

  balanceDots: {
    color: "#FACC15",
    fontSize: 24,
  },

  balanceAmount: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
  },

  balanceLabel: {
    color: "#9CA3AF",
    marginTop: 4,
  },

  addCard: {
    backgroundColor: "#11143A",
    borderRadius: 20,
    padding: 20,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  addText: {
    color: "#FACC15",
    fontWeight: "600",
  },

  addHint: {
    color: "#9CA3AF",
    fontSize: 12,
    marginBottom: 12,
  },

  inputBox: {
    backgroundColor: "#0B0F2F",
    borderRadius: 12,
    padding: 14,
  },

  inputLabel: {
    color: "#6B7280",
  },
});
