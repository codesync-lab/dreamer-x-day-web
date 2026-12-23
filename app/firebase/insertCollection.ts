import { collection, addDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

type InsertResult =
  | { success: true; docId: string }
  | { success: false; error: string };

/**
 * Inserts a document into Firestore and adds the generated docId to the same document.
 * Returns success with docId or an error message.
 * 
 * @param collectionName - The name of the Firestore collection
 * @param data - The document data to insert
 */
export const insertCollection = async (
  collectionName: string,
  data: Record<string, any>
): Promise<InsertResult> => {
  try {
    const docRef = await addDoc(collection(db, collectionName), data);

    await updateDoc(docRef, {
      docId: docRef.id,
    });

    return { success: true, docId: docRef.id };
  } catch (error: any) {
    console.error("Error inserting document:", error);
    return { success: false, error: error.message || "Unknown error" };
  }
};
