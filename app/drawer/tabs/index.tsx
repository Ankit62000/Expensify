import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../../constants/colors";
import CircularProgress from "react-native-circular-progress-indicator";
import { useWallet } from "../../../context/WalletContext";
import PressHoldCircularProgress from "../../../components/PressHoldCircularProgress";

// ─── Task array ──────────────────────────────────────────────────────────────
// label  → shown in ring center AND becomes tx.category in the transaction log
// amount → the ₹ value logged each time user completes a long-press
// color  → the budget-progress arc colour
const TASKS = [
    { id: "Breakfast", label: "🍜 Breakfast",  amount: 120,type:"once",  color: "#A855F7" },
    
    { id: "snack",     label: "🍪 Snack",     amount: 50, type:"multi", color: "#FB923C" },
    { id: "coffee",    label: "☕ Coffee",     amount: 80, type:"multi",  color: "#14B8A6" },
    { id: "lunch",     label: "🍜 Lunch",     amount: 120,type:"once",  color: "#A855F7" },
    { id: "water",     label: "💧 Water",     amount: 20,  type:"multi", color: "#3B82F6" },
    { id: "transport", label: "🚌 Transport", amount: 40, type:"once",  color: "#EC4899" },
    { id: "fruit",     label: "🍎 Fruit",     amount: 30, type:"multi",  color: "#22C55E" },
    { id: "Dinner",     label: "🍜 Dinner",     amount: 120,type:"once",  color: "#A855F7" },
];

export default function Home() {
  const navigation = useNavigation<any>();
  const router     = useRouter();
  const { balance, transactions } = useWallet();

  // ── derived stats ──
  const totalIncome = transactions
    .filter((tx: any) => tx.type === "income")
    .reduce((sum: number, tx: any) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter((tx: any) => tx.type === "expense")
    .reduce((sum: number, tx: any) => sum + tx.amount, 0);

  const remainingPercent = totalIncome > 0 ? Math.max((balance / totalIncome) * 100, 0) : 0;
  const spentPercent     = totalIncome > 0 ? Math.min((totalExpense / totalIncome) * 100, 100) : 0;

  const today = new Date().toDateString();
  const dailyExpense = transactions
    .filter((tx: any) => tx.type === "expense" && new Date(tx.date).toDateString() === today)
    .reduce((sum: number, tx: any) => sum + tx.amount, 0);
  const dailyPercent = totalIncome > 0 ? Math.min((dailyExpense / totalIncome) * 100, 100) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={["#0B0F2F", "#1A1E4F"]} style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>

          {/* HEADER */}
          <View style={styles.header}>
            <Ionicons name="menu" size={22} color={COLORS.text}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())} />
            <Text style={styles.welcome}>Welcome</Text>
          </View>

          {/* BALANCE */}
          <View style={styles.balanceBox}>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceAmount}>₹{Math.max(balance, 0)}</Text>
          </View>

          {/* STATS */}
          <View style={styles.statsRow}>
            <View style={{ alignItems: "center" }}>
              <CircularProgress
                radius={40} value={remainingPercent} maxValue={100}
                activeStrokeColor="#22C55E" inActiveStrokeColor="#2B2F6B"
                activeStrokeWidth={10} inActiveStrokeWidth={6}
                valueSuffix="%" arcSweepAngle={180} rotation={270}
                textColor="#fff" fontSize={12}
              />
              <Text style={{ color: "#fff", marginTop: 4, fontSize: 12 }}>Remaining</Text>
            </View>

            <View style={{ alignItems: "center" }}>
              <CircularProgress
                radius={50} value={spentPercent} maxValue={100}
                activeStrokeColor="#FB923C" inActiveStrokeColor="#2B2F6B"
                activeStrokeWidth={14} inActiveStrokeWidth={6}
                valueSuffix="%" rotation={-90}
                textColor="#fff" fontSize={14}
              />
              <Text style={{ color: "#fff", marginTop: 4, fontSize: 12 }}>Spent</Text>
            </View>

            <View style={{ alignItems: "center" }}>
              <CircularProgress
                radius={40} value={dailyPercent} maxValue={100}
                activeStrokeColor="#3B82F6" inActiveStrokeColor="#2B2F6B"
                activeStrokeWidth={10} inActiveStrokeWidth={6}
                valueSuffix="%" arcSweepAngle={180} rotation={270}
                textColor="#fff" fontSize={12}
              />
              <Text style={{ color: "#fff", marginTop: 4, fontSize: 12 }}>Today</Text>
            </View>
          </View>

          {/* TASK RING */}
          <View style={{ marginVertical: 20, alignItems: "center" }}>
            <PressHoldCircularProgress tasks={TASKS} />
          </View>

          {/* TRANSACTIONS */}
          <Text style={styles.txTitle}>My transactions</Text>
          {transactions.length === 0 ? (
            <Text style={{ color: "#9CA3AF", textAlign: "center" }}>No transactions yet</Text>
          ) : (
            transactions.map((tx: any) => (
              <Transaction
                key={tx.id}
                title={tx.type === "expense" ? (tx.category ?? "Expense") : "Income"}
                date={new Date(tx.date).toLocaleString()}
                amount={tx.type === "expense" ? `-₹${tx.amount}` : `₹${tx.amount}`}
                color={tx.type === "expense" ? "#EF4444" : "#22C55E"}
              />
            ))
          )}
        </ScrollView>

        {/* FAB */}
        <Pressable style={styles.fab} onPress={() => router.push("/add-transaction")}>
          <Ionicons name="add" size={26} color="#fff" />
        </Pressable>

        <StatusBar style="light" />
      </LinearGradient>
    </SafeAreaView>
  );
}

// ─── Transaction card ───────────────────────────────────────────────────────
function Transaction({ title, date, amount, color = "#94A3B8" }: {
  title: string; date: string; amount: string; color?: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={[styles.icon, { backgroundColor: color }]}>
          <Text style={styles.iconText}>{title[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDate}>{date}</Text>
        </View>
        <Text style={styles.amount}>{amount}</Text>
      </View>
      <View style={[styles.rightStrip, { backgroundColor: color }]} />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: "#0B0F2F" },
  container:   { flex: 1 },
  rightStrip:  { width: 6, height: "100%" },
  header:      { height: 48, justifyContent: "center", paddingHorizontal: 16 },
  welcome:     { position: "absolute", alignSelf: "center", fontSize: 18, fontWeight: "600", color: COLORS.text },
  balanceBox:  { alignItems: "center", marginVertical: 30 },
  balanceLabel:{ color: "#FACC15", fontSize: 14 },
  balanceAmount:{ color: "#fff", fontSize: 28, fontWeight: "700", marginTop: 6 },
  statsRow:    { flexDirection: "row", justifyContent: "space-around", marginBottom: 30 },
  txTitle:     { color: "#fff", fontSize: 16, fontWeight: "600", marginBottom: 12 },
  card:        { flexDirection: "row", alignItems: "center", backgroundColor: "#11143A", borderRadius: 16, overflow: "hidden", marginBottom: 12 },
  cardContent: { flex: 1, flexDirection: "row", alignItems: "center", padding: 18 },
  icon:        { width: 42, height: 42, borderRadius: 21, justifyContent: "center", alignItems: "center", marginRight: 12 },
  iconText:    { color: "#fff", fontWeight: "700" },
  cardTitle:   { color: "#fff", fontSize: 14, fontWeight: "600" },
  cardDate:    { color: "#9CA3AF", fontSize: 12 },
  amount:      { color: "#fff", fontWeight: "600" },
  fab: {
    position: "absolute", right: 20, bottom: 30,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: "#F97316",
    justifyContent: "center", alignItems: "center", elevation: 6,
  },
});