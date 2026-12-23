import { db } from "./firebase";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";

type Document = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string; // Already a string
};

export const getBlogById = async (docId: string): Promise<Document | null> => {
  try {
    const docRef = doc(db, "BlogManagement", docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const docData = docSnap.data();
    
    // Ensure all required fields exist
    if (!docData.title || !docData.description || !docData.imageUrl || !docData.date) {
      console.error("Missing required fields in document data");
      return null;
    }

    const blog: Document = {
      docId: docSnap.id, // Use the actual Firestore document ID
      title: docData.title,
      description: docData.description,
      imageUrl: docData.imageUrl,
      date: docData.date,
    };

    return blog;
  } catch (error) {
    console.error("Error fetching blog:", error);
    return null;
  }
};
