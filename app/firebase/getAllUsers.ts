
import {db} from "./firebase"
import { collection, getDocs, query, where } from "firebase/firestore";


type Document = {
  docId: string;
  fullName: string;
  date: string;
  email: string;
  country: string;
  isActive: string;
  isAdmin:string;
  paymentMethod: string;
  points:string;
};


export const getAllUsers = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "users");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.uid,
            fullName: data.fullName,
            email: data.email,
            date:data.createdAt,
            country: data.country,
            isActive: data.isActive, 
            isAdmin:data.isAdmin,
            paymentMethod: data.paymentMethod,
            points:data.points,
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

