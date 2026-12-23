
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
  docId: string;
  title: string;
  category: string;
  imageUrl: string;

};


export const getAllSponPart = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "Sponser$Partner");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            title: data.title,
            category: data.category,
          
            imageUrl: data.imageUrl,
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

