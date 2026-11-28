import { BadRequestException } from '@nestjs/common';
import { createLocationPoint } from './location-point';

describe('createLocationPoint', () => {
  it('stores longitude before latitude', () => {
    expect(createLocationPoint('40.4093', '49.8671')).toEqual({
      type: 'Point',
      coordinates: [49.8671, 40.4093],
    });
  });

  it('returns null when no coordinates are supplied', () => {
    expect(createLocationPoint()).toBeNull();
  });

  it('rejects a partial coordinate pair', () => {
    expect(() => createLocationPoint('40.4093')).toThrow(BadRequestException);
  });
});
