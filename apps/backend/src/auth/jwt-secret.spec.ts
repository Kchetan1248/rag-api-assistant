describe('getJwtSecret', () => {
  const original = process.env.JWT_SECRET;

  afterEach(() => {
    if (original === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = original;
    jest.resetModules();
  });

  it('uses JWT_SECRET when it is set', () => {
    process.env.JWT_SECRET = 'from-env';
    const { getJwtSecret } = require('./jwt-secret');
    expect(getJwtSecret()).toBe('from-env');
  });

  it('never falls back to a hard-coded secret', () => {
    delete process.env.JWT_SECRET;
    const { getJwtSecret } = require('./jwt-secret');
    const secret = getJwtSecret();
    expect(secret).toHaveLength(64);
    expect(secret).not.toContain('fallback');
    expect(getJwtSecret()).toBe(secret); // stable for the whole process
  });
});
