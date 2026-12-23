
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
            // One ticket with a missing or non-Timestamp dateTime used to throw
            // here and blank the whole Customer Support page.
            dateTime: typeof data.dateTime?.toDate === "function"
                ? data.dateTime.toDate()
                : new Date(data.dateTime ?? 0),
        };
    });
    return documents;
};

