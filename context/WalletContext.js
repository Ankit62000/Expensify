import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1️⃣ Create context
const WalletContext = createContext(undefined);

// 2️⃣ Provider component
export function WalletProvider({ children }) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [lastExpenseAmount, setLastExpenseAmount] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('transactions');
        if (saved) {
          const parsed = JSON.parse(saved);
          setTransactions(parsed);
          const bal = parsed.reduce(
            (sum, tx) => (tx.type === "income" ? sum + tx.amount : sum - tx.amount),
            0
          );
          setBalance(bal);
        }

        const lastExp = await AsyncStorage.getItem('lastExpenseAmount');
        if (lastExp) setLastExpenseAmount(Number(lastExp));
      } catch (e) {
        console.log("Failed to load wallet data", e);
      }
    })();
  }, []);

  // Add income
  const addIncome = (amount, data = {}) => {
    const newTx = { id: Date.now(), type: "income", amount, date: new Date().toISOString(), ...data };
    setBalance(prev => prev + amount);
    setTransactions(prev => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem('transactions', JSON.stringify(updated)).catch(console.log);
      return updated;
    });
  };

  // Add expense
  const addExpense = (amount, data = {}) => {
    if (balance <= 0) {
      alert("Insufficient balance");
      return;
    }
    if (amount > balance) {
      alert("Insufficient balance for this expense");
      return;
    }
    const newTx = { id: Date.now(), type: "expense", amount, date: new Date().toISOString(), ...data };
    setBalance(prev => prev - amount);
    setLastExpenseAmount(amount);
    setTransactions(prev => {
      const updated = [newTx, ...prev];
      AsyncStorage.setItem('transactions', JSON.stringify(updated)).catch(console.log);
      return updated;
    });
  };

  const addCard = (card) => setCards(prev => [{ id: Date.now(), ...card }, ...prev]);
  const addCustomCategory = (category) => setCustomCategories(prev => prev.includes(category) ? prev : [category, ...prev]);

  // 3️⃣ Return provider with value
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

// 4️⃣ Hook to use context (must be outside JSX)
export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within a WalletProvider");
  return context;
};