// components/AddExpenseButton.js
import { useState, useEffect } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc, increment } from "firebase/firestore";

export default function AddExpenseButton({
  user,
  categories,
  creditCards,
  selectedMonth,
  editExpense,
  onClose,
}) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState(categories[0] || "Essential");
  const [cardId, setCardId] = useState("");

  useEffect(() => {
    if (editExpense) {
      setOpen(true);
      setDescription(editExpense.description);
      setAmount(editExpense.amount);
      setType(editExpense.type);
      setCategory(editExpense.category);
      setCardId(editExpense.cardId || "");
    }
  }, [editExpense]);

  const handleSubmit = async () => {
    if (!description || !amount) return;

    const data = {
      userId: user.uid,
      description,
      amount: Number(amount),
      type,
      category,
      cardId: cardId || null,
      month: selectedMonth,
      createdAt: new Date(),
    };

    try {
      // --- Edit existing expense ---
      if (editExpense) {
        const expenseRef = doc(db, "expenses", editExpense.id);
        await updateDoc(expenseRef, data);

        // Adjust old card spent if card changed
        if (editExpense.cardId && editExpense.cardId !== cardId) {
          const oldCardRef = doc(db, "creditCards", editExpense.cardId);
          await updateDoc(oldCardRef, { spent: increment(-editExpense.amount) });
        }
      } else {
        await addDoc(collection(db, "expenses"), data);
      }

      // --- Update credit card spent ---
      if (cardId) {
        const card = creditCards.find(c => c.id === cardId);
        if (!card) throw new Error("Card not found");

        const newSpent = (type === "expense" ? card.spent + Number(amount) : card.spent - Number(amount));

        if (newSpent > card.limit) {
          alert("Cannot exceed credit card limit!");
          return;
        }

        await updateDoc(doc(db, "creditCards", cardId), {
          spent: increment(type === "expense" ? Number(amount) : -Number(amount)),
        });
      }

      // --- Reset modal fields ---
      setDescription("");
      setAmount("");
      setType("expense");
      setCategory(categories[0]);
      setCardId("");
      setOpen(false);
      if (onClose) onClose();
    } catch (err) {
      console.error(err);
      alert("Error adding expense. Check console for details.");
    }
  };

  return (
    <>
      <div className="fab" onClick={() => setOpen(true)}>+</div>

      {open && (
        <div className="modal" onClick={() => { setOpen(false); if (onClose) onClose(); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>{editExpense ? "Edit Expense" : "Add Expense"}</h3>

            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />

            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <select value={category} onChange={e => setCategory(e.target.value)}>
              {categories.map((cat, i) => (
                <option key={i} value={cat}>{cat}</option>
              ))}
            </select>

            <select value={cardId} onChange={e => setCardId(e.target.value)}>
              <option value="">No Card</option>
              {creditCards.map(c => (
                <option key={c.id} value={c.id}>{c.name} (Used: ₹{c.spent}/{c.limit})</option>
              ))}
            </select>

            <div className="modal-buttons">
              <button onClick={handleSubmit}>{editExpense ? "Update" : "Add"}</button>
              <button onClick={() => { setOpen(false); if (onClose) onClose(); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
