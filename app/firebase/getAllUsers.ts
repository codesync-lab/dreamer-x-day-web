import { db } from "./firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";

// Type definitions
type PaymentAccount = {
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  method?: string;
};

interface AdProgress {
  adsWatched: number;
  isCompleted: boolean;
  lastUpdated: string | Date;
  packageName: string;
  totalAds: number;
}

// Update Document type to have adProgress as an array or record
type Document = {
  docId: string;
  fullName: string;
  date: string;
  email: string;
  country: string;
  isActive: boolean;
  isAdmin: boolean;
  paymentMethod: string;
  points: string;
  username?: string;
  totalAdsWatched?: number;
  paymentAccount: PaymentAccount;
  adProgress: Record<string, AdProgress> | null; // Changed to Record type
  adProgressArray?: AdProgress[]; // Optional array for easier display
  cnicFrontImageUrl?: string | null;
  cnicBackImageUrl?: string | null;
};

// Helper function to convert Firebase timestamp to Date string
const convertTimestamp = (timestamp: any): string => {
  if (timestamp?.seconds) {
    return new Date(timestamp.seconds * 1000).toISOString();
  }
  return timestamp || new Date().toISOString();
};

export const getAllUsers = async (): Promise<Document[]> => {
  try {
    const collectionRef = collection(db, "users");
    const q = query(collectionRef);

    const querySnapshot = await getDocs(q);

    const documents: Document[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();

      // Handle adProgress data (which is an object with numbered keys)
      let adProgressData: Record<string, AdProgress> | null = null;
      let adProgressArray: AdProgress[] = [];
      
      if (data.adProgress) {
        console.log("Raw adProgress data:", JSON.stringify(data.adProgress, null, 2));
        
        adProgressData = {};
        
        // Iterate through each key in the adProgress object
        Object.keys(data.adProgress).forEach((key) => {
          const progressItem = data.adProgress[key];
          
          // Convert the progress item to match AdProgress interface
          const convertedItem: AdProgress = {
            adsWatched: progressItem.adsWatched || 0,
            isCompleted: progressItem.isCompleted || false,
            lastUpdated: convertTimestamp(progressItem.lastUpdated),
            packageName: storeSafePackageName(progressItem.packageName),
            totalAds: progressItem.totalAds || 0
          };
          
          // Store in record with the same key
          if (adProgressData) {
            adProgressData[key] = convertedItem;
          }
          
          // Also add to array for easier display
          adProgressArray.push(convertedItem);
        });
        
        console.log("Converted adProgress record:", adProgressData);
        console.log("Converted adProgress array:", adProgressArray);
      }

      return {
        docId: data.uid || doc.id || "", // Fallback to doc.id if uid not available
        fullName: data.fullName || "",
        email: data.email || "",
        date: data.createdAt || data.date || "", // Handle both createdAt and date fields
        country: data.country || "",
        isActive: data.isActive, // Convert to string if boolean
        isAdmin: data.isAdmin,
        paymentMethod: data.paymentMethod || data.paymentAccount?.method || "",
        points: data.points?.toString() || "0", // Convert to string if number
        username: data.username || "",
        totalAdsWatched: Number(data.totalAdsWatched ?? 0),
        paymentAccount: {
          bankName:
            data.paymentAccount?.bankName ||
            data.paymentAccount?.method ||
            "",
          accountNumber: data.paymentAccount?.accountNumber || "",
          accountHolderName:
            data.paymentAccount?.accountHolderName ||
            data.paymentAccount?.accountName ||
            "",
          method: data.paymentAccount?.method || "",
        },
        adProgress: adProgressData, // Store as record with keys
        adProgressArray: adProgressArray.length > 0 ? adProgressArray : undefined, // Store as array for easy display
        cnicFrontImageUrl: data.cnicFrontImageUrl || null,
        cnicBackImageUrl: data.cnicBackImageUrl || null,
      };
    });

    console.log("Documents with adProgress===============>::", JSON.stringify(documents, null, 2));
    return documents;
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
};