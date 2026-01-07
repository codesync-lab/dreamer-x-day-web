import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

type Document = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string; // Already a string
};

export const getBlogById = async (id: string): Promise<Document | null> => {
  try {
    const collectionRef = collection(db, "BlogManagement");
    const q = query(collectionRef, where("docId", "==", id));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null; // No blog found
    }

    const docData = querySnapshot.docs[0].data();

    const blog: Document = {
      docId: docData.docId,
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
