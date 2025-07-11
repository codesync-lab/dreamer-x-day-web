import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase"; // Import your Firestore instance

// Function to update a document in Firestore
export const paymentUpdate = async (
  docId: string, 
  collectionName: string, 
  updateData: { status: boolean } // Specific to your use case
) => {
  try {
    const docRef = doc(db, "Payments", docId);
    await updateDoc(docRef, updateData);
    return { success: true };
  } catch (error) {
    console.error("Error updating document:", error);
    return { success: false, error: "Failed to update the document." };
  }
};