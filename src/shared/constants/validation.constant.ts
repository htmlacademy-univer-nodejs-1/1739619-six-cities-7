const OBJECT_ID_LENGTH = 24;

export const OfferLimits = {
  Title: { MinimumLength: 10, MaximumLength: 100 },
  Description: { MinimumLength: 20, MaximumLength: 1024 },
  Images: { Count: 6 },
  Rooms: { Minimum: 1, Maximum: 8 },
  Guests: { Minimum: 1, Maximum: 10 },
  Price: { Minimum: 100, Maximum: 100000 },
  Amenities: { MinimumCount: 1 },
} as const;

export const UserLimits = {
  Name: { MinimumLength: 1, MaximumLength: 15 },
  Password: { MinimumLength: 6, MaximumLength: 12 },
} as const;

export const CommentLimits = {
  MaximumCount: 50,
  MinimumLength: 5,
  MaximumLength: 1024,
} as const;

export const RatingLimits = {
  Minimum: 1,
  Maximum: 5,
  DecimalPlaces: 1,
} as const;

export const CoordinateLimits = {
  Latitude: { Minimum: -90, Maximum: 90 },
  Longitude: { Minimum: -180, Maximum: 180 },
} as const;

export const ObjectIdSettings = {
  Length: OBJECT_ID_LENGTH,
  Pattern: new RegExp(`^[a-f\\d]{${OBJECT_ID_LENGTH}}$`, 'i'),
} as const;

export const UpdateLimits = {
  MinimumFields: 1,
} as const;
