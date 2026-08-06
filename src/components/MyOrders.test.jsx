import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import MyOrders from './MyOrders';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  fetchUserOrders: vi.fn(),
  fetchProducts: vi.fn(),
}));

describe('MyOrders Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially and then shows empty orders message', async () => {
    apiService.fetchUserOrders.mockResolvedValueOnce([]);
    apiService.fetchProducts.mockResolvedValueOnce({ data: [] });

    render(<MyOrders onBackToShopping={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('No orders placed yet')).toBeInTheDocument();
    });
  });

  it('renders user orders list correctly', async () => {
    const mockOrders = [
      {
        order_id: 'ORD-1001',
        total_amount: 150.00,
        created_at: '2026-08-01T10:00:00Z',
        items: [{ product_id: 'p1', name: 'Wireless Headphones', price: 150.00, quantity: 1 }]
      }
    ];

    apiService.fetchUserOrders.mockResolvedValueOnce(mockOrders);
    apiService.fetchProducts.mockResolvedValueOnce({ data: [] });

    render(<MyOrders onBackToShopping={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Your Deliveries')).toBeInTheDocument();
      // FIX: $150.00 appears as total and item price
      expect(screen.getAllByText('$150.00').length).toBeGreaterThan(0);
      expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
    });
  });

  it('triggers onBackToShopping callback when clicking continue shopping', async () => {
    const handleBack = vi.fn();
    apiService.fetchUserOrders.mockResolvedValueOnce([]);
    apiService.fetchProducts.mockResolvedValueOnce({ data: [] });

    render(<MyOrders onBackToShopping={handleBack} />);

    await waitFor(() => {
      const button = screen.getByText('← Continue Shopping');
      fireEvent.click(button);
      expect(handleBack).toHaveBeenCalledTimes(1);
    });
  });
});