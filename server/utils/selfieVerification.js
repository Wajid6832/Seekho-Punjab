import Jimp from 'jimp';

const HASH_SIZE = 16;
const MAX_HAMMING_DISTANCE = 52;

const parseBase64Image = (imageData) => {
  if (!imageData || typeof imageData !== 'string') {
    throw new Error('Selfie image is required');
  }

  const base64Payload = imageData.includes(',') ? imageData.split(',')[1] : imageData;
  return Buffer.from(base64Payload, 'base64');
};

const averageHash = async (imageBuffer) => {
  const image = await Jimp.read(imageBuffer);
  image
    .resize(HASH_SIZE, HASH_SIZE)
    .greyscale();

  const pixels = [];
  let total = 0;

  for (let y = 0; y < HASH_SIZE; y += 1) {
    for (let x = 0; x < HASH_SIZE; x += 1) {
      const rgba = Jimp.intToRGBA(image.getPixelColor(x, y));
      pixels.push(rgba.r);
      total += rgba.r;
    }
  }

  const avg = total / pixels.length;
  return pixels.map((value) => (value >= avg ? '1' : '0')).join('');
};

const mirroredBuffer = async (imageBuffer) => {
  const image = await Jimp.read(imageBuffer);
  image.mirror(true, false);
  return image.getBufferAsync(Jimp.MIME_JPEG);
};

const hammingDistance = (left, right) => {
  if (left.length !== right.length) return Number.MAX_SAFE_INTEGER;

  let distance = 0;
  for (let i = 0; i < left.length; i += 1) {
    if (left[i] !== right[i]) distance += 1;
  }

  return distance;
};

export const compareSelfies = async (storedImage, capturedImage) => {
  const storedBuffer = parseBase64Image(storedImage);
  const capturedBuffer = parseBase64Image(capturedImage);

  const flippedCapturedBuffer = await mirroredBuffer(capturedBuffer);

  const [storedHash, capturedHash, flippedCapturedHash] = await Promise.all([
    averageHash(storedBuffer),
    averageHash(capturedBuffer),
    averageHash(flippedCapturedBuffer)
  ]);

  const directDistance = hammingDistance(storedHash, capturedHash);
  const mirroredDistance = hammingDistance(storedHash, flippedCapturedHash);
  const distance = Math.min(directDistance, mirroredDistance);
  const similarity = 1 - distance / storedHash.length;

  return {
    isMatch: distance <= MAX_HAMMING_DISTANCE,
    distance,
    similarity,
    comparedWithMirror: mirroredDistance < directDistance
  };
};
