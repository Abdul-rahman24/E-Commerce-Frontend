import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ProductList from './ProductList';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  fetchProducts: vi.fn(),
  addToCart: vi.fn(),
  searchCatalog: vi.fn(),
}));

describe('ProductList Component', () => {
  const mockProducts = [
    { id: 'p1', name: 'Mechanical Keyboard', price: 89.99, category: 'Peripherals', stock: 10 },
    { id: 'p2', name: 'Gaming Mouse', price: 49.99, category: 'Peripherals', stock: 15 }
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and displays products on mount', async () => {
    apiService.fetchProducts.mockResolvedValueOnce({ data: mockProducts });

    render(<ProductList />);

    await waitFor(() => {
      expect(screen.getByText('Mechanical Keyboard')).toBeInTheDocument();
      expect(screen.getByText('Gaming Mouse')).toBeInTheDocument();
    });
  });

  it('triggers onProductClick when a product card is clicked', async () => {
    const handleProductClick = vi.fn();
    apiService.fetchProducts.mockResolvedValueOnce({ data: mockProducts });

    render(<ProductList onProductClick={handleProductClick} />);

    await waitFor(() => {
      const productCard = screen.getByText('Mechanical Keyboard');
      fireEvent.click(productCard);
      expect(handleProductClick).toHaveBeenCalledWith(mockProducts[0]);
    });
  });
});