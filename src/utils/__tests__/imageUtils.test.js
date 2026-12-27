import { describe, expect, it } from 'vitest';
import { computeScaledDimensions, getDefaultPhotoForCategory } from '../imageUtils';

describe('imageUtils', () => {
  it('scales landscape and portrait dimensions proportionally within maxSize', () => {
    expect(computeScaledDimensions(1200, 600, 600)).toEqual({ width: 600, height: 300 });
    expect(computeScaledDimensions(400, 1000, 600)).toEqual({ width: 240, height: 600 });
    expect(computeScaledDimensions(300, 200, 600)).toEqual({ width: 300, height: 200 });
  });

  it('returns default category photo with fallback', () => {
    expect(getDefaultPhotoForCategory('GELANG')).toBe('/images/jewelry/glg-01.jpg');
    expect(getDefaultPhotoForCategory('UNKNOWN')).toBe('/images/jewelry/klg-01.jpeg');
  });
});
