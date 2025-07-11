
import { db } from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
    docId: string;
    uId: string;
    packageName: string;
    amount: string;
    paymentMethod: string;
    imageUrl: string;
    status: boolean;
    startDate: string;

};


export const getAllPayments = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "Payments");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            uId: data.uId,
            packageName: data.packageName,
            amount: data.amount,
            paymentMethod: data.paymentMethod,
            status: data.status,
            imageUrl: data.imageUrl,
            startDate: data.startDate,
            // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::" + JSON.stringify(documents, null, 2));
    return documents;
};

