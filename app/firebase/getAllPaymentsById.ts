import { db } from "./firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";

type Document = {
  docId: string;
  uId: string;
  packageName: string;
  amount: string;
  paymentMethod: string;
  imageUrl: string;
  status: string;
  startDate: string;
};

export const getPaymentsById = async (
  userId: string
): Promise<Document[]> => {
  try {
    const collectionRef = collection(db, "Payments");
    const q = query(collectionRef, where("uId", "==", userId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return [];
    }

    const payments: Document[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();

      return {
        docId: doc.id,              // ✅ Firestore document ID
        uId: data.uId,
        packageName: storeSafePackageName(data.packageName),
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        imageUrl: data.imageUrl,
        status: data.status,
        startDate: data.startDate,
      };
    });

    return payments;
  } catch (error) {
    console.error("Error fetching payments:", error);
    return [];
  }
};
