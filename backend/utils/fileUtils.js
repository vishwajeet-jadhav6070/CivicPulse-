const fs = require('fs');
const path = require('path');

const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');

const removeUploadedFile = (filePath) => {
  if (!filePath) return;

  const filename = path.basename(filePath);
  const fullPath = path.join(UPLOADS_DIR, filename);

  // Ensure path stays strictly inside uploads directory
  if (!fullPath.startsWith(UPLOADS_DIR)) return;

  fs.unlink(fullPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error(`Failed to remove uploaded file ${filename}:`, err.message);
    }
  });
};

module.exports = { UPLOADS_DIR, removeUploadedFile };
