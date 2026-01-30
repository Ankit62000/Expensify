import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create the Wallet Context
const WalletContext = createContext(undefined);

// Wallet Provider component
export function WalletProvider({ children }) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [lastExpenseAmount, setLastExpenseAmount] = useState(0);

  // Load saved transactions and last expense on mount
  useEffect(() => {
    AsyncStorage.getItem('transactions').then(saved => {
      if (saved) setTransactions(JSON.parse(saved));
    });
    AsyncStorage.getItem('lastExpenseAmount').then(saved => {
      if (saved) setLastExpenseAmount(Number(saved));
    });
  }, []);

  // Add income transaction
  const addIncome = (amount, data = {}) => {
    setBalance(prev => prev + amount);
    setTransactions(prev => [
      { id: Date.now(), type: "income", amount, date: new Date().toISOString(), ...data },
      ...prev,
    ]);
  };

  // Add expense transaction
const addExpense = (amount, data = {}) => {
  const newTransaction = {
    id: Date.now(),
    type: 'expense',
    amount,
    date: new Date().toISOString(),
    ...data,
  };

  const updated = [newTransaction, ...transactions];
  setTransactions(updated);
  setLastExpenseAmount(amount);
  setBalance(prev => prev - amount); // update balance

  // Use .then() instead of await
  AsyncStorage.setItem('transactions', JSON.stringify(updated))
    .catch(err => console.log("Error saving transactions:", err));

  AsyncStorage.setItem('lastExpenseAmount', amount.toString())
    .catch(err => console.log("Error saving lastExpenseAmount:", err));
};

  // Add a card
  const addCard = (card) => {
    setCards(prev => [
      { id: Date.now(), ...card },
      ...prev,
    ]);
  };

  // Add custom category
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

// Custom hook to use the Wallet Context
export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within a WalletProvider");
  return context;
};