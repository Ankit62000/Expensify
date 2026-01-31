import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

const WalletContext = createContext(undefined);

export function WalletProvider({ children }) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [lastExpenseAmount, setLastExpenseAmount] = useState(0);

  // ── load persisted data + recalculate balance ──
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('transactions');
        if (saved) {
          const parsed = JSON.parse(saved);
          setTransactions(parsed);

          // rebuild balance from full history so it survives app restarts
          const bal = parsed.reduce((sum, tx) =>
            tx.type === "income" ? sum + tx.amount : sum - tx.amount, 0);
          setBalance(bal);
        }

        const lastExp = await AsyncStorage.getItem('lastExpenseAmount');
        if (lastExp) setLastExpenseAmount(Number(lastExp));
      } catch (e) {
        console.log("Failed to load wallet data", e);
      }
    })();
  }, []);

  // ── add income ──
  const addIncome = (amount, data = {}) => {
    const newTx = {
      id: Date.now(),
      type: "income",
      amount,
      date: new Date().toISOString(),
      ...data,   // caller can override date, add notes, etc.
    };

    setBalance(prev => prev + amount);

    // functional updater → never reads stale transactions
    setTransactions(prev => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem('transactions', JSON.stringify(updated))
        .catch(err => console.log("Error saving transactions:", err));
      return updated;
    });
  };

  // ── add expense ──
  // data can contain: { category, paymentMethod, description, date }
  // all fields get spread onto the transaction object, so tx.category is available
  // in the transaction log automatically
  const addExpense = (amount, data = {}) => {
    const newTx = {
      id: Date.now(),
      type: "expense",
      amount,
      date: new Date().toISOString(),
      ...data,   // { category: "🍪 Snack" } lands here → tx.category
    };

    setBalance(prev => prev - amount);
    setLastExpenseAmount(amount);

    // functional updater → always has the correct previous array
    setTransactions(prev => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem('transactions', JSON.stringify(updated))
        .catch(err => console.log("Error saving transactions:", err));
      return updated;
    });

    AsyncStorage.setItem('lastExpenseAmount', amount.toString())
      .catch(err => console.log("Error saving lastExpenseAmount:", err));
  };

  // ── add card ──
  const addCard = (card) => {
    setCards(prev => [{ id: Date.now(), ...card }, ...prev]);
  };

  // ── add custom category ──
  const addCustomCategory = (category) => {
    setCustomCategories(prev => {
      if (!prev.includes(category)) return [category, ...prev];
      return prev;
    });
  };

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

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within a WalletProvider");
  return context;
};