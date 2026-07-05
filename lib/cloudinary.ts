import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/** Upload a base64 / data-URI string to Cloudinary. Returns the secure URL. */
export async function uploadToCloudinary(
  dataUri: string,
  folder = "byte/resumes"
): Promise<string> {
  const res = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "auto",
  });
  return res.secure_url;
}

export { cloudinary };
