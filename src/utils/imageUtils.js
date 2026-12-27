export const DEFAULT_CATEGORY_PHOTOS = {
  KALUNG: '/images/jewelry/klg-01.jpeg',
  GELANG: '/images/jewelry/glg-01.jpg',
  ANTING: '/images/jewelry/ant-01.jpg',
  CINCIN: '/images/jewelry/cnc-01.jpg',
  LIONTIN: '/images/jewelry/lnt-01.jpg',
};

export function getDefaultPhotoForCategory(category) {
  return DEFAULT_CATEGORY_PHOTOS[category] || '/images/jewelry/klg-01.jpeg';
}

export function computeScaledDimensions(width, height, maxSize = 600) {
  const w = Math.max(1, Number(width) || 1);
  const h = Math.max(1, Number(height) || 1);
  const limit = Math.max(1, Number(maxSize) || 600);

  if (w <= limit && h <= limit) {
    return { width: Math.round(w), height: Math.round(h) };
  }

  if (w >= h) {
    return {
      width: limit,
      height: Math.max(1, Math.round((h * limit) / w)),
    };
  }

  return {
    width: Math.max(1, Math.round((w * limit) / h)),
    height: limit,
  };
}

export function compressImageFile(file, { maxSize = 600, quality = 0.75 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('File yang dipilih harus berupa gambar.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Gambar tidak dapat diproses.'));
      img.onload = () => {
        try {
          const { width, height } = computeScaledDimensions(img.width, img.height, maxSize);
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(reader.result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        } catch {
          resolve(reader.result);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
