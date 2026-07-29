import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App component', () => {
  test('renders deepidv KYC verification section and todo input', () => {
    render(<App />);
    expect(screen.getByText('deepidv KYC Verification')).toBeInTheDocument();
    expect(screen.getByText('todo input')).toBeInTheDocument();
  });
});
