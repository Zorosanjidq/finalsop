# Cloudinary Image Upload Implementation

This implementation adds Cloudinary image upload functionality to your school management system for both teachers and students.

## Setup Instructions

### 1. Configure Environment Variables

Create a `.env.local` file in your project root with the following variables:

```env
# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloud_name_here"
CLOUDINARY_API_KEY="your_api_key_here" 
CLOUDINARY_API_SECRET="your_api_secret_here"
```

To get these values:
1. Sign up for a free Cloudinary account at https://cloudinary.com
2. Go to your Dashboard → Settings → Account
3. Copy your Cloud name, API Key, and API Secret

### 2. How It Works

#### Image Upload Process:
1. **Client Side**: When a user selects an image in the teacher/student form, it's uploaded to Cloudinary
2. **Cloudinary**: The image is processed (converted to WebP, optimized) and stored in folders:
   - Teachers: `teachers/` folder
   - Students: `students/` folder
3. **Database**: Only the Cloudinary URL is stored in the database
4. **Display**: Images are displayed using the Cloudinary URLs

#### Features:
- **Automatic Optimization**: Images are automatically converted to WebP format for better compression
- **Folder Organization**: Teacher and student images are stored in separate folders
- **Fallback**: If upload fails, falls back to `/noAvatar.png`
- **Cleanup**: When updating a teacher/student with a new image, the old Cloudinary image is automatically deleted
- **Existing Photos**: All existing photos (from temporary data or database) continue to work

### 3. What's Supported

✅ **Existing Photos**: All existing photos from `data.ts` (Pexels URLs) continue to work  
✅ **New Uploads**: New images uploaded through create/update teacher/student forms  
✅ **Mixed Environment**: Can have both Cloudinary URLs and external URLs in the same system  
✅ **Automatic Fallback**: Uses `/noAvatar.png` when no image is available  

### 4. File Structure

```
src/
├── lib/
│   ├── cloudinary.ts          # Cloudinary utility functions
│   ├── actions.ts             # Updated server actions with image cleanup
│   └── formValidationSchemas.ts # Schema supports File objects
├── components/
│   └── forms/
│       ├── TeacherForm.tsx    # Updated with Cloudinary upload
│       └── StudentForm.tsx    # Updated with Cloudinary upload
```

### 5. Testing

1. Start your development server: `npm run dev`
2. Go to the teacher or student creation form
3. Select an image file
4. Submit the form
5. Check the browser console for upload logs
6. Verify the image appears in the teacher/student list

### 6. Troubleshooting

#### Common Issues:

**"Cloudinary configuration missing" error:**
- Ensure your `.env.local` file has the correct Cloudinary credentials
- Restart your development server after adding environment variables

**"Upload failed" error:**
- Check your internet connection
- Verify Cloudinary API credentials are correct
- Check browser console for detailed error messages

**Image not displaying:**
- Check the network tab for failed image requests
- Verify the Cloudinary URL is correctly stored in the database
- Check if there are CORS issues (unlikely with Cloudinary)

### 7. Advanced Features (Optional)

The Cloudinary utility includes additional functions you can use:

- **`generateOptimizedUrl()`**: Generate optimized URLs with specific dimensions
- **`extractPublicIdFromUrl()`**: Extract Cloudinary public ID from URL
- **`isCloudinaryUrl()`**: Check if a URL is from Cloudinary
- **`deleteImageFromCloudinary()`**: Manually delete images

Example usage:
```typescript
import { generateOptimizedUrl } from '@/lib/cloudinary';

// Generate a 100x100 thumbnail
const thumbnailUrl = generateOptimizedUrl(originalUrl, {
  width: 100,
  height: 100,
  quality: 80,
  crop: 'fill'
});
```

## Summary

With this implementation:
- ✅ Existing photos continue to work
- ✅ New uploads are stored in Cloudinary
- ✅ Automatic image optimization and cleanup
- ✅ Fallback handling for errors
- ✅ Mixed URL support (Cloudinary + external URLs)

The system is now ready to handle both existing and new images seamlessly!
