
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
    docId: string;
  title: string;
  announcement: string;
  date: Date;
};

export const getAllAnnoucements = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "Annoucements");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            title: data.title,
            announcement: data.announcement,
            date: data.date,
            issue: data.issue,
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

