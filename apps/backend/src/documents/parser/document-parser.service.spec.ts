import { BadRequestException } from '@nestjs/common';
import { mkdtemp, writeFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { DocumentParserService } from './document-parser.service';

describe('DocumentParserService', () => {
  const parser = new DocumentParserService();
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), 'parser-test-'));
  });

  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  async function file(name: string, content: string) {
    const path = join(dir, name);
    await writeFile(path, content);
    return path;
  }

  it('returns markdown as-is', async () => {
    const path = await file('doc.md', '# Title\n\nBody');
    await expect(parser.parseFile(path)).resolves.toBe('# Title\n\nBody');
  });

  it('returns plain text and CSV as-is', async () => {
    await expect(parser.parseFile(await file('a.txt', 'hello'))).resolves.toBe('hello');
    await expect(parser.parseFile(await file('a.csv', 'id,name\n1,a'))).resolves.toBe('id,name\n1,a');
  });

  it('pretty-prints JSON', async () => {
    const path = await file('spec.json', '{"a":1,"b":[2]}');
    const out = await parser.parseFile(path);
    expect(JSON.parse(out)).toEqual({ a: 1, b: [2] });
    expect(out).toContain('\n  "a": 1');
  });

  it('rejects invalid JSON', async () => {
    const path = await file('bad.json', '{not json');
    await expect(parser.parseFile(path)).rejects.toThrow();
  });

  it('normalises YAML', async () => {
    const path = await file('spec.yaml', 'openapi:   "3.0.0"\ninfo: {title: Demo}');
    const out = await parser.parseFile(path);
    expect(out).toContain('openapi: 3.0.0');
    expect(out).toContain('title: Demo');
  });

  it('rejects unsupported extensions', async () => {
    const path = await file('image.png', 'x');
    await expect(parser.parseFile(path)).rejects.toBeInstanceOf(BadRequestException);
  });
});
