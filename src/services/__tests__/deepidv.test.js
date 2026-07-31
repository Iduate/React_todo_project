import {
  getDeepIdvApiKey,
  createCheckoutVerificationSession,
  verifyIdentityBeforeCheckout,
} from '../deepidv';

describe('deepidv service', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  test('reads deepidv API key from REACT_APP_DEEPIDV_API_KEY environment variable', () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test_deepidv_api_key';
    expect(getDeepIdvApiKey()).toBe('test_deepidv_api_key');
  });

  test('reads deepidv API key from DEEPIDV_API_KEY environment variable if REACT_APP_DEEPIDV_API_KEY is not set', () => {
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    process.env.DEEPIDV_API_KEY = 'test_deepidv_api_key';
    expect(getDeepIdvApiKey()).toBe('test_deepidv_api_key');
  });

  test('throws error when deepidv API key environment variable is not configured', async () => {
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    delete process.env.DEEPIDV_API_KEY;
    await expect(createCheckoutVerificationSession()).rejects.toThrow(
      'deepidv API key is not configured'
    );
  });

  test('creates a checkout verification session with test credential', async () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test_deepidv_api_key';

    const mockSession = {
      id: 'sess_123',
      status: 'VERIFIED',
      verified: true,
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(mockSession),
    });

    const result = await createCheckoutVerificationSession({
      email: 'user@example.com',
      externalId: 'checkout_001',
    });

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.deepidv.com/v1/sessions',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'test_deepidv_api_key',
        },
      })
    );
    expect(result).toEqual(mockSession);
  });

  test('verifies identity before checkout using deepidv session', async () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test_deepidv_api_key';

    const mockSession = {
      id: 'sess_456',
      status: 'VERIFIED',
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(mockSession),
    });

    const verification = await verifyIdentityBeforeCheckout({
      email: 'checkout_user@example.com',
    });

    expect(verification.verified).toBe(true);
    expect(verification.sessionId).toBe('sess_456');
  });
});
