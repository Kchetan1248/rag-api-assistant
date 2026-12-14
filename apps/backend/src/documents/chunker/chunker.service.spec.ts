import { ChunkerService } from './chunker.service';

describe('ChunkerService', () => {
  const chunker = new ChunkerService();

  it('keeps short text in a single chunk', async () => {
    await expect(chunker.chunkText('short text')).resolves.toEqual(['short text']);
  });

  it('splits long text into chunks no larger than chunkSize', async () => {
    const text = Array.from({ length: 200 }, (_, i) => `Sentence number ${i}.`).join(' ');
    const chunks = await chunker.chunkText(text, 200, 40);
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(200);
  });

  it('overlaps consecutive chunks', async () => {
    const text = Array.from({ length: 100 }, (_, i) => `word${i}`).join(' ');
    const [first, second] = await chunker.chunkText(text, 100, 30);
    const tail = first.split(' ').slice(-2).join(' ');
    expect(second.startsWith(tail) || second.includes(tail)).toBe(true);
  });

  it('prefers paragraph boundaries', async () => {
    const para = 'x'.repeat(80);
    const chunks = await chunker.chunkText(`${para}\n\n${para}`, 100, 0);
    expect(chunks).toEqual([para, para]);
  });
});
