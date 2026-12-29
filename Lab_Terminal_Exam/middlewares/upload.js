// image upload settings shared by the API routes and the super-admin routes (multer handles uploaded files in Express)
const path = require("path");
const multer = require("multer");

const ALLOWED = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

const storage = multer.diskStorage({
  destination: (req, file, callBack) => {
    callBack(null, path.join(__dirname, "..", "public", "images", "uploaded"));
  },
  filename: (req, file, callBack) => {
    // keep only safe characters so a file name can never point to another folder
    const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "-");
    callBack(null, Date.now() + "-" + safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, callBack) => {
    const okType = file.mimetype.startsWith("image/");
    const okExt = ALLOWED.includes(path.extname(file.originalname).toLowerCase());
    callBack(okType && okExt ? null : new Error("Only image files (jpg, png, webp, gif) are allowed"), okType && okExt);
  },
});

// Use instead of upload.single("image"): a problem with the file does not crash the route,
// it is stored in req.uploadError and the route answers with a clear message.
function uploadImage(req, res, next) {
  upload.single("image")(req, res, (err) => {
    if (err) {
      req.uploadError = err.code === "LIMIT_FILE_SIZE" ? "The image is bigger than 5 MB" : err.message;
    }
    next();
  });
}

module.exports = uploadImage;
