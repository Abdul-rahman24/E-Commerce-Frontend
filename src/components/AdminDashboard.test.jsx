import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AdminDashboard from './AdminDashboard';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  fetchProducts: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  deleteProduct: vi.fn(),
  overrideInventoryStock: vi.fn(),
}));

describe('AdminDashboard Component', () => {
  const mockProducts = [
    { product_id: 'p1', name: '4K Monitor', price: 299.99, stock: 50, sku: 'SKU-4K', category: 'Electronics' }
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders admin dashboard and system overview metrics', async () => {
    apiService.fetchProducts.mockResolvedValueOnce({ data: mockProducts });

    render(<AdminDashboard onBackToStore={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Admin Portal')).toBeInTheDocument();
      expect(screen.getByText('Master Product List')).toBeInTheDocument();
      expect(screen.getByText('4K Monitor')).toBeInTheDocument();
    });
  });

  it('switches navigation tabs to Create Product view', async () => {
    apiService.fetchProducts.mockResolvedValueOnce({ data: mockProducts });

    render(<AdminDashboard onBackToStore={() => {}} />);

    await waitFor(() => {
      const createTabBtn = screen.getByRole('button', { name: /Create Product/i });
      fireEvent.click(createTabBtn);
      expect(screen.getByText('Fill out the details below. Inventory will be initialized automatically.')).toBeInTheDocument();
    });
  });

  it('triggers onBackToStore callback when exit button is clicked', async () => {
    const handleExit = vi.fn();
    apiService.fetchProducts.mockResolvedValueOnce({ data: [] });

    render(<AdminDashboard onBackToStore={handleExit} />);

    await waitFor(() => {
      const exitBtn = screen.getByText('← Exit to Store');
      fireEvent.click(exitBtn);
      expect(handleExit).toHaveBeenCalledTimes(1);
    });
  });
});