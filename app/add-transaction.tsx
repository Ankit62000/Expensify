import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import { useWallet } from "../context/WalletContext";

export default function AddTransaction(): JSX.Element {
  const router = useRouter();
  const { addIncome, addExpense } = useWallet();
  const [customCategory, setCustomCategory] = useState("");
  const [type, setType] = useState<"income" | "expense">("income");
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("Groceries");
  const [paymentMethod, setPaymentMethod] = useState<string>("Cash");
  const [description, setDescription] = useState<string>("");

 const handleSubmit = (): void => {
  const value = Number(amount);
  if (!value) return;

  const finalCategory = category === "Other" ? customCategory : category;

  if (type === "income") {
    addIncome(value, { date: date.toISOString() });
  } else {
    addExpense(value, {
      category: finalCategory,
      paymentMethod,
      description,
      date: date.toISOString(),
    });
  }

  // Reset fields if needed
  setAmount("");
  setDescription("");
  setCustomCategory("");
  setCategory("Groceries"); // default
}; // ✅ Only this semicolon is fine

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient colors={["#0B0F2F", "#1A1E4F"]} style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="close" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.headerTitle}>
            {type === "income" ? "Add Income" : "Add Expense"}
          </Text>
        </View>

        {/* TOGGLE */}
        <View style={styles.toggle}>
          <Pressable
            style={[styles.toggleBtn, type === "income" && styles.activeIncome]}
            onPress={() => setType("income")}
          >
            <Text style={styles.toggleText}>INCOME</Text>
          </Pressable>

          <Pressable
            style={[styles.toggleBtn, type === "expense" && styles.activeExpense]}
            onPress={() => setType("expense")}
          >
            <Text style={styles.toggleText}>EXPENSE</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {/* AMOUNT */}
          <Text style={styles.amount}>₹ {amount ? amount : "0"}</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Enter amount"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />

          {type === "expense" && (
            <View style={{ width: "100%", marginTop: 20 }}>
              {/* DATE & TIME */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Transaction Date & Time</Text>
                <Pressable style={styles.cardInput} onPress={() => setShowDatePicker(true)}>
                  <Text style={{ color: "#fff" }}>{date.toLocaleString()}</Text>
                </Pressable>
              </View>

              {/* CATEGORY */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Category</Text>
                <View style={styles.dropdownCard}>
                  <Picker
  selectedValue={category}
  onValueChange={(value) => setCategory(value)}
  style={styles.picker}
  dropdownIconColor="#000"
>
  <Picker.Item label="Groceries" value="Groceries" />
  <Picker.Item label="Apparels" value="Apparels" />
  <Picker.Item label="Electronics" value="Electronics" />
  <Picker.Item label="Investment" value="Investment" />
  <Picker.Item label="Life" value="Life" />
  <Picker.Item label="Other" value="Other" /> {/* ✅ New */}
</Picker>

{category === "Other" && (
  <TextInput
    value={customCategory}
    onChangeText={setCustomCategory}
    placeholder="Enter your category"
    placeholderTextColor="#9CA3AF"
    style={[styles.cardInput, { marginTop: 10 }]}
  />
)}
                </View>
              </View>

              {/* PAYMENT METHOD */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Payment Method</Text>
                <View style={styles.dropdownCard}>
                  <Picker
                    selectedValue={paymentMethod}
                    onValueChange={(val) => setPaymentMethod(val)}
                    style={styles.picker}
                    dropdownIconColor="#000"
                  >
                    <Picker.Item label="Cash" value="Cash" />
                    <Picker.Item label="UPI" value="UPI" />
                    <Picker.Item label="Card" value="Card" />
                    <Picker.Item label="Net Banking" value="NetBanking" />
                  </Picker>
                </View>
              </View>

              {/* DESCRIPTION */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Description</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter description"
                  placeholderTextColor="#9CA3AF"
                  multiline
                  style={[styles.cardInput, { height: 80 }]}
                />
              </View>
            </View>
          )}

          <Text style={styles.hint}>
            {type === "income" ? "Money you received" : "Money you spent"}
          </Text>
        </ScrollView>

        {/* SUBMIT */}
        <Pressable style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>
            {type === "income" ? "Add Income" : "Add Expense"}
          </Text>
        </Pressable>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { flexDirection: "row", alignItems: "center", gap: 16 },
  headerTitle: { color: "#fff", fontSize: 16, fontWeight: "600" },
  toggle: {
    flexDirection: "row",
    marginTop: 24,
    backgroundColor: "#11143A",
    borderRadius: 24,
    overflow: "hidden",
  },
  toggleBtn: { flex: 1, paddingVertical: 14, alignItems: "center" },
  activeIncome: { backgroundColor: "#22C55E" },
  activeExpense: { backgroundColor: "#F97316" },
  toggleText: { color: "#fff", fontWeight: "600" },
  body: { marginTop: 60, alignItems: "center" },
  amount: { color: "#fff", fontSize: 48, fontWeight: "700" },
  input: {
    marginTop: 20,
    width: "80%",
    paddingVertical: 12,
    textAlign: "center",
    fontSize: 20,
    color: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#9CA3AF",
  },
  card: {
    backgroundColor: "#1A1E4F",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
    width: "100%",
  },
  cardLabel: { color: "#fff", fontSize: 14, fontWeight: "600", marginBottom: 6 },
  cardInput: { backgroundColor: "#0B0F2F", color: "#fff", padding: 12, borderRadius: 12 },
  dropdownCard: { backgroundColor: "#0B0F2F", borderRadius: 12, overflow: "hidden" },
  picker: { height: 52, color: "#fff" },
  hint: { marginTop: 12, color: "#9CA3AF" },
  submitBtn: { marginTop: 40, backgroundColor: "#F97316", paddingVertical: 16, borderRadius: 20, alignItems: "center" },
  submitText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  datePickerContainer: {
    marginTop: 10,
    backgroundColor: "#1A1E4F",
    padding: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  datePickerBtn: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: "#22C55E",
    borderRadius: 8,
    width: "80%",
    alignItems: "center",
  },
});