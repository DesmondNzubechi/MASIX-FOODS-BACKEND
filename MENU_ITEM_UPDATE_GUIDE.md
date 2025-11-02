# Menu Item Update - Frontend Implementation Guide

## Overview
The update menu item endpoint allows you to update menu item details and manage images in multiple ways:
- Keep existing images
- Remove specific images
- Add new images to existing ones
- Replace all images with new ones

## Endpoint
**PATCH** `/api/v1/menu/{menuItemId}`

## Authentication
- Requires admin authentication
- Use JWT token in cookies or Authorization header

## Step-by-Step Implementation

### 1. Prepare the Request

#### Option A: Using File Uploads (multipart/form-data)
1. Create a FormData object
2. Add text fields (name, description, price, category, stock, featured, discount) if updating
3. Add image files to the FormData if uploading new images
4. Add `keepExistingImages` field:
   - Set to `"true"` to keep existing images and add new ones
   - Set to `"false"` or omit to replace all existing images
5. Add `imagesToRemove` array if you want to remove specific existing images

#### Option B: Using Image URLs (application/json)
1. Create a JSON object
2. Add text fields you want to update
3. Add `images` array with image URLs if providing new image URLs
4. Add `keepExistingImages` field (same as above)
5. Add `imagesToRemove` array if removing specific images

### 2. Image Management Scenarios

#### Scenario 1: Keep Existing Images and Add New Ones
- Include new images (files or URLs)
- Set `keepExistingImages` to `"true"`
- Do not include `imagesToRemove`
- Result: New images are added to existing images

#### Scenario 2: Remove Specific Images
- Include `imagesToRemove` array with URLs of images to remove
- Optionally add new images with `keepExistingImages: "true"`
- Result: Specified images are removed, new images added if provided

#### Scenario 3: Replace All Images
- Include new images (files or URLs)
- Set `keepExistingImages` to `"false"` or omit it
- Result: All old images are deleted and replaced with new ones

#### Scenario 4: Remove All Images and Add New Ones
- Include `imagesToRemove` with all existing image URLs
- Add new images with `keepExistingImages: "false"`
- Result: Old images removed, new ones added

### 3. Required Fields
- At least one field must be provided (name, description, price, category, images, etc.)
- At least one image must remain after update (cannot remove all images)

### 4. Field Updates
- Only include fields you want to update
- Omit fields that should remain unchanged
- All fields are optional except you must provide at least one

### 5. Validation Rules
- Images must be valid URLs if providing URLs
- Images in `imagesToRemove` must be valid URLs
- At least one image must exist after the update
- Text fields follow their respective validation rules

### 6. Handling Response
- Success (200): Returns updated menu item object
- Error (400): Validation error - check error message
- Error (401): Authentication required
- Error (403): Admin access required
- Error (404): Menu item not found

### 7. Best Practices
- Always check if menu item exists before updating
- Show loading state during upload
- Display success/error messages to user
- Validate image URLs before sending to remove
- Allow users to preview images before confirming removal
- Provide clear UI for selecting which images to keep/remove

## Quick Reference

**Keep existing images:** `keepExistingImages: "true"`  
**Replace all images:** `keepExistingImages: "false"` or omit  
**Remove images:** Include `imagesToRemove: ["url1", "url2"]`  
**Upload files:** Use FormData with `multipart/form-data`  
**Use URLs:** Use JSON with `application/json`

