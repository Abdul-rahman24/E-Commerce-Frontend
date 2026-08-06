import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import OrderSuccess from './OrderSuccess';

describe('OrderSuccess Component', () => {
  it('renders the success layout and dynamic order ID correctly', () => {
    // 1. Render the component with a mock Order ID
    const mockOrderId = "ORD-777-TEST";
    render(<OrderSuccess orderId={mockOrderId} onContinueShopping={() => {}} />);
    
    // 2. Verify static text is present
    expect(screen.getByText('Order Confirmed!')).toBeInTheDocument();
    expect(screen.getByText(/Thank you for your purchase/i)).toBeInTheDocument();
    expect(screen.getByText('Order Reference')).toBeInTheDocument();
    
    // 3. Verify the dynamic Order ID is injected correctly
    expect(screen.getByText(mockOrderId)).toBeInTheDocument();
  });

  it('triggers the onContinueShopping callback when the button is clicked', () => {
    // 1. Create a mock function to track clicks
    const handleContinue = vi.fn();
    render(<OrderSuccess orderId="ORD-123" onContinueShopping={handleContinue} />);
    
    // 2. Find the button and simulate a user click
    const button = screen.getByText('Continue Shopping');
    fireEvent.click(button);
    
    // 3. Verify the function was executed exactly once
    expect(handleContinue).toHaveBeenCalledTimes(1);
  });
});