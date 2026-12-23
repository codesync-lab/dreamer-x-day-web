
import {db} from "./firebase"
import { collection, getDocs, query } from "firebase/firestore";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";


type Document = {
    docId: string;
    packageName: string;
    fullName: string
   
    description: string;
    imageUrl: string;
    date: Date;
    uid:string;
    points: string;
    rewardStatus: string;
};



export const getAllWinners = async (): Promise<Document[]> => {
    const collectionRef = collection(db, "Winners");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);
    const documents: Document[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
            docId: data.docId,
            packageName: storeSafePackageName(data.packageName),
            fullName: data.fullName,
        
            description: data.description,
            date: data.date,
            imageUrl: data.imageUrl,
            uid: data.uid,
            points: data.points,
            rewardStatus: data.rewardStatus,
           // Assuming dateTime is a Firestore Timestamp
        };
    });
    console.log("Documents===============>::"+JSON.stringify(documents,null,2));
    return documents;
};

