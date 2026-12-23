
import { db } from "./firebase"
import { collection, getDocs, query } from "firebase/firestore";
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


export const getAllPayments = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "Payments");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();

        // Normalize status to string
     

        return {
            docId: data.docId,
            uId: data.uId,
            packageName: storeSafePackageName(data.packageName),
            amount: data.amount,
            paymentMethod: data.paymentMethod,
            status: data.status,
            imageUrl: data.imageUrl,
            startDate: data.startDate,
        };
    });

    console.log("Normalized Documents===============>::", documents);
    return documents;
};


