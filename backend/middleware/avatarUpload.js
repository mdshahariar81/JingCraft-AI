import multer from 'multer'
import path from 'node:path'
import fs from 'node:fs'
import { randomUUID } from 'node:crypto'
import { fileTypeFromFile } from 'file-type'

// Store uploaded avatars in a dedicated directory.
const avatarDirectory = path.resolve('uploads/avatars')

fs.mkdirSync(avatarDirectory, { recursive: true })

// Allow only the image formats supported by the profile system.
const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

// Use random filenames to prevent collisions and filename injection.
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, avatarDirectory)
  },

  filename: (_req, _file, callback) => {
    callback(null, `${randomUUID()}.upload`)
  },
})

// Validate basic upload metadata and enforce a strict size limit.
const upload = multer({
  storage,

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(new Error('Only JPG, PNG and WebP images are allowed.'))
    }

    callback(null, true)
  },
})

// Verify the actual file signature after Multer writes the file.
export async function validateAvatarSignature(req, res, next) {
  if (!req.file) {
    return res.status(400).json({ error: 'Please select an image.' })
  }

  // Reject images smaller than the documented 1 KB minimum.
  if (req.file.size < 1024) {
    fs.unlinkSync(req.file.path)
    return res.status(400).json({
      error: 'Image size must be at least 1 KB.',
    })
  }

  try {
    const detectedType = await fileTypeFromFile(req.file.path)

    const extensionByMimeType = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    }

    const extension = extensionByMimeType[detectedType?.mime]

    if (!extension) {
      fs.unlinkSync(req.file.path)
      return res.status(400).json({ error: 'Invalid image file.' })
    }

    // Replace the temporary extension with the verified image extension.
    const verifiedPath = `${req.file.path}${extension}`
    fs.renameSync(req.file.path, verifiedPath)

    req.file.path = verifiedPath
    req.file.filename = path.basename(verifiedPath)

    next()
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path)
    }

    console.error('Avatar signature validation failed:', error.message)

    return res.status(400).json({
      error: 'Unable to validate the uploaded image.',
    })
  }
}

export default upload

// Handle Multer errors and remove incomplete uploaded files.
export function handleAvatarUploadError(error, req, res, next) {
  if (!error) {
    return next()
  }

  // Remove any temporary file created before the upload failed.
  if (req.file?.path && fs.existsSync(req.file.path)) {
    fs.unlinkSync(req.file.path)
  }

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'Image size must not exceed 2 MB.',
      })
    }

    return res.status(400).json({
      error: 'Image upload failed.',
    })
  }

  return res.status(400).json({
    error: error.message || 'Invalid image upload.',
  })
}
