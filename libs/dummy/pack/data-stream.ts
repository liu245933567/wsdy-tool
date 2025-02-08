import iconv from 'iconv-lite';

/**
 * 提供读取数据的相关接
 * @param data
 * @param start
 * @param end
 */
export class DataStream {
  data: Buffer;
  pos: number;
  start: number;
  end: number;
  putLen: number;
  haveError: boolean;

  constructor(data: Buffer, start: number, end: number) {
    this.data = data;
    this.pos = start;
    this.start = start;
    this.end = end;
    this.putLen = 0;
    this.haveError = this.start >= this.end || this.end > data.length;
  }

  getDataLen() {
    if (this.end >= this.pos) {
      return this.end - this.pos;
    }

    return 0;
  }

  readUInt8() {
    if (this.haveError || this.pos >= this.end) {
      this.haveError = true;
      return 0;
    }

    return this.data.readUInt8(this.pos++);
  }

  readUInt16BE() {
    if (this.haveError || this.pos + 2 > this.end) {
      this.haveError = true;
      return 0;
    }

    const v = this.data.readUInt16BE(this.pos);
    this.pos += 2;
    return v;
  }

  readUInt32BE() {
    if (this.haveError || this.pos + 4 > this.end) {
      this.haveError = true;
      return 0;
    }

    const v = this.data.readUInt32BE(this.pos);
    this.pos += 4;
    return v;
  }

  readString(encoding: BufferEncoding, len: number) {
    if (this.haveError || this.pos + len > this.end) {
      this.haveError = true;
      return '';
    }

    const end = len > 0 ? this.pos + len : this.end;
    const v = this.data.toString(encoding, this.pos, end);
    this.pos = end;
    return v;
  }

  readBuf8() {
    const len = this.readUInt8();
    if (0 === len) {
      return null;
    }

    const buf = Buffer.alloc(len);
    this.copy(buf, 0, len);
    if (this.haveError) {
      return null;
    }

    const str = iconv.decode(buf, 'gbk');

    return str;
  }

  copy(desBuf: Buffer, desBufPos: number, len: number) {
    if (this.haveError || this.pos + len > this.end) {
      this.haveError = true;
      return;
    }

    const end = len > 0 ? this.pos + len : this.end;
    this.data.copy(desBuf, desBufPos, this.pos, end);
    this.pos = end;
  }

  getChar = () => this.readUInt8();
  getShort = () => this.readUInt16BE();
  getLong = () => this.readUInt32BE();

  getSignedChar() {
    if (this.haveError || this.pos >= this.end) {
      this.haveError = true;
      return 0;
    }

    return this.data.readInt8(this.pos++);
  }

  getSignedShort() {
    if (this.haveError || this.pos + 2 > this.end) {
      this.haveError = true;
      return 0;
    }

    const v = this.data.readInt16BE(this.pos);
    this.pos += 2;
    return v;
  }

  getSignedLong() {
    if (this.haveError || this.pos + 4 > this.end) {
      this.haveError = true;
      return 0;
    }

    const v = this.data.readInt32BE(this.pos);
    this.pos += 4;
    return v;
  }

  getString = () => this.readBuf8();
  getString2() {
    const len = this.getShort();
    if (0 == len) {
      return null;
    }

    const buf = Buffer.alloc(len);
    this.copy(buf, 0, len);
    if (this.haveError) {
      return null;
    }

    const str = iconv.decode(buf, 'gbk');

    return str;
  }

  getString4() {
    const len = this.getLong();
    if (0 == len) {
      return null;
    }

    const buf = Buffer.alloc(len);
    this.copy(buf, 0, len);
    if (this.haveError) {
      return null;
    }

    const str = iconv.decode(buf, 'gbk');

    return str;
  }

  putChar(v: number) {
    const idx = this.pos + this.putLen;
    if (idx >= this.end)
      // 满了
      return false;

    this.data.writeUInt8(v, idx);
    this.putLen += 1;
    return true;
  }

  putShort(v: number) {
    const idx = this.pos + this.putLen;
    if (idx + 1 >= this.end)
      // 满了
      return false;

    this.data.writeUInt16BE(v, idx);
    this.putLen += 2;
    return true;
  }

  putLong(v: number) {
    const idx = this.pos + this.putLen;
    if (idx + 3 >= this.end)
      // 满了
      return false;

    this.data.writeUInt32BE(v, idx);
    this.putLen += 4;
    return true;
  }

  putString(v: string | Buffer) {
    if (typeof v == 'string') {
      v = iconv.encode(v, 'gbk');
    }

    console.log('v ===========', v);

    this.putChar(v.length);

    const idx = this.pos + this.putLen;
    if (idx + v.length > this.end)
      // 满了
      return false;

    v.copy(this.data, idx);
    this.putLen += v.length;
    return true;
  }

  putString2(v: string | Buffer) {
    if (typeof v == 'string') {
      v = iconv.encode(v, 'gbk');
    }

    this.putShort(v.length);

    const idx = this.pos + this.putLen;
    if (idx + v.length > this.end)
      // 满了
      return false;

    v.copy(this.data, idx);
    this.putLen += v.length;
    return true;
  }

  putString4(v: string | Buffer) {
    if (typeof v == 'string') {
      v = iconv.encode(v, 'gbk');
    }

    this.putLong(v.length);

    const idx = this.pos + this.putLen;
    if (idx + v.length > this.end)
      // 满了
      return false;

    v.copy(this.data, idx);
    this.putLen += v.length;
    return true;
  }

  /**
   * 写入十六进制字符串
   * @param v '00 00 00 00'
   */
  putHex(v: string) {
    const arr = v.split(' ');
    for (const item of arr) {
      this.putChar(parseInt(item, 16));
    }

    return true;
  }

  getPutLen() {
    return this.putLen;
  }

  skip(len: number) {
    if (this.haveError || this.pos + len > this.end) {
      this.haveError = true;
      return;
    }

    this.pos += len;
  }
}
