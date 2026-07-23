import { createKycSession, getKycSessionStatus } from './deepidvService';

describe('deepidvService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    global.fetch = jest.fn();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('throws error if REACT_APP_DEEPIDV_API_KEY is missing', async () => {
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    await expect(createKycSession({ email: 'test@example.com' })).rejects.toThrow(
      'deepidv API key is missing'
    );
  });

  it('creates a verification session when API key is present', async () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test_deepidv_api_key';
    const mockSession = { id: 'sess_123', status: 'PENDING', url: 'https://verify.deepidv.com/123' };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockSession
    });

    const result = await createKycSession({ email: 'user@example.com', phone: '1234567890' });

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.deepidv.com/v1/sessions',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': 'test_deepidv_api_key'
        }
      })
    );
    expect(result).toEqual(mockSession);
  });

  it('fetches session status by ID', async () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test_deepidv_api_key';
    const mockSession = { id: 'sess_123', status: 'VERIFIED' };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockSession
    });

    const result = await getKycSessionStatus('sess_123');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.deepidv.com/v1/sessions/sess_123',
      expect.objectContaining({
        method: 'GET',
        headers: {
          'x-api-key': 'test_deepidv_api_key'
        }
      })
    );
    expect(result).toEqual(mockSession);
  });
});
