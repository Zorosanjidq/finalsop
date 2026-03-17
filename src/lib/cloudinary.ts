import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

/**
 * Upload an image to Cloudinary
 * @param file - The file to upload
 * @param folder - The folder to store the image in (optional)
 * @returns Promise<CloudinaryUploadResult>
 */
export async function uploadImageToCloudinary(
  file: File,
  folder: string = 'school-management'
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const arrayBufferPromise = file.arrayBuffer();
    
    arrayBufferPromise.then((arrayBuffer) => {
      const buffer = Buffer.from(arrayBuffer);

      cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: folder,
          format: 'webp', // Convert to webp for better compression
          quality: 'auto:good',
          fetch_format: 'auto',
        },
        (error: any, result: any) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
              format: result.format || 'webp',
              width: result.width || 0,
              height: result.height || 0,
              bytes: result.bytes || 0,
            });
          } else {
            reject(new Error('Unknown error occurred during upload'));
          }
        }
      ).end(buffer);
    }).catch((error) => {
      reject(error);
    });
  });
}

/**
 * Delete an image from Cloudinary
 * @param publicId - The public ID of the image to delete
 * @returns Promise<boolean>
 */
export async function deleteImageFromCloudinary(publicId: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(
      publicId,
      { resource_type: 'image' },
      (error: any, result: any) => {
        if (error) {
          reject(error);
        } else {
          resolve(result?.result === 'ok');
        }
      }
    );
  });
}

/**
 * Extract public ID from Cloudinary URL
 * @param url - The Cloudinary URL
 * @returns The public ID or null if not a Cloudinary URL
 */
export function extractPublicIdFromUrl(url: string): string | null {
  try {
    // Example URL: https://res.cloudinary.com/cloud_name/image/upload/v1234567890/folder/image.webp
    const urlParts = url.split('/');
    const uploadIndex = urlParts.indexOf('upload');
    
    if (uploadIndex === -1 || uploadIndex + 1 >= urlParts.length) {
      return null;
    }
    
    // Get everything after 'upload' including version and folder
    const afterUpload = urlParts.slice(uploadIndex + 1).join('/');
    
    // Remove version if present (starts with v followed by numbers)
    const withoutVersion = afterUpload.replace(/^v\d+\//, '');
    
    // Remove file extension
    const publicId = withoutVersion.replace(/\.[^/.]+$/, '');
    
    return publicId;
  } catch (error) {
    console.error('Error extracting public ID from URL:', error);
    return null;
  }
}

/**
 * Check if a URL is a Cloudinary URL
 * @param url - The URL to check
 * @returns boolean
 */
export function isCloudinaryUrl(url: string): boolean {
  return url.includes('cloudinary.com');
}

/**
 * Generate optimized image URL with transformations
 * @param url - The original Cloudinary URL
 * @param options - Transformation options
 * @returns The optimized URL
 */
export function generateOptimizedUrl(
  url: string,
  options: {
    width?: number;
    height?: number;
    quality?: number;
    crop?: string;
  } = {}
): string {
  if (!isCloudinaryUrl(url)) {
    return url;
  }

  const { width, height, quality = 80, crop = 'fill' } = options;
  
  try {
    const urlParts = url.split('/');
    const uploadIndex = urlParts.indexOf('upload');
    
    if (uploadIndex === -1) {
      return url;
    }
    
    // Insert transformations after 'upload'
    const transformations = [];
    if (width) transformations.push(`w_${width}`);
    if (height) transformations.push(`h_${height}`);
    if (quality) transformations.push(`q_${quality}`);
    if (crop) transformations.push(`c_${crop}`);
    
    const transformationString = transformations.join(',');
    
    urlParts.splice(uploadIndex + 1, 0, transformationString);
    
    return urlParts.join('/');
  } catch (error) {
    console.error('Error generating optimized URL:', error);
    return url;
  }
}
