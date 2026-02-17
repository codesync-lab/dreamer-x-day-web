import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";

// Type definitions
type PaymentAccount = {
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
};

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
  paymentAccount: PaymentAccount;
};

export const getAllUsers = async (): Promise<Document[]> => {
  try {
    const collectionRef = collection(db, "users");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);

    const documents: Document[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();

      return {
        docId: data.uid || "",
        fullName: data.fullName || "",
        email: data.email || "",
        date: data.createdAt || "",
        country: data.country || "",
        isActive: data.isActive || "",
        isAdmin: data.isAdmin || "",
        paymentMethod: data.paymentMethod || "",
        points: data.points || "",
        paymentAccount: {
          bankName: data.paymentAccount?.bankName || "",
          accountNumber: data.paymentAccount?.accountNumber || "",
          accountHolderName: data.paymentAccount?.accountHolderName || "",
        },
      };
    });

    console.log("Documents===============>::", JSON.stringify(documents, null, 2));
    return documents;
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
};
