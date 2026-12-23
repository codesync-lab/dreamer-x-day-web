
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
  docId: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  type: string;
};


export const getAllUpcommingEvents = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "UpcommingEvents");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            title: data.title,
            date: data.date,
            time: data.time,
            description: data.description,
            location: data.location, 
            type: data.type,
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

