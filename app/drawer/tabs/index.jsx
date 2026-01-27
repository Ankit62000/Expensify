import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import CircularProgress from "react-native-circular-progress-indicator";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../../constants/colors";
import { DrawerActions } from "@react-navigation/native";
import { Pressable } from "react-native";
import { useWallet } from "../../../context/WalletContext";




export default function Home() {
  const navigation = useNavigation();
  const router = useRouter();
  const COLORS_POOL = [
  "#22C55E", // green
  "#F97316", // orange
  "#3B82F6", // blue
  "#A855F7", // purple
  "#EC4899", // pink
  "#14B8A6", // teal
  "#FACC15", // yellow
  "#EF4444", // red
];

const getRandomColor = (id) => {
  const index = parseInt(id, 10) % COLORS_POOL.length;
  return COLORS_POOL[index];
};


  const { balance, transactions } = useWallet();


  return (
        <SafeAreaView style={styles.safe}>
           <LinearGradient
      colors={["#0B0F2F", "#1A1E4F"]}
      style={styles.container}
    >

      <ScrollView showsVerticalScrollIndicator={false}
       contentContainerStyle={{ paddingHorizontal: 16 }}>
        {/* HEADER */}
       <View style={styles.header}>
  <Ionicons
  name="menu"
  size={22}
  color={COLORS.text}
  onPress={() =>
    navigation.dispatch(DrawerActions.openDrawer())
  }
/>


  <Text style={styles.welcome}>Welcome</Text>
</View>


        {/* BALANCE */}
        <View style={styles.balanceBox}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>₹{balance}</Text>

        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <CircularProgress
            radius={40}
            value={13}
            maxValue={100}
            activeStrokeColor="#8B5CF6"
            inActiveStrokeColor="#2B2F6B"
            activeStrokeWidth={10}
            inActiveStrokeWidth={6}
            valueSuffix="%"
            arcSweepAngle={180}
            rotation={270}
            textColor="#fff"
            fontSize={12}
          />

          <CircularProgress
            radius={50}
            value={61}
            activeStrokeColor="#22D3EE"
            inActiveStrokeColor="#2B2F6B"
            activeStrokeWidth={14}
            inActiveStrokeWidth={6}
            valueSuffix="%"
            rotation={-90}
            textColor="#fff"
            fontSize={14}
          />

          <CircularProgress
            radius={40}
            value={26}
            activeStrokeColor="#FB923C"
            inActiveStrokeColor="#2B2F6B"
            activeStrokeWidth={10}
            inActiveStrokeWidth={6}
            valueSuffix="%"
            arcSweepAngle={180}
            rotation={270}
            textColor="#fff"
            fontSize={12}
          />
        </View>

        {/* TRANSACTIONS */}
        <Text style={styles.txTitle}>My transactions</Text>

       {transactions.length === 0 ? (
  <Text style={{ color: "#9CA3AF", textAlign: "center" }}>
    No transactions yet
  </Text>
) : (
 transactions.map(tx => (
<Transaction
  key={tx.id}
  title={tx.type === "expense" ? tx.category : "Income"}
  date={new Date(tx.date).toLocaleString()}
  amount={`${tx.type === "income" ? "+" : "-"}₹${tx.amount}`}
  color={getRandomColor(tx.id)}
/>


))

)}


      </ScrollView>

      <Pressable
  style={styles.fab}
  onPress={() => router.push("/add-transaction")}
>
  <Ionicons name="add" size={26} color="#fff" />
</Pressable>



      <StatusBar style="light" />
    </LinearGradient>
    </SafeAreaView>
  );
}

function Transaction({ title, date, amount, color }) {
  return (
    <View style={styles.card}>
      
      {/* CONTENT */}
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

      {/* RIGHT COLOR STRIP */}
      <View style={[styles.rightStrip, { backgroundColor: color }]} />
    </View>
  );
}


const styles = StyleSheet.create({
  safe: {
  flex: 1,
  backgroundColor: "#0B0F2F",
},
rightStrip: {
  width: 6,
  height: "100%",
},


container: {
  flex: 1,
},
cardSub: {
  color: "#9CA3AF",
  fontSize: 12,
  marginTop: 2,
},


header: {
  height: 48,
  justifyContent: "center",
  paddingHorizontal: 16,
},
fab: {
  position: "absolute",
  right: 20,
  bottom: 30,
  width: 56,
  height: 56,
  borderRadius: 28,
  backgroundColor: "#F97316",
  justifyContent: "center",
  alignItems: "center",
  elevation: 6,
},


welcome: {
  position: "absolute",
  alignSelf: "center",
  fontSize: 18,
  fontWeight: "600",
  color: COLORS.text,
},



  balanceBox: {
    alignItems: "center",
    marginVertical: 30,
  },

  balanceLabel: {
    color: "#FACC15",
    fontSize: 14,
  },

  balanceAmount: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    marginTop: 6,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },

  txTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#11143A",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
  },
  cardContent: {
  flex: 1,
  flexDirection: "row",
  alignItems: "center",
  padding: 18,
},


  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  iconText: {
    color: "#fff",
    fontWeight: "700",
  },

  cardTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  cardDate: {
    color: "#9CA3AF",
    fontSize: 12,
  },

  amount: {
    color: "#fff",
    fontWeight: "600",
  },
});
