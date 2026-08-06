import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AccountInfo from './AccountInfo';

describe('AccountInfo Component', () => {
  // Clear localStorage before every test to ensure a clean slate
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders default fallback values when no user data is provided', () => {
    render(<AccountInfo user={null} onBackToStore={() => {}} />);
    
    // Verify default fallbacks are rendered correctly
    expect(screen.getByText('IDP Customer')).toBeInTheDocument();
    expect(screen.getByText('N/A')).toBeInTheDocument();
    expect(screen.getByText('+91 (Not Provided)')).toBeInTheDocument();
    expect(screen.getByText(/No shipping address on file/i)).toBeInTheDocument();
  });

  it('renders correctly populated user details from props and localStorage', () => {
    // Setup mock data
    const mockUser = { email: 'test@domain.com', username: 'TestUser' };
    const mockProfile = {
      fullName: 'Alice Developer',
      phone: '+91 98765 43210',
      address: '123 Cloud Street, Tech Park',
      joinedDate: '01/01/2026'
    };
    
    // Inject mock data into localStorage just like AuthPage.jsx does
    localStorage.setItem(`user_profile_test@domain.com`, JSON.stringify(mockProfile));

    render(<AccountInfo user={mockUser} onBackToStore={() => {}} />);
    
    // Verify the UI prioritized the localStorage data over the fallbacks
    expect(screen.getByText('Alice Developer')).toBeInTheDocument();
    expect(screen.getByText('test@domain.com')).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43210')).toBeInTheDocument();
    expect(screen.getByText('123 Cloud Street, Tech Park')).toBeInTheDocument();
    expect(screen.getByText(/01\/01\/2026/i)).toBeInTheDocument();
  });

  it('triggers onBackToStore callback when back button is clicked', () => {
    const handleBackToStore = vi.fn();
    render(<AccountInfo user={null} onBackToStore={handleBackToStore} />);
    
    // Find the button and simulate a user click
    const backButton = screen.getByText('← Back to Shopping');
    fireEvent.click(backButton);
    
    // Verify the function passed via props was executed exactly once
    expect(handleBackToStore).toHaveBeenCalledTimes(1);
  });
});