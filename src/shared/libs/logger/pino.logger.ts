import { Logger as PinoInstance, pino, transport } from 'pino';
import { injectable } from 'inversify';
import { resolve } from 'node:path';
import { Logger } from './logger.interface.js';
import { getCurrentModuleDirectoryPath } from '../../helpers/index.js';

const LOG_FILE_PATH = 'logs/rest.log';

@injectable()
export class PinoLogger implements Logger {
  private readonly logger: PinoInstance;

  constructor() {
    const modulePath = getCurrentModuleDirectoryPath();
    const destination = resolve(modulePath, '../../../', LOG_FILE_PATH);

    const multiTransport = transport({
      targets: [
        {
          target: 'pino/file',
          options: {destination},
          level: 'debug'
        },
        {
          target: 'pino/file',
          options: {},
          level: 'info',
        }
      ],
    });

    this.logger = pino({}, multiTransport);
    this.logger.info('Logger created!');
  }

  public debug(message: string, ...parameters: unknown[]): void {
    this.logger.debug(message, ...parameters);
  }

  public logError(message: string, error: Error, ...parameters: unknown[]): void {
    this.logger.error(error, message, ...parameters);
  }

  public logInfo(message: string, ...parameters: unknown[]): void {
    this.logger.info(message, ...parameters);
  }

  public warn(message: string, ...parameters: unknown[]): void {
    this.logger.warn(message, ...parameters);
  }
}
