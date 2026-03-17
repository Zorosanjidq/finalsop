# Quick Test for Cloudinary Setup

## Test Steps:

1. **Start the application**:
   ```bash
   npm run dev
   ```

2. **Test the API route directly**:
   - Open Postman or use curl to test: `POST http://localhost:3000/api/upload`
   - Form data: 
     - `file`: [select an image file]
     - `folder`: `test`

3. **Test through forms**:
   - Go to teacher creation form
   - Select an image file
   - Fill other required fields
   - Submit form
   - Check browser console for upload logs

4. **Verify image display**:
   - Check teacher/student list pages
   - Images should display from Cloudinary URLs

## Expected Results:

✅ **API Route**: Should return JSON with `url`, `publicId`, etc.  
✅ **Form Upload**: Should show "Uploading image to Cloudinary via API..." logs  
✅ **Database**: Should store Cloudinary URL (not File objects)  
✅ **Display**: Images should appear in teacher/student lists  

## Troubleshooting:

**If you still get "fs module not found" error:**
- The API route should fix this since it runs server-side only
- Make sure no client-side code imports `cloudinary` package directly

**If upload fails:**
- Check browser network tab for API response
- Verify Cloudinary credentials in `.env.local`
- Check console for detailed error messages

**If images don't display:**
- Verify Cloudinary URLs are stored in database
- Check if URLs are accessible in browser
- Look for CORS errors in network tab
