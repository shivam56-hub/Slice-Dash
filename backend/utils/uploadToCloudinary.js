const { resolve } = require("path");
const cloudinary = require("../config/cloudinary");
const { rejects } = require("assert");

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "slicedash/pizzas",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      },
    );
    uploadStream.end(buffer);
  });
};

module.exports = uploadToCloudinary;
