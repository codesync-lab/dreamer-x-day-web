// app/firebase/uploadImage.ts

import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { app } from "./firebase";  // Importing the initialized Firebase app

/**
 * Uploads an image file to Firebase Storage and returns the download URL.
 * @param file - The image file to upload.
 * @param path - The path in Firebase Storage where the image will be stored.
 * @returns The download URL of the uploaded image or null if the upload failed.
 */
export const uploadImage = async (file: File, path: string): Promise<string | null> => {
    try {
        // Initialize Firebase Storage using the app instance
        const storage = getStorage(app);  
        
        // Reference to the location in Firebase Storage where the file will be uploaded
        const imageRef = ref(storage, path);
        
        // Upload the image to Firebase Storage
        await uploadBytes(imageRef, file, {
            contentType: file.type,
        });

        // Get the download URL of the uploaded image
        const downloadURL = await getDownloadURL(imageRef);
        return downloadURL;  // Return the URL to use for displaying or linking to the image
    } catch (error) {
        console.error("Error uploading image to Firebase Storage:", error);
        return null;  // Return null if there's an error
    }
};
