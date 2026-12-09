import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./lib/firebase";

function App() {
  const [status, setStatus] = useState("Not Tested");

  const handleTestFirebase = async () => {
    setStatus("Testing...");
    try {
      const docRef = await addDoc(collection(db, "echoes"), {
        senderName: "Arel",
        messagee: "Hello from firebase",
        createdAt: serverTimestamp(),
      });
      setStatus(`Success: Document written with ID: ${docRef.id}`);
    } catch (err) {
      console.error(err);
      setStatus(`Error: ${err.message}`);
    }
  };
  return (
    <>
      <div className="p-10 space-y-4">
        <h1 className="text-xl font-bold">Smoke Test Firebase</h1>
        <button
          onClick={handleTestFirebase}
          className="px-4 py-2 bg-black text-white rounded-lg cursor-pointer"
        >
          Tes Kirim Data ke Firestore
        </button>
        <p className="text-sm font-mono">{status}</p>
      </div>
    </>
  );
}

export default App;
