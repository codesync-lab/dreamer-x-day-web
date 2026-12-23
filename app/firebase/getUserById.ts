import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";

type Document = {
  docId: string;
  fullName: string;
  date: string;
  email: string;
  country: string;
  isActive: string;
  isAdmin: string;
  paymentMethod: string;
  points: string;
};

export const getUserById = async (userId: string): Promise<Document | null> => {
  try {
    const collectionRef = collection(db, "users");
    const q = query(collectionRef, where("uid", "==", userId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null; // No user found
    }

    const docData = querySnapshot.docs[0].data();

    const user: Document = {
      docId: docData.uid,
      fullName: docData.fullName,
      email: docData.email,
      date: docData.createdAt,
      country: docData.country,
      isActive: docData.isActive,
      isAdmin: docData.isAdmin,
      paymentMethod: docData.paymentMethod,
      points: docData.points,
    };

    return user;
  } catch (error) {
    console.error("Error fetching user:", error);
    return null;
  }
};
