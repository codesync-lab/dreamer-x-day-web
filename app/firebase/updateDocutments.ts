// app/firebase/updateDocument.ts
import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Universal function to update any document in any collection
 * @param collectionName - Name of the Firestore collection
 * @param docId - Document ID to update
 * @param updateData - Data to update (can include image URLs already uploaded)
 * @returns Success status and optional data/error
 */
export const updateDocument = async (
  collectionName: string,
  docId: string,
  updateData: Record<string, any>
): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, updateData);
    
    return {
      success: true,
      data: updateData
    };
  } catch (error) {
    console.error(`Error updating document in ${collectionName}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update document"
    };
  }
};

/**
 * Type-safe version for better TypeScript support
 */
export const updateDocumentTyped = async <T = Record<string, any>>(
  collectionName: string,
  docId: string,
  updateData: Partial<T>
): Promise<{ success: boolean; data?: T; error?: string }> => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, updateData as Record<string, any>);
    
    return {
      success: true,
      data: updateData as T
    };
  } catch (error) {
    console.error(`Error updating document in ${collectionName}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update document"
    };
  }
};