
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
  docId:string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt:string;
};


export const getAllContact = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "ContactUs");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            name: data.name,
            email: data.email,
            subject: data.subject,
            message: data.message,
            createdAt: data.createdAt,
           
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

