import { doc, deleteDoc } from "firebase/firestore";
import { db } from "./firebase"; // Import your Firestore instance

// Function to delete a document from Firestore
export const deleteDocument = async (docId: string, collectionName:string) => {
  try {
    const docRef = doc(db, collectionName, docId); // Adjust the collection name if necessary
    await deleteDoc(docRef); // Delete the document by docId
    return { success: true };
  } catch (error) {
    console.error("Error deleting document:", error);
    return { success: false, error: "Failed to delete the document." }; // Generic error message
  }
};