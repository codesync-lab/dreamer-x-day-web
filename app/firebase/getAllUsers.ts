
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
    docId: string;
    uid: string;
    fullName:string,
    email:string,
    points: string;
   
};


export const getUsers = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "users");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            uid: data.uid,
            fullName: data.fullName,
            email: data.email,
            points: data.points,
          
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

