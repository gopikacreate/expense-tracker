// components/CreditCardManager.js
import { useState } from "react";
import { db } from "../lib/firebase";
import { collection, addDoc, updateDoc, doc,increment  } from "firebase/firestore";

export default function CreditCardManager({ user, cards }) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardLimit, setCardLimit] = useState("");
  const [selectedCard, setSelectedCard] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState("");

  // Add new card
  const handleAddCard = async () => {
    if (!cardName || !cardLimit) return;
    await addDoc(collection(db, "creditCards"), {
      userId: user.uid,
      name: cardName,
      limit: parseFloat(cardLimit),
      spent: 0,
    });
    setCardName("");
    setCardLimit("");
    setIsAddOpen(false);
  };

// Update spent correctly
const handleUpdateSpent = async () => {
  if (!selectedCard || !adjustAmount) return;

  const cardRef = doc(db, "creditCards", selectedCard.id);
  const amount = parseFloat(adjustAmount);

  // Determine new spent value without exceeding limit
  const newSpent = selectedCard.spent + amount;

  if (newSpent > selectedCard.limit) {
    alert("Cannot exceed credit card limit!");
    return;
  }
  if (newSpent < 0) {
    alert("Spent cannot be negative!");
    return;
  }

  // Increment spent properly
  await updateDoc(cardRef, { spent: increment(amount) });

  setAdjustAmount("");
  setSelectedCard(null);
  setIsUpdateOpen(false);
};

  return (
    <div>
      <h3>Credit Cards</h3>
      <button onClick={() => setIsAddOpen(true)}>+ Add Card</button>
      <div className="credit-card-container" style={{ display: "flex", gap: 12, overflowX: "auto", marginTop: 8 }}>
        {cards.map(card => (
          <div
            key={card.id}
            className="credit-card"
            style={{
              minWidth: 150,
              padding: 12,
              borderRadius: 8,
              backgroundColor: "#f5f5f5",
              position: "relative",
            }}
          >
            <strong>{card.name}</strong>
            <p>₹{card.spent} / ₹{card.limit}</p>
            <button
              style={{ marginTop: 6 }}
              onClick={() => { setSelectedCard(card); setIsUpdateOpen(true); }}
            >
              Update Spent
            </button>
          </div>
        ))}
      </div>

      {/* Add Card Modal */}
      {isAddOpen && (
        <div className="modal">
          <div className="modal-content">
            <h3>Add Credit Card</h3>
            <input
              placeholder="Card Name"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
            />
            <input
              placeholder="Limit"
              value={cardLimit}
              type="number"
              onChange={(e) => setCardLimit(e.target.value)}
            />
            <div className="modal-buttons">
              <button onClick={() => setIsAddOpen(false)}>Cancel</button>
              <button onClick={handleAddCard}>Add</button>
            </div>
          </div>
        </div>
      )}

      {/* Update Spent Modal */}
      {isUpdateOpen && selectedCard && (
        <div className="modal">
          <div className="modal-content">
            <h3>Update Spent - {selectedCard.name}</h3>
            <input
              placeholder="New Spent Amount"
              value={adjustAmount}
              type="number"
              onChange={(e) => setAdjustAmount(e.target.value)}
            />
            <div className="modal-buttons">
              <button onClick={() => setIsUpdateOpen(false)}>Cancel</button>
              <button onClick={handleUpdateSpent}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* CSS for modals */}
      <style jsx>{`
        .modal {
          position: fixed;
          top:0;
          left:0;
          right:0;
          bottom:0;
          background: rgba(0,0,0,0.5);
          display:flex;
          justify-content:center;
          align-items:center;
        }
        .modal-content {
          background:white;
          padding:24px;
          border-radius:12px;
          min-width:300px;
          display:flex;
          flex-direction:column;
          gap:8px;
        }
        .modal-content input {
          padding:6px 8px;
          border-radius:4px;
          border:1px solid #ccc;
        }
        .modal-buttons {
          display:flex;
          justify-content:space-between;
          margin-top:12px;
        }
      `}</style>
    </div>
  );
}
