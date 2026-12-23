
import { db } from "./firebase"
import { collection, getDocs, query } from "firebase/firestore";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";
import { readPaymentStatus, type PaymentStatus } from "@/app/helpers/paymentStatus";


type Document = {
    docId: string;
    uId: string;
    packageName: string;
    amount: string;
    paymentMethod: string;
    imageUrl: string;
    status: PaymentStatus;
    startDate: string;

};


export const getAllPayments = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "Payments");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();

        return {
            // The snapshot id, never a field: the app creates IAP receipts with
            // .add(), which stores no docId field, so data.docId is undefined
            // and every Approve/Reject/Delete used to address nothing.
            docId: doc.id,
            uId: data.uId,
            packageName: storeSafePackageName(data.packageName),
            amount: data.amount,
            paymentMethod: data.paymentMethod,
            status: readPaymentStatus(data.status),
            imageUrl: data.imageUrl,
            startDate: data.startDate,
        };
    });

    return documents;
};


