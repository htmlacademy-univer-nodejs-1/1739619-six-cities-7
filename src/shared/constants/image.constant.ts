export const ImageFormat = {
  Png: {
    MimeType: 'image/png',
    Extension: '.png',
    Signature: [137, 80, 78, 71, 13, 10, 26, 10],
  },
  Jpeg: {
    MimeType: 'image/jpeg',
    Extension: '.jpg',
    Signature: [255, 216, 255],
  },
} as const;

export const IMAGE_EXTENSION_PATTERN = /\.(jpg|png)$/i;
