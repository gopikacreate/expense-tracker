"use client";
import { db } from "../lib/firebase";
import { collection, query, orderBy } from "firebase/firestore";
import { useCollection } from "react-firebase-hooks/firestore";

export default function ExpenseList() {
  // listen to Firestore
  const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
  const [snapshot, loading, error] = useCollection(q);

  if (loading) return <p>Loading expenses...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold mb-2">Transactions</h2>
      <ul className="space-y-2">
        {snapshot?.docs.map((doc) => {
          const expense = doc.data();
          return (
            <li
              key={doc.id}
              className="flex justify-between items-center bg-white p-3 rounded-lg shadow"
            >
              <span>₹{expense.amount}</span>
              <span className="text-sm text-gray-500">
                {expense.createdAt?.toDate().toLocaleDateString()}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
