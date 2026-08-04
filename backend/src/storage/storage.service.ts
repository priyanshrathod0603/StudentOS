export class StorageService {
  async upload(_fileName: string, _buffer: Buffer) {
    return { path: 'storage://placeholder' };
  }
}
