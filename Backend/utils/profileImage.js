import cloudinary from "../config/cloudinary.js";

const uploadProfileImage = (fileBuffer, userId) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "skill_exchanger/profile_images",
                public_id: userId.toString(),
                overwrite: true,
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        uploadStream.end(fileBuffer);
    });
};

const deleteProfileImage = async (publicId) => {
    if (!publicId) {
        return;
    }

    return cloudinary.uploader.destroy(publicId);
};

export {
    uploadProfileImage,
    deleteProfileImage
};