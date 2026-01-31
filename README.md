# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.









///claude ai code 
import React, { useRef, useState, useEffect } from "react";
import { View, Text, StyleSheet, Animated, Pressable, PanResponder, Vibration, Modal } from "react-native";
import Svg, { Circle } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useWallet } from '../context/WalletContext';

const CIRCLE_SIZE = 120;
const SQUARE_SIZE = 220;
const STROKE_WIDTH = 10;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const HOLD_DURATION = 1500; 

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  tasks: { id: string; label: string; amount: number }[];
  completedDays?: { [day: number]: boolean };
  textColor?: string;
  taskColor?: string;
};

export default function PressHoldCircularProgress({
  tasks,
  completedDays = {},
  textColor = "#000",
  taskColor = "#000"
}: Props) {
  const { addExpense } = useWallet();
  const [taskIndex, setTaskIndex] = useState(0);
  const currentTask = tasks[taskIndex];

  const [viewMode, setViewMode] = useState<"progress" | "calendar">("progress");
  const [showPopup, setShowPopup] = useState(false);
  const [renderCalendar, setRenderCalendar] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [localCompletedDays, setLocalCompletedDays] = useState<{ [day: number]: boolean }>({});

  const size = useRef(new Animated.Value(CIRCLE_SIZE)).current;
  const borderRadius = useRef(new Animated.Value(CIRCLE_SIZE / 2)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const tickScale = useRef(new Animated.Value(0)).current;
  const popupScale = useRef(new Animated.Value(0)).current;
  const calendarOpacity = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(1)).current;

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  // Load persisted completedDays
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem("COMPLETED_DAYS");
        if (saved) setLocalCompletedDays(JSON.parse(saved));
      } catch (e) {
        console.log("Failed to load saved calendar data", e);
      }
    })();
  }, []);

  const getToday = () => new Date().getDate();

  const progressPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 20 || Math.abs(gesture.dy) > 20,
      onPanResponderRelease: (_, gesture) => {
        const swipeDistance = Math.sqrt(gesture.dx ** 2 + gesture.dy ** 2);
        if (swipeDistance > 30) openCalendar();
      },
    })
  ).current;

  const calendarPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 5 || Math.abs(gesture.dy) > 5,
      onPanResponderRelease: (_, gesture) => {
        const swipeDistance = Math.sqrt(gesture.dx ** 2 + gesture.dy ** 2);
        if (swipeDistance > 20) closeCalendar();
      },
    })
  ).current;

  const openCalendar = () => {
    setViewMode("calendar");
    setRenderCalendar(true);
    Animated.parallel([
      Animated.timing(size, { toValue: SQUARE_SIZE, duration: 250, useNativeDriver: false }),
      Animated.timing(borderRadius, { toValue: 16, duration: 250, useNativeDriver: false }),
      Animated.timing(progressOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(calendarOpacity, { toValue: 1, duration: 250, delay: 100, useNativeDriver: true }),
    ]).start();
  };

  const closeCalendar = () => {
    Animated.parallel([
      Animated.timing(size, { toValue: CIRCLE_SIZE, duration: 250, useNativeDriver: false }),
      Animated.timing(borderRadius, { toValue: CIRCLE_SIZE / 2, duration: 250, useNativeDriver: false }),
      Animated.timing(calendarOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(progressOpacity, { toValue: 1, duration: 250, delay: 100, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) {
        setViewMode("progress");
        setTimeout(() => setRenderCalendar(false), 50);
      }
    });
  };

  const startProgress = () => {
    Animated.timing(progress, { toValue: 1, duration: HOLD_DURATION, useNativeDriver: false }).start(
      ({ finished }) => {
        if (finished) {
          const today = getToday();
          setIsComplete(true);
          Vibration.vibrate(100);

          tickScale.setValue(0);
          Animated.spring(tickScale, { toValue: 1, useNativeDriver: true, tension: 50, friction: 3 }).start();

          addExpense(currentTask.amount, { category: currentTask.label });

          // Update local + AsyncStorage
          const updatedDays = { ...localCompletedDays, [today]: true };
          setLocalCompletedDays(updatedDays);
          AsyncStorage.setItem("COMPLETED_DAYS", JSON.stringify(updatedDays));

          setShowPopup(true);
          popupScale.setValue(0);
          Animated.spring(popupScale, { toValue: 1, useNativeDriver: true, tension: 50, friction: 7 }).start();

          setTimeout(closePopup, 2000);
        }
      }
    );
  };

  const resetProgress = () => {
    Animated.timing(progress, { toValue: 0, duration: 200, useNativeDriver: false }).start(() => setIsComplete(false));
  };

  const closePopup = () => {
    Animated.timing(popupScale, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setShowPopup(false));
  };

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  const animatedStyle = { width: size, height: size, borderRadius };

  return (
    <>
      <Animated.View style={[styles.container, animatedStyle]}>
        {/* Ring + arrows */}
        <Animated.View {...progressPanResponder.panHandlers} style={{ opacity: progressOpacity, position: "absolute" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {/* Left arrow */}
            <Pressable onPress={() => setTaskIndex(i => (i === 0 ? tasks.length - 1 : i - 1))} style={{ padding: 10 }}>
              <Text style={{ fontSize: 22 }}>◀</Text>
            </Pressable>

            {/* Ring */}
            <Pressable onPressIn={startProgress} onPressOut={resetProgress} disabled={viewMode === "calendar"}>
              <View style={styles.svgWrapper}>
                <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
                  <Circle cx={CIRCLE_SIZE / 2} cy={CIRCLE_SIZE / 2} r={RADIUS} stroke="#E5E7EB" strokeWidth={STROKE_WIDTH} fill="none" />
                  <AnimatedCircle
                    cx={CIRCLE_SIZE / 2} cy={CIRCLE_SIZE / 2} r={RADIUS} stroke="#4F46E5"
                    strokeWidth={STROKE_WIDTH} strokeDasharray={CIRCUMFERENCE} strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round" fill="none" rotation="-90" originX={CIRCLE_SIZE/2} originY={CIRCLE_SIZE/2}
                  />
                </Svg>
                <View style={styles.center}>
                  {isComplete ? <Animated.Text style={{ transform: [{ scale: tickScale }], fontSize: 30 }}>✔️</Animated.Text> : <Text style={[styles.task, { color: taskColor }]}>{currentTask.label}</Text>}
                </View>
              </View>
            </Pressable>

            {/* Right arrow */}
            <Pressable onPress={() => setTaskIndex(i => (i === tasks.length - 1 ? 0 : i + 1))} style={{ padding: 10 }}>
              <Text style={{ fontSize: 22 }}>▶</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Calendar */}
        {renderCalendar && (
          <Animated.View {...calendarPanResponder.panHandlers} style={[styles.calendar, { opacity: calendarOpacity }]}>
            <View style={styles.week}>
              {["S","M","T","W","T","F","S"].map((d,i) => <Text key={i} style={styles.weekDay}>{d}</Text>)}
            </View>
            <View style={styles.grid}>
              {days.map(day => (
                <View key={day} style={styles.cell}>
                  <Text style={{ color: localCompletedDays[day] ? "#22C55E" : "#EF4444", fontSize: 20, fontWeight: "bold" }}>
                    {localCompletedDays[day] ? "○" : "×"}
                  </Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}
      </Animated.View>

      {/* Popup */}
      <Modal transparent visible={showPopup} animationType="none" onRequestClose={closePopup}>
        <View style={styles.popupOverlay}>
          <Animated.View style={[styles.popupContainer, { transform: [{ scale: popupScale }] }]}>
            <Text style={styles.popupEmoji}>🎉</Text>
            <Text style={styles.popupTitle}>Expense Added!</Text>
            <Text style={styles.popupMessage}>Your expense has been added successfully.</Text>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "#fff", justifyContent: "center", alignItems: "center", elevation: 6 },
  // FIX: give svgWrapper an explicit size so the SVG and center label stack perfectly
  svgWrapper: { width: CIRCLE_SIZE, height: CIRCLE_SIZE, justifyContent: "center", alignItems: "center" },
  // FIX: center now has the same explicit size so it overlays the SVG exactly
  center: { position: "absolute", width: CIRCLE_SIZE, height: CIRCLE_SIZE, justifyContent: "center", alignItems: "center" },
  task: { fontSize: 18, fontWeight: "600", textAlign: "center" },
  calendar: { width: "100%", height: "100%", padding: 12, justifyContent: "flex-start", position: "absolute" },
  week: { flexDirection: "row", justifyContent: "space-around", marginBottom: 10, paddingHorizontal: 5 },
  weekDay: { width: 24, textAlign: "center", fontWeight: "700", fontSize: 13, color: "#333" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start" },
  cell: { width: "14.28%", height: 28, justifyContent: "center", alignItems: "center", marginBottom: 4 },
  popupOverlay: { flex:1, backgroundColor:"rgba(0,0,0,0.5)", justifyContent:"center", alignItems:"center" },
  popupContainer: { backgroundColor:"#fff", borderRadius:20, padding:30, alignItems:"center", elevation:10, shadowColor:"#000", shadowOffset:{width:0,height:2}, shadowOpacity:0.25, shadowRadius:4, minWidth:250 },
  popupEmoji: { fontSize:60, marginBottom:15 },
  popupTitle: { fontSize:24, fontWeight:"bold", color:"#4F46E5", marginBottom:10 },
  popupMessage: { fontSize:16, color:"#666", marginBottom:5 },
});

//////claude ai code till here.






/////my code with each line commented

🥲🥲-------PressHoldCircularProgress.tsx- 
// React core + hooks
import React, { useRef, useState, useEffect } from "react";

// React Native UI & animation utilities
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Pressable,
  PanResponder,
  Vibration,
  Modal,
  TextInput,
} from "react-native";

// SVG for drawing circular progress
import Svg, { Circle } from "react-native-svg";

// Local persistent storage
import AsyncStorage from "@react-native-async-storage/async-storage";

// Wallet context to add expense
import { useWallet } from "../context/WalletContext";

/* ───────────────── CONSTANTS ───────────────── */

// Circle size (normal mode)
const CIRCLE_SIZE = 120;

// Size when calendar opens
const SQUARE_SIZE = 220;

// Thickness of progress ring
const STROKE_WIDTH = 10;

// Radius of circle
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;

// Circumference (used for SVG stroke animation)
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Long-press duration (1.5 sec)
const HOLD_DURATION = 1500;

// Animated SVG circle
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/* ───────────────── PROPS TYPE ───────────────── */

type Props = {
  tasks: {
    id: string;        // unique task id (used in storage)
    label: string;     // shown inside circle
    amount: number;    // default expense amount
    type: "once" | "multi"; // once per day OR multiple times
  }[];
};

/* ───────────────── COMPONENT ───────────────── */

export default function PressHoldCircularProgress({ tasks }: Props) {
  /* ───── CONTEXT ───── */
  const { addExpense } = useWallet();

  /* ───── TASK SELECTION ───── */
  const [taskIndex, setTaskIndex] = useState(0);
  const currentTask = tasks[taskIndex];

  /* ───── UI STATE ───── */
  const [viewMode, setViewMode] = useState<"progress" | "calendar">("progress");
  const [renderCalendar, setRenderCalendar] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  /* ───── COMPLETED DAYS STATE ─────
     Structure:
     {
       lunch: { 23: true },
       transport: { 23: true }
     }
  */
  const [localCompletedDays, setLocalCompletedDays] = useState<{
    [taskId: string]: { [day: number]: boolean };
  }>({});

  /* ───── AMOUNT STATE ───── */
  const [taskAmount, setTaskAmount] = useState(currentTask.amount);
  const [amountModalVisible, setAmountModalVisible] = useState(false);
  const [tempAmount, setTempAmount] = useState(String(currentTask.amount));

  /* ───── ANIMATION VALUES ───── */
  const size = useRef(new Animated.Value(CIRCLE_SIZE)).current;
  const borderRadius = useRef(new Animated.Value(CIRCLE_SIZE / 2)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const tickScale = useRef(new Animated.Value(0)).current;
  const calendarOpacity = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(1)).current;

  /* ───── UTILS ───── */
  const getToday = () => new Date().getDate();
  const lastTap = useRef(0);

  /* ───────────────── LOAD SAVED DATA ───────────────── */
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("COMPLETED_DAYS");
      if (saved) setLocalCompletedDays(JSON.parse(saved));
    })();
  }, []);

  /* Reset when switching tasks */
  useEffect(() => {
    setTaskAmount(currentTask.amount);
    setTempAmount(String(currentTask.amount));
    resetProgress();
  }, [taskIndex]);

  /* ───────────────── DOUBLE TAP → AMOUNT ───────────────── */

  const handleDoubleTap = () => {
    const now = Date.now();

    // If two taps within 350ms → double tap
    if (now - lastTap.current < 350) {
      setAmountModalVisible(true);
    }
    lastTap.current = now;
  };

  const confirmAmount = () => {
    const amt = Number(tempAmount);
    if (amt > 0) {
      setTaskAmount(amt);
      setAmountModalVisible(false);
    }
  };

  /* ───────────────── SWIPE HANDLER ───────────────── */

  const progressPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 20 || Math.abs(g.dy) > 20,
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) > 30) openCalendar();
      },
    })
  ).current;

  /* ───────────────── OPEN / CLOSE CALENDAR ───────────────── */

  const openCalendar = () => {
    setViewMode("calendar");
    setRenderCalendar(true);

    Animated.parallel([
      Animated.timing(size, {
        toValue: SQUARE_SIZE,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.timing(borderRadius, {
        toValue: 16,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.timing(progressOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(calendarOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeCalendar = () => {
    Animated.parallel([
      Animated.timing(size, {
        toValue: CIRCLE_SIZE,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.timing(borderRadius, {
        toValue: CIRCLE_SIZE / 2,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.timing(calendarOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(progressOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setViewMode("progress");
      setRenderCalendar(false);
    });
  };

  /* ───────────────── LONG PRESS LOGIC ───────────────── */

  const startProgress = () => {
    const today = getToday();

    // 🚫 Block once-per-day task if already completed
    if (
      currentTask.type === "once" &&
      localCompletedDays[currentTask.id]?.[today]
    ) {
      setIsComplete(true);
      tickScale.setValue(0);
      Animated.spring(tickScale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
      return;
    }

    // ▶ Start long-press animation
    Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_DURATION,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;

      setIsComplete(true);
      Vibration.vibrate(100);

      // ✔️ Tick animation
      tickScale.setValue(0);
      Animated.spring(tickScale, {
        toValue: 1,
        useNativeDriver: true,
      }).start();

      // 💸 Add expense
      addExpense(taskAmount, {
        category: currentTask.label,
      });

      // 📅 Save completion for once tasks
      if (currentTask.type === "once") {
        const updated = {
          ...localCompletedDays,
          [currentTask.id]: {
            ...(localCompletedDays[currentTask.id] || {}),
            [today]: true,
          },
        };
        setLocalCompletedDays(updated);
        AsyncStorage.setItem(
          "COMPLETED_DAYS",
          JSON.stringify(updated)
        );
      }
    });
  };

  const resetProgress = () => {
    progress.setValue(0);
    setIsComplete(false);
  };

  /* ───────────────── SVG PROGRESS ───────────────── */

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  /* ───────────────── UI ───────────────── */

  return (
    <>
      {/* MAIN CONTAINER */}
      <Animated.View
        style={[
          styles.container,
          { width: size, height: size, borderRadius },
        ]}
        {...progressPanResponder.panHandlers}
      >
        <Pressable
          onPressIn={startProgress}
          onPressOut={resetProgress}
          onPress={handleDoubleTap}
          disabled={viewMode === "calendar"}
        >
          {/* SVG CIRCLE */}
          <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
            <Circle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={RADIUS}
              stroke="#E5E7EB"
              strokeWidth={STROKE_WIDTH}
              fill="none"
            />

            <AnimatedCircle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={RADIUS}
              stroke="#4F46E5"
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              rotation="-90"
              originX={CIRCLE_SIZE / 2}
              originY={CIRCLE_SIZE / 2}
              fill="none"
            />
          </Svg>

          {/* CENTER CONTENT */}
          <View style={styles.center}>
            {isComplete ? (
              <Animated.Text
                style={{ transform: [{ scale: tickScale }], fontSize: 30 }}
              >
                ✔️
              </Animated.Text>
            ) : (
              <Text style={styles.task}>{currentTask.label}</Text>
            )}
          </View>
        </Pressable>
      </Animated.View>

      {/* AMOUNT MODAL */}
      <Modal transparent visible={amountModalVisible}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Enter Amount</Text>
            <TextInput
              value={tempAmount}
              onChangeText={setTempAmount}
              keyboardType="numeric"
              style={styles.input}
            />
            <Pressable onPress={confirmAmount} style={styles.btnSave}>
              <Text style={styles.btnSaveTxt}>Save</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

/* ───────────────── STYLES ───────────────── */

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  center: {
    position: "absolute",
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    justifyContent: "center",
    alignItems: "center",
  },
  task: {
    fontSize: 18,
    fontWeight: "600",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#1A1E4F",
    borderRadius: 20,
    padding: 24,
    width: 260,
    alignItems: "center",
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  input: {
    width: "100%",
    backgroundColor: "#0B0F2F",
    color: "#fff",
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
    textAlign: "center",
  },
  btnSave: {
    backgroundColor: "#4F46E5",
    borderRadius: 12,
    padding: 12,
    width: "100%",
    alignItems: "center",
  },
  btnSaveTxt: {
    color: "#fff",
    fontWeight: "700",
  },
});




///////// PressHoldCircularProgress.tsx till here





🥲🥲-------------index.tsx start ---
// ─────────────────────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────────────────────
import { Ionicons } from "@expo/vector-icons";

// ─────────────────────────────────────────────────────────────
// REACT
// ─────────────────────────────────────────────────────────────
import React from "react";

// ─────────────────────────────────────────────────────────────
// UI / DESIGN
// ─────────────────────────────────────────────────────────────
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ─────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useRouter } from "expo-router";

// ─────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────
import { COLORS } from "../../../constants/colors";

// ─────────────────────────────────────────────────────────────
// CIRCULAR PROGRESS (STATS)
// ─────────────────────────────────────────────────────────────
import CircularProgress from "react-native-circular-progress-indicator";

// ─────────────────────────────────────────────────────────────
// GLOBAL WALLET CONTEXT
// ─────────────────────────────────────────────────────────────
import { useWallet } from "../../../context/WalletContext";

// ─────────────────────────────────────────────────────────────
// CUSTOM COMPONENT (YOUR FEATURE 🔥)
// ─────────────────────────────────────────────────────────────
import PressHoldCircularProgress from "../../../components/PressHoldCircularProgress";


// ─────────────────────────────────────────────────────────────
// TASK CONFIGURATION
// This drives the entire circular task logic
// ─────────────────────────────────────────────────────────────
const TASKS = [
  {
    id: "snack",               // unique key (used in AsyncStorage)
    label: "🍪 Snack",          // shown inside ring
    amount: 50,                // default expense amount
    type: "multi",             // can be added multiple times/day
    color: "#FB923C"
  },
  {
    id: "coffee",
    label: "☕ Coffee",
    amount: 80,
    type: "multi",
    color: "#14B8A6"
  },
  {
    id: "water",
    label: "💧 Water",
    amount: 20,
    type: "multi",
    color: "#3B82F6"
  },

  // ── ONCE PER DAY TASKS ──
  {
    id: "lunch",
    label: "🍜 Lunch",
    amount: 120,
    type: "once",              // only once per day
    color: "#A855F7"
  },
  {
    id: "transport",
    label: "🚌 Transport",
    amount: 40,
    type: "once",
    color: "#EC4899"
  },
  {
    id: "fruit",
    label: "🍎 Fruit",
    amount: 30,
    type: "once",
    color: "#22C55E"
  }
];


// ─────────────────────────────────────────────────────────────
// HOME SCREEN
// ─────────────────────────────────────────────────────────────
export default function Home() {

  // Drawer navigation (hamburger menu)
  const navigation = useNavigation<any>();

  // Expo router (FAB navigation)
  const router = useRouter();

  // Global wallet state
  const { balance, transactions } = useWallet();


  // ───────────────────────────────────────────────────────────
  // CALCULATED VALUES (DERIVED STATE)
  // ───────────────────────────────────────────────────────────

  // Total income
  const totalIncome = transactions
    .filter(tx => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Total expense
  const totalExpense = transactions
    .filter(tx => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Remaining balance percentage
  const remainingPercent =
    totalIncome > 0
      ? Math.max((balance / totalIncome) * 100, 0)
      : 0;

  // Spent percentage
  const spentPercent =
    totalIncome > 0
      ? Math.min((totalExpense / totalIncome) * 100, 100)
      : 0;

  // Today's date
  const today = new Date().toDateString();

  // Today's expense
  const dailyExpense = transactions
    .filter(
      tx =>
        tx.type === "expense" &&
        new Date(tx.date).toDateString() === today
    )
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Today's spending percentage
  const dailyPercent =
    totalIncome > 0
      ? Math.min((dailyExpense / totalIncome) * 100, 100)
      : 0;


  // ───────────────────────────────────────────────────────────
  // UI
  // ───────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient
        colors={["#0B0F2F", "#1A1E4F"]}
        style={styles.container}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >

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
            <Text style={styles.balanceLabel}>
              Available Balance
            </Text>
            <Text style={styles.balanceAmount}>
              ₹{balance}
            </Text>
          </View>

          {/* STATS */}
          <View style={styles.statsRow}>

            {/* Remaining */}
            <View style={{ alignItems: "center" }}>
              <CircularProgress
                radius={40}
                value={remainingPercent}
                maxValue={100}
                activeStrokeColor="#22C55E"
                inActiveStrokeColor="#2B2F6B"
                valueSuffix="%"
                arcSweepAngle={180}
                rotation={270}
                textColor="#fff"
                fontSize={12}
              />
              <Text style={styles.statLabel}>Remaining</Text>
            </View>

            {/* Spent */}
            <View style={{ alignItems: "center" }}>
              <CircularProgress
                radius={50}
                value={spentPercent}
                maxValue={100}
                activeStrokeColor="#FB923C"
                inActiveStrokeColor="#2B2F6B"
                valueSuffix="%"
                rotation={-90}
                textColor="#fff"
                fontSize={14}
              />
              <Text style={styles.statLabel}>Spent</Text>
            </View>

            {/* Today */}
            <View style={{ alignItems: "center" }}>
              <CircularProgress
                radius={40}
                value={dailyPercent}
                maxValue={100}
                activeStrokeColor="#3B82F6"
                inActiveStrokeColor="#2B2F6B"
                valueSuffix="%"
                arcSweepAngle={180}
                rotation={270}
                textColor="#fff"
                fontSize={12}
              />
              <Text style={styles.statLabel}>Today</Text>
            </View>

          </View>

          {/* 🔥 TASK RING FEATURE */}
          <View style={{ marginVertical: 20, alignItems: "center" }}>
            <PressHoldCircularProgress tasks={TASKS} />
          </View>

          {/* TRANSACTIONS */}
          <Text style={styles.txTitle}>My transactions</Text>

          {transactions.length === 0 ? (
            <Text style={styles.emptyText}>
              No transactions yet
            </Text>
          ) : (
            transactions.map(tx => (
              <Transaction
                key={tx.id}
                title={tx.type === "expense" ? tx.category : "Income"}
                date={new Date(tx.date).toLocaleString()}
                amount={`₹${tx.amount}`}
                color={tx.type === "expense" ? "#EF4444" : "#22C55E"}
              />
            ))
          )}
        </ScrollView>

        {/* FAB */}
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


// ─────────────────────────────────────────────────────────────
// TRANSACTION CARD COMPONENT
// ─────────────────────────────────────────────────────────────
function Transaction({ title, date, amount, color }) {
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



///////index.tsx till here 



🥲🥲-------add.transaction.tsx start---
// ─────────────────────────────────────────────────────────────
// BASIC UI COMPONENTS FROM REACT NATIVE
// ─────────────────────────────────────────────────────────────
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView
} from "react-native";

// ─────────────────────────────────────────────────────────────
// BACKGROUND GRADIENT
// ─────────────────────────────────────────────────────────────
import { LinearGradient } from "expo-linear-gradient";

// ─────────────────────────────────────────────────────────────
// REACT HOOKS
// ─────────────────────────────────────────────────────────────
import { useState, useRef } from "react";

// ─────────────────────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────────────────────
import { Ionicons } from "@expo/vector-icons";

// ─────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────
import { useRouter } from "expo-router";

// ─────────────────────────────────────────────────────────────
// SAFE AREA HANDLING
// ─────────────────────────────────────────────────────────────
import { SafeAreaView } from "react-native-safe-area-context";

// ─────────────────────────────────────────────────────────────
// DROPDOWN PICKER
// ─────────────────────────────────────────────────────────────
import { Picker } from "@react-native-picker/picker";

// ─────────────────────────────────────────────────────────────
// DATE PICKER
// ─────────────────────────────────────────────────────────────
import DateTimePicker from "@react-native-community/datetimepicker";

// ─────────────────────────────────────────────────────────────
// GLOBAL WALLET CONTEXT
// ─────────────────────────────────────────────────────────────
import { useWallet } from "../context/WalletContext";


// ─────────────────────────────────────────────────────────────
// MAIN SCREEN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function AddTransaction(): JSX.Element {

  // Navigation helper (go back / move screens)
  const router = useRouter();

  // Wallet context methods & state
  const {
    addIncome,
    addExpense,
    addCustomCategory,
    customCategories,
    transactions,
  } = useWallet();

  // ───────────────────────────────────────────────────────────
  // LOCAL STATE
  // ───────────────────────────────────────────────────────────

  // Selected transaction date
  const [date, setDate] = useState<Date>(new Date());

  // Income or Expense toggle
  const [type, setType] = useState<"income" | "expense">("income");

  // Show / hide date picker
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);

  // Amount entered by user
  const [amount, setAmount] = useState<string>("");

  // Selected category (from dropdown)
  const [category, setCategory] = useState<string>("");

  // Custom category text (when "Other" selected)
  const [customCategory, setCustomCategory] = useState("");

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<string>("");

  // Optional description
  const [description, setDescription] = useState<string>("");

  // Reference to amount input (to focus programmatically)
  const amountInputRef = useRef<TextInput>(null);

  // Previously saved custom categories
  const previousCategories = customCategories;


  // ───────────────────────────────────────────────────────────
  // SUBMIT HANDLER
  // ───────────────────────────────────────────────────────────
  const handleSubmit = () => {

    // Convert amount string → number
    const value = Number(amount);

    // Validation: amount must be valid
    if (!value) {
      alert("Enter a valid amount");
      return;
    }

    // Extra validations for EXPENSE
    if (type === "expense") {

      // Category required
      if (!category || category === "__placeholder") {
        alert("Select category");
        return;
      }

      // Custom category required if "Other"
      if (category === "Other" && !customCategory.trim()) {
        alert("Enter category name");
        return;
      }

      // Payment method required
      if (!paymentMethod || paymentMethod === "__placeholder") {
        alert("Select payment method");
        return;
      }
    }

    // Decide final category name
    const finalCategory =
      category === "Other"
        ? customCategory.trim()
        : category;

    // Save custom category globally
    if (category === "Other") {
      addCustomCategory(finalCategory);
    }

    // Save transaction
    if (type === "income") {

      // Income entry
      addIncome(value, {
        date: date.toISOString(),
      });

    } else {

      // Expense entry
      addExpense(value, {
        category: finalCategory,
        paymentMethod,
        description,
        date: date.toISOString(),
      });
    }

    // Reset form
    setAmount("");
    setCategory("");
    setCustomCategory("");
    setPaymentMethod("");
    setDescription("");
  };


  // ───────────────────────────────────────────────────────────
  // MARKED DATES (used elsewhere if needed)
  // ───────────────────────────────────────────────────────────
  const markedDates: any = {};

  transactions.forEach(t => {
    const dateKey = t.date.split("T")[0];

    // Expense → circle, income → cross
    markedDates[dateKey] =
      t.type === "expense"
        ? { symbol: "●" }
        : { symbol: "×" };
  });


  // ───────────────────────────────────────────────────────────
  // UI
  // ───────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={["#0B0F2F", "#1A1E4F"]}
        style={styles.container}
      >

        {/* HEADER */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="close" size={22} color="#fff" />
          </Pressable>

          <Text style={styles.headerTitle}>
            {type === "income" ? "Add Income" : "Add Expense"}
          </Text>
        </View>

        {/* INCOME / EXPENSE TOGGLE */}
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

        {/* FORM BODY */}
        <ScrollView
          contentContainerStyle={styles.body}
          showsVerticalScrollIndicator={false}
        >

          {/* AMOUNT DISPLAY */}
          <Pressable onPress={() => amountInputRef.current?.focus()}>
            <Text style={styles.amount}>₹ {amount || "0"}</Text>
          </Pressable>

          {/* AMOUNT INPUT */}
          <TextInput
            ref={amountInputRef}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Enter amount"
            placeholderTextColor="#9CA3AF"
            style={styles.input}
          />

          {/* EXPENSE-ONLY FIELDS */}
          {type === "expense" && (
            <View style={{ width: "100%", marginTop: 20 }}>

              {/* DATE */}
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Transaction Date</Text>

                <Pressable
                  style={styles.cardInput}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{ color: "#fff" }}>
                    {date.toLocaleDateString()}
                  </Text>
                </Pressable>

                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    maximumDate={new Date()}
                    onChange={(e, selectedDate) => {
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

                    {previousCategories.map(cat => (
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

          {/* HINT */}
          <Text style={styles.hint}>
            {type === "income"
              ? "Money you received"
              : "Money you spent"}
          </Text>
        </ScrollView>

        {/* SUBMIT BUTTON */}
        <Pressable style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>
            {type === "income" ? "Add Income" : "Add Expense"}
          </Text>
        </Pressable>

      </LinearGradient>
    </SafeAreaView>
  );
}

////////add-transaction.tsx till here




🥲 🥲 //////walletContext.js starts-------


// ─────────────────────────────────────────────────────────────
// REACT CORE IMPORTS
// ─────────────────────────────────────────────────────────────
import React, {
  createContext,   // creates global context
  useContext,      // allows consuming context
  useState,        // local state
  useEffect        // lifecycle hook
} from "react";

// ─────────────────────────────────────────────────────────────
// ASYNC STORAGE (PERSIST DATA LOCALLY)
// ─────────────────────────────────────────────────────────────
import AsyncStorage from '@react-native-async-storage/async-storage';


// ─────────────────────────────────────────────────────────────
// CREATE WALLET CONTEXT
// Initially undefined → forces provider usage
// ─────────────────────────────────────────────────────────────
const WalletContext = createContext(undefined);


// ─────────────────────────────────────────────────────────────
// WALLET PROVIDER (WRAPS ENTIRE APP)
// ─────────────────────────────────────────────────────────────
export function WalletProvider({ children }) {

  // ── TOTAL BALANCE ──
  const [balance, setBalance] = useState(0);

  // ── ALL TRANSACTIONS (income + expense) ──
  const [transactions, setTransactions] = useState([]);

  // ── SAVED CARDS (optional feature) ──
  const [cards, setCards] = useState([]);

  // ── USER-CREATED CATEGORIES (from "Other") ──
  const [customCategories, setCustomCategories] = useState([]);

  // ── LAST EXPENSE (used for quick actions / suggestions) ──
  const [lastExpenseAmount, setLastExpenseAmount] = useState(0);


  // ───────────────────────────────────────────────────────────
  // LOAD DATA FROM ASYNC STORAGE ON APP START
  // ───────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {

        // Load saved transactions
        const saved = await AsyncStorage.getItem('transactions');

        if (saved) {
          const parsed = JSON.parse(saved);
          setTransactions(parsed);

          // Recalculate balance from scratch
          // This avoids corruption on app restarts
          const bal = parsed.reduce((sum, tx) =>
            tx.type === "income"
              ? sum + tx.amount
              : sum - tx.amount,
            0
          );

          setBalance(bal);
        }

        // Load last expense amount
        const lastExp = await AsyncStorage.getItem('lastExpenseAmount');
        if (lastExp) {
          setLastExpenseAmount(Number(lastExp));
        }

      } catch (e) {
        console.log("Failed to load wallet data", e);
      }
    })();
  }, []); // runs only once on app launch


  // ───────────────────────────────────────────────────────────
  // ADD INCOME FUNCTION
  // ───────────────────────────────────────────────────────────
  const addIncome = (amount, data = {}) => {

    // Create transaction object
    const newTx = {
      id: Date.now(),                 // unique id
      type: "income",
      amount,
      date: new Date().toISOString(), // default date
      ...data,                        // allows override (custom date, notes)
    };

    // Update balance
    setBalance(prev => prev + amount);

    // Update transaction list safely
    setTransactions(prev => {
      const updated = [newTx, ...prev];

      // Persist to AsyncStorage
      AsyncStorage
        .setItem('transactions', JSON.stringify(updated))
        .catch(err => console.log("Error saving transactions:", err));

      return updated;
    });
  };


  // ───────────────────────────────────────────────────────────
  // ADD EXPENSE FUNCTION
  // ───────────────────────────────────────────────────────────
  // data can include:
  // { category, paymentMethod, description, date }
  // These fields become part of transaction object
  // ───────────────────────────────────────────────────────────
  const addExpense = (amount, data = {}) => {

    // Create expense transaction
    const newTx = {
      id: Date.now(),
      type: "expense",
      amount,
      date: new Date().toISOString(),
      ...data, // category, paymentMethod, etc.
    };

    // Reduce balance
    setBalance(prev => prev - amount);

    // Save last expense amount
    setLastExpenseAmount(amount);

    // Update transaction list
    setTransactions(prev => {
      const updated = [newTx, ...prev];

      AsyncStorage
        .setItem('transactions', JSON.stringify(updated))
        .catch(err => console.log("Error saving transactions:", err));

      return updated;
    });

    // Persist last expense amount
    AsyncStorage
      .setItem('lastExpenseAmount', amount.toString())
      .catch(err => console.log("Error saving lastExpenseAmount:", err));
  };


  // ───────────────────────────────────────────────────────────
  // ADD CARD (OPTIONAL FEATURE)
  // ───────────────────────────────────────────────────────────
  const addCard = (card) => {
    setCards(prev => [
      { id: Date.now(), ...card },
      ...prev
    ]);
  };


  // ───────────────────────────────────────────────────────────
  // ADD CUSTOM CATEGORY
  // Avoids duplicates
  // ───────────────────────────────────────────────────────────
  const addCustomCategory = (category) => {
    setCustomCategories(prev => {
      if (!prev.includes(category)) {
        return [category, ...prev];
      }
      return prev;
    });
  };


  // ───────────────────────────────────────────────────────────
  // PROVIDE ALL VALUES & FUNCTIONS GLOBALLY
  // ───────────────────────────────────────────────────────────
  return (
    <WalletContext.Provider
      value={{
        balance,
        transactions,
        cards,
        customCategories,
        addIncome,
        addExpense,
        addCard,
        addCustomCategory,
        lastExpenseAmount,
        setLastExpenseAmount,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}


// ─────────────────────────────────────────────────────────────
// CUSTOM HOOK → SAFER CONTEXT ACCESS
// ─────────────────────────────────────────────────────────────
export const useWallet = () => {
  const context = useContext(WalletContext);

  // Enforces usage inside WalletProvider
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }

  return context;
};


///// walletContext.js till here