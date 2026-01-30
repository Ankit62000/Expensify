import { View, Text, StyleSheet, Pressable, TextInput, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useState, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useWallet } from "../context/WalletContext";

export default function AddTransaction(): JSX.Element {
  const router = useRouter();
  const {
    addIncome,
    addExpense,
    addCustomCategory,
    customCategories,
    transactions ,  
  } = useWallet();

  const [date, setDate] = useState<Date>(new Date());
  const [type, setType] = useState<"income" | "expense">("income");
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [customCategory, setCustomCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  const amountInputRef = useRef<TextInput>(null);

  // Previous categories = only typed Other categories
  const previousCategories = customCategories;

  const handleSubmit = () => {
    const value = Number(amount);
    if (!value) {
      alert("Enter a valid amount");
      return;
    }

    if (type === "expense") {
      if (!category || category === "__placeholder") {
        alert("Select category");
        return;
      }
      if (category === "Other" && !customCategory.trim()) {
        alert("Enter category name");
        return;
      }
      if (!paymentMethod || paymentMethod === "__placeholder") {
        alert("Select payment method");
        return;
      }
    }

    const finalCategory =
      category === "Other" ? customCategory.trim() : category;

    // Save custom category if user typed Other
    if (category === "Other") {
      addCustomCategory(finalCategory);
    }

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

    // Reset all fields
    setAmount("");
    setCategory("");
    setCustomCategory("");
    setPaymentMethod("");
    setDescription("");
  };

  const markedDates = {};
 transactions.forEach(t => {
  const date = t.date.split("T")[0]; // YYYY-MM-DD

  // Circle for expense, cross for no expense
  if (t.type === "expense") {
    markedDates[date] = { symbol: "●" }; // circle
  } else {
    markedDates[date] = { symbol: "×" }; // cross
  }
});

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

        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >
          {/* AMOUNT (clickable) */}
          <Pressable onPress={() => amountInputRef.current?.focus()}>
            <Text style={styles.amount}>₹ {amount || "0"}</Text>
          </Pressable>
          <TextInput
            ref={amountInputRef}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Enter amount"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />

          {/* EXPENSE FIELDS */}
          {type === "expense" && (
            <View style={{ width: "100%", marginTop: 20 }}>
              {/* DATE */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Transaction Date</Text>
                <Pressable
                  style={styles.cardInput}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{ color: "#fff" }}>{date.toLocaleDateString()}</Text>
                </Pressable>
                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    maximumDate={new Date()}
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) setDate(selectedDate);
                    }}
                  />
                )}
              </View>

              {/* CATEGORY */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Category</Text>
                <View style={styles.dropdownCard}>
                  <Picker
                    selectedValue={category}
                    onValueChange={setCategory}
                    style={styles.picker}
                  >
                    <Picker.Item label="Select Category" value="__placeholder" />
                    {previousCategories.length > 0 && (
                      <Picker.Item label="--- Previous ---" value="__prev" enabled={false} />
                    )}
                    {previousCategories.map((cat) => (
                      <Picker.Item key={cat} label={cat} value={cat} />
                    ))}
                    <Picker.Item label="--- All Categories ---" value="__all" enabled={false} />
                    <Picker.Item label="Groceries" value="Groceries" />
                    <Picker.Item label="Apparels" value="Apparels" />
                    <Picker.Item label="Electronics" value="Electronics" />
                    <Picker.Item label="Investment" value="Investment" />
                    <Picker.Item label="Life" value="Life" />
                    <Picker.Item label="Other" value="Other" />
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
                    onValueChange={setPaymentMethod}
                    style={styles.picker}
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
                  placeholder="Enter description (Optional)"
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
});