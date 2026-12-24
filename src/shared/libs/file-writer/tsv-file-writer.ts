import { WriteStream } from 'node:fs';
import { createWriteStream } from 'node:fs';
import { finished } from 'node:stream/promises';
import { FileWriter } from './file-writer.interface.js';

export class TSVFileWriter implements FileWriter {
  private readonly stream: WriteStream;
  private error: Error | null = null;

  constructor(filename: string) {
    this.stream = createWriteStream(filename, {
      flags: 'w',
      encoding: 'utf8',
      autoClose: true,
    });
    this.stream.on('error', (err) => {
      this.error = err;
    });
  }

  public async write(row: string): Promise<void> {
    if (this.error) {
      throw this.error;
    }
    await new Promise<void>((resolve, reject) => {
      this.stream.write(`${row}\n`, (err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
  }

  public async close(): Promise<void> {
    this.stream.end();
    await finished(this.stream);
  }
}
