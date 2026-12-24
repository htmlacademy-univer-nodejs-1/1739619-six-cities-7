export interface Logger {
  logInfo(message: string, ...parameters: unknown[]): void;
  warn(message: string, ...parameters: unknown[]): void;
  logError(message: string, error: Error, ...parameters: unknown[]): void;
  debug(message: string, ...parameters: unknown[]): void;
}
