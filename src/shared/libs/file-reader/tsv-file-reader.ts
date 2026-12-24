import EventEmitter from 'node:events';
import { createReadStream } from 'node:fs';
import { FileReader } from './file-reader.interface.js';

const CHUNK_SIZE = 16384;

export class TSVFileReader extends EventEmitter implements FileReader {
  constructor(private readonly filename: string) {
    super();
  }

  private async processLine(line: string): Promise<void> {
    await new Promise<void>((resolve) => {
      this.emit('line', line, resolve);
    });
  }

  public async read(): Promise<void> {
    const readStream = createReadStream(this.filename, {
      highWaterMark: CHUNK_SIZE,
      encoding: 'utf8',
    });

    let remainingData = '';
    let importedRowCount = 0;

    for await (const chunk of readStream) {
      remainingData += chunk.toString();
      let nextLinePosition = remainingData.indexOf('\n');

      while (nextLinePosition >= 0) {
        const completeRow = remainingData.slice(0, nextLinePosition + 1);
        remainingData = remainingData.slice(nextLinePosition + 1);
        importedRowCount++;

        await this.processLine(completeRow);
        nextLinePosition = remainingData.indexOf('\n');
      }
    }

    if (remainingData.length > 0) {
      importedRowCount++;
      await this.processLine(remainingData);
    }

    this.emit('end', importedRowCount);
  }
}
