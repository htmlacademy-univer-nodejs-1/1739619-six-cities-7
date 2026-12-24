const IMAGE_FILENAME_ALIASES = new Map<string, string>([
  ['room-01.jpg', 'room.jpg'],
  ['house-01.jpg', 'apartment-03.jpg'],
  ['hotel-01.jpg', 'apartment-01.jpg'],
  ['loft-01.jpg', 'studio-01.jpg'],
  ['user-1.jpg', 'avatar-angelina.jpg'],
  ['user-2.jpg', 'avatar-max.jpg'],
  ['user-3.jpg', 'avatar-angelina.jpg'],
  ['user-4.jpg', 'avatar-max.jpg'],
  ['user-5.jpg', 'avatar-angelina.jpg'],
]);

export function generateRandomValue(minimum: number, maximum: number, decimalPlaces = 0) {
  return +((Math.random() * (maximum - minimum)) + minimum).toFixed(decimalPlaces);
}

export function getRandomItems<T>(items: T[]):T[] {
  const startPosition = generateRandomValue(0, items.length - 1);
  const endPosition = startPosition + generateRandomValue(startPosition, items.length);
  return items.slice(startPosition, endPosition);
}

export function getRandomItem<T>(items: T[]):T {
  return items[generateRandomValue(0, items.length - 1)];
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '';
}

export function getImageUrl(imagePath: string): string {
  const resolvedPath = IMAGE_FILENAME_ALIASES.get(imagePath) ?? imagePath;
  const pathname = resolvedPath.includes('/') ? resolvedPath : `/static/${resolvedPath}`;
  return new URL(pathname, process.env.PUBLIC_URL).href;
}
