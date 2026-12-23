
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";

type Document = {
  docId: string;
  userId: string;
  fullName: string;
  email: string;
  status: string;
  subject: string;
  issue: string;
  dateTime: Date;
};

export const customerSupportCollection = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "CustomerSupport");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: doc.id,
            userId: data.userId,
            fullName: data.fullName,
            email: data.email,
            status: data.status,
            subject: data.subject,
            issue: data.issue,
            dateTime: data.dateTime.toDate(), // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

