// pages/index.js
import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { collection, query, where, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import Login from "./login";
import AddExpenseButton from "../components/AddExpenseButton";
import CreditCardManager from "../components/AddCreditCardButton";

export default function Home() {
  const [user, loading] = useAuthState(auth);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState(["Essential", "Flexible", "Discretionary"]);
  const [creditCards, setCreditCards] = useState([]);
  const [salary, setSalary] = useState(50000);

  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [editingExpense, setEditingExpense] = useState(null);

  const categoryColors = {
    Essential: "#3b82f6",
    Flexible: "#f97316",
    Discretionary: "#ec4899",
  };

  // --- Real-time listeners ---
  useEffect(() => {
    if (!user) return;

    const expensesQuery = query(collection(db, "expenses"), where("userId", "==", user.uid));
    const unsubscribeExpenses = onSnapshot(expensesQuery, (snapshot) => {
      setExpenses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const creditCardsQuery = query(collection(db, "creditCards"), where("userId", "==", user.uid));
    const unsubscribeCards = onSnapshot(creditCardsQuery, (snapshot) => {
      setCreditCards(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeExpenses();
      unsubscribeCards();
    };
  }, [user]);

  if (loading) return <p>Loading...</p>;
  if (!user) return <Login />;

  // --- Month navigation ---
const prevMonth = () => {
  const [year, month] = selectedMonth.split("-").map(Number);
  const prev = new Date(year, month - 2); // JS months are 0-indexed
  setSelectedMonth(`${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`);
};

const nextMonth = () => {
  const [year, month] = selectedMonth.split("-").map(Number);
  const next = new Date(year, month); // move to next month
  setSelectedMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
};


  const filteredExpenses = expenses.filter(e => e.month === selectedMonth);
  const filteredCards = creditCards.filter(c => !c.archived);

  // --- Calculations ---
  const totalSpent = filteredExpenses.filter(e => e.type === "expense").reduce((acc, e) => acc + e.amount, 0);
  const totalIncome = filteredExpenses.filter(e => e.type === "income").reduce((acc, e) => acc + e.amount, 0);
  const left = salary + totalIncome - totalSpent;

  // --- CRUD Operations ---
  const deleteExpense = async (id) => {
    const exp = expenses.find(e => e.id === id);
    if (exp.cardId) {
      // Reduce spent on linked card
      const cardRef = doc(db, "creditCards", exp.cardId);
      await updateDoc(cardRef, { spent: cardRef.spent - exp.amount }); // adjust
    }
    await deleteDoc(doc(db, "expenses", id));
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 16 }}>
      {/* Header */}
      <header className="flex-between" style={{ marginBottom: 16 }}>
        <button onClick={prevMonth}>◀</button>
        <h2>{new Date(selectedMonth + "-01").toLocaleString("default", { month: "long", year: "numeric" })}</h2>
        <button onClick={nextMonth}>▶</button>
      </header>

      {/* Top card */}
      <div className="card">
        <div className="flex-between">
          <div>
            <strong>Salary</strong>
            <p>₹{salary}</p>
          </div>
          <div>
            <strong>Spent</strong>
            <p>₹{totalSpent}</p>
          </div>
          <div>
            <strong>Left</strong>
            <p style={{ color: "var(--positive)" }}>₹{left}</p>
          </div>
        </div>
        {/* <div className="progress">
          <div
            className="progress-fill"
            style={{ width: `${Math.min((totalSpent / salary) * 100, 100)}%` }}
          ></div>
        </div> */}
      </div>

      {/* Categories */}
      <div className="card">
        <h3>Categories</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {categories.map(cat => {
            const catSpent = filteredExpenses.filter(e => e.category === cat && e.type === "expense").reduce((acc, e) => acc + e.amount, 0);
            return (
              <span
                key={cat}
                className="chip"
                style={{ backgroundColor: categoryColors[cat], color: "white", padding: "4px 8px", borderRadius: 8 }}
              >
                {cat}: ₹{catSpent}
              </span>
            );
          })}
        </div>
      </div>

      {/* Transactions */}
      <div className="card">
        <h3>Transactions</h3>
        {filteredExpenses.map(exp => (
          <div key={exp.id} className="flex-between" style={{ gap: 8 }}>
            <span>{exp.description}</span>
            <span style={{ color: exp.type === "income" ? "var(--positive)" : "var(--negative)" }}>
              {exp.type === "income" ? `+₹${exp.amount}` : `-₹${exp.amount}`}
            </span>
            {/* <button onClick={() => setEditingExpense(exp)}>Edit</button>
            <button onClick={() => deleteExpense(exp.id)}>Delete</button> */}
          </div>
        ))}
      </div>

      {/* Credit Cards */}
      <CreditCardManager user={user} cards={filteredCards} />

      {/* Floating Add Expense Button */}
      <div className="fab">
        <AddExpenseButton
          user={user}
          categories={categories}
          creditCards={filteredCards}
          selectedMonth={selectedMonth}
          editExpense={editingExpense}
          onClose={() => setEditingExpense(null)}
        />
      </div>
    </div>
  );
}
