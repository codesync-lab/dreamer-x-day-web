
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
  docId: string;
  title: string;
  description: string;
  imageUrl: string;
  date: Date;
};


export const getAllBlogs = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "BlogManagement");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            title: data.title,
           
            description: data.description,
            date: data.date,
            imageUrl: data.imageUrl,
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

