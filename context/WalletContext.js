import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const WalletContext = createContext();

export function WalletProvider({ children }) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  
  
  // Load from AsyncStorage when app starts
  useEffect(() => {
    const loadWallet = async () => {
      try {
        const storedTx = await AsyncStorage.getItem("@transactions");
        const storedCards = await AsyncStorage.getItem("@cards");

        const parsedTx = storedTx ? JSON.parse(storedTx) : [];
        const parsedCards = storedCards ? JSON.parse(storedCards) : [];

        setTransactions(parsedTx);
        setCards(parsedCards);

        // Recalculate balance
        const bal = parsedTx.reduce((acc, tx) => tx.type === "income" ? acc + tx.amount : acc - tx.amount, 0);
        setBalance(bal);
      } catch (err) {
        console.log("Error loading wallet data:", err);
      }
    };

    loadWallet();
  }, []);

  // Save transactions & cards whenever they change
  useEffect(() => {
    AsyncStorage.setItem("@transactions", JSON.stringify(transactions));
    AsyncStorage.setItem("@cards", JSON.stringify(cards));
  }, [transactions, cards]);

  const addIncome = (amount, data) => {
    const newTx = { id: Date.now(), type: "income", amount, ...data };
    setBalance(prev => prev + amount);
    setTransactions(prev => [newTx, ...prev]);
  };

  const addExpense = (amount, data) => {
    const newTx = { id: Date.now(), type: "expense", amount, ...data };
    setBalance(prev => prev - amount);
    setTransactions(prev => [newTx, ...prev]);
  };

  const addCard = (card) => {
    setCards(prev => [{ id: Date.now(), ...card }, ...prev]);
  };
  

  return (
    <WalletContext.Provider value={{ balance, transactions, cards, addCard, addIncome, addExpense }}>
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);