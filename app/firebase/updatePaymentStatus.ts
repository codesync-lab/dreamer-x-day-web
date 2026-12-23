import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase"; // Import your Firestore instance

// Function to update a document in Firestore
export const documentStatusUpdate = async (
  docId: string, 
  collectionName: string, 
  updateData: { status: string } // Specific to your use case
) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, updateData);
    return { success: true };
  } catch (error) {
    console.error("Error updating document:", error);
    return { success: false, error: "Failed to update the document." };
  }
};