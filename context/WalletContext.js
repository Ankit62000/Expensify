import { createContext, useContext, useState } from "react";

const WalletContext = createContext();

export function WalletProvider({ children }) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]); // ✅ ADD THIS

  const addIncome = (amount, data) => {
    setBalance(prev => prev + amount);
    setTransactions(prev => [
      { id: Date.now(), type: "income", amount, ...data },
      ...prev,
    ]);
  };

  const addExpense = (amount, data) => {
    setBalance(prev => prev - amount);
    setTransactions(prev => [
      { id: Date.now(), type: "expense", amount, ...data },
      ...prev,
    ]);
  };

  // ✅ ADD CARD FUNCTION
  const addCard = (card) => {
    setCards(prev => [
      { id: Date.now(), ...card },
      ...prev, // new card comes ON TOP
    ]);
  };

  return (
    <WalletContext.Provider
      value={{
        balance,
        transactions,
        cards,
        addCard,
        addIncome,
        addExpense,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);
