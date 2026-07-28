import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import KycVerification from './components/KycVerification';

test('renders deepidv KYC verification heading and initial status', () => {
  render(<App />);
  const heading = screen.getByRole('heading', { name: /^deepidv KYC Verification$/i });
  expect(heading).toBeInTheDocument();

  const statusBadge = screen.getByText(/deepidv Status: UNVERIFIED/i);
  expect(statusBadge).toBeInTheDocument();
});

test('disables todo input when user is not verified with deepidv', () => {
  render(<App />);
  const input = screen.getByPlaceholderText(/Complete deepidv KYC to enable todo input/i);
  expect(input).toBeDisabled();
});

test('allows verification and enables todo input when deepidv KYC completes', async () => {
  render(<App />);

  const startButton = screen.getByRole('button', { name: /Start deepidv KYC Verification/i });
  fireEvent.click(startButton);

  const completeButton = await screen.findByRole('button', { name: /Complete deepidv KYC/i });
  fireEvent.click(completeButton);

  const verifiedBadge = screen.getByText(/deepidv Status: VERIFIED/i);
  expect(verifiedBadge).toBeInTheDocument();

  const input = screen.getByPlaceholderText(/Add A Todo Item/i);
  expect(input).not.toBeDisabled();
});

test('initiates session via deepidv API endpoint when API key is configured', async () => {
  const originalEnv = process.env;
  process.env = {
    ...originalEnv,
    REACT_APP_DEEPIDV_API_KEY: 'test_api_key_123',
    REACT_APP_DEEPIDV_WORKFLOW_ID: 'test_wf_456'
  };

  const fakeFetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      data: {
        id: 'session-test-789',
        status: 'PENDING',
        url: 'https://verify.deepidv.com/session/session-test-789'
      }
    })
  });
  global.fetch = fakeFetch;

  const handleStatusChange = jest.fn();
  render(
    <KycVerification
      kycStatus="UNVERIFIED"
      isVerified={false}
      onStatusChange={handleStatusChange}
    />
  );

  const startButton = screen.getByRole('button', { name: /Start deepidv KYC Verification/i });
  fireEvent.click(startButton);

  await waitFor(() => {
    expect(fakeFetch).toHaveBeenCalledWith(
      'https://api.deepidv.com/v1/sessions',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Authorization': 'Bearer test_api_key_123',
          'Content-Type': 'application/json'
        })
      })
    );
  });

  expect(handleStatusChange).toHaveBeenCalledWith(
    expect.objectContaining({
      status: 'PENDING',
      isVerified: false,
      sessionId: 'session-test-789'
    })
  );

  process.env = originalEnv;
});
