import React, { useRef, useState, useEffect } from "react";
import { View, Text, StyleSheet, Animated, Pressable, PanResponder, Vibration, Modal,TextInput } from "react-native";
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
  const [taskAmount, setTaskAmount] = useState<number>(currentTask.amount); // default to task.amount
const [amountModalVisible, setAmountModalVisible] = useState(false);
const [tempAmount, setTempAmount] = useState<string>(String(currentTask.amount));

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
  const lastTap = useRef(0);

const handleDoubleTap = () => {
  const now = Date.now();
  if (now - lastTap.current < 350) {   // double tap detected
    setTempAmount(String(taskAmount));  // prefill with current amount
    setAmountModalVisible(true);
  }
  lastTap.current = now;
};

const confirmAmount = () => {
  const amt = parseFloat(tempAmount);
  if (!isNaN(amt) && amt > 0) {
    setTaskAmount(amt);
    setAmountModalVisible(false);
  } else {
    alert("Enter a valid amount");
  }
};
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

          addExpense(taskAmount, { category: currentTask.label });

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
            <Pressable onPressIn={startProgress} onPressOut={resetProgress}   onPress={handleDoubleTap}
                disabled={viewMode === "calendar"}>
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


<Modal transparent animationType="fade" visible={amountModalVisible}>
  <View style={styles.overlay}>
    <View style={styles.modal}>
      <Text style={styles.modalTitle}>Enter Amount</Text>
      <TextInput
        value={tempAmount}
        onChangeText={setTempAmount}
        keyboardType="numeric"
        style={styles.input}
        autoFocus
      />
      <Pressable onPress={confirmAmount} style={styles.btnSave}>
        <Text style={styles.btnSaveTxt}>Save</Text>
      </Pressable>
      <Pressable onPress={() => setAmountModalVisible(false)} style={styles.btnCancel}>
        <Text style={styles.btnCancelTxt}>Cancel</Text>
      </Pressable>
    </View>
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
  borderWidth: 1,
  borderColor: "#2B2F6B",
},

modalTitle: {
  color: "#fff",
  fontSize: 18,
  fontWeight: "700",
  marginBottom: 12,
  textAlign: "center",
},

input: {
  width: "100%",
  backgroundColor: "#0B0F2F",
  color: "#fff",
  borderRadius: 12,
  paddingVertical: 10,
  paddingHorizontal: 14,
  fontSize: 16,
  fontWeight: "600",
  marginBottom: 16,
  textAlign: "center",
},

btnSave: {
  width: "100%",
  backgroundColor: "#4F46E5",
  borderRadius: 12,
  paddingVertical: 12,
  alignItems: "center",
  marginBottom: 8,
},

btnSaveTxt: {
  color: "#fff",
  fontWeight: "700",
  fontSize: 16,
},

btnCancel: {
  width: "100%",
  backgroundColor: "#2B2F6B",
  borderRadius: 12,
  paddingVertical: 12,
  alignItems: "center",
},

btnCancelTxt: {
  color: "#9CA3AF",
  fontWeight: "600",
  fontSize: 14,
},

});