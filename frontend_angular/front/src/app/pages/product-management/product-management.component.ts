// product-management.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
}

interface NewProduct {
  name: string;
  description: string;
  price: number;
}

@Component({
  selector: 'app-product-management',
  templateUrl: './product-management.component.html',
  styleUrls: ['./product-management.component.css']
})
export class ProductManagementComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  paginatedProducts: Product[] = [];
  newProduct: NewProduct = { name: '', description: '', price: 0 };
  selectedImage: File | null = null;
  
  // Pagination properties
  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;
  pages: number[] = [];
  maxVisiblePages = 5;

  // Loading states
  isSubmitting = false;
  isUpdating = false;
  isDeleting = false;
  isLoading = true;

  // Toast notifications
  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  // RxJS subject for component destruction
  private destroy$ = new Subject<void>();

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all products from the service
   */
  loadProducts(): void {
    this.isLoading = true;
    this.productService.getProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Product[]) => {
          this.products = data;
          this.setupPagination();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading products:', error);
          this.showToast('Error loading products', 'error');
          this.isLoading = false;
        }
      });
  }

  /**
   * Setup pagination based on current products
   */
  setupPagination(): void {
    this.totalPages = Math.ceil(this.products.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    
    // Ensure current page is valid
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    }
    
    this.updatePaginatedProducts();
  }

  /**
   * Update the products displayed on current page
   */
  updatePaginatedProducts(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedProducts = this.products.slice(startIndex, endIndex);
  }

  /**
   * Navigate to specific page
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.updatePaginatedProducts();
      this.scrollToTable();
    }
  }

  /**
   * Go to previous page
   */
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedProducts();
      this.scrollToTable();
    }
  }

  /**
   * Go to next page
   */
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedProducts();
      this.scrollToTable();
    }
  }

  /**
   * Get pages to display in pagination (with ellipsis logic)
   */
  getDisplayPages(): number[] {
    if (this.totalPages <= this.maxVisiblePages) {
      return this.pages;
    }

    const half = Math.floor(this.maxVisiblePages / 2);
    let start = Math.max(1, this.currentPage - half);
    let end = Math.min(this.totalPages, start + this.maxVisiblePages - 1);

    if (end - start + 1 < this.maxVisiblePages) {
      start = Math.max(1, end - this.maxVisiblePages + 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  /**
   * Scroll to table section after page change
   */
  private scrollToTable(): void {
    const tableElement = document.querySelector('.table-section');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /**
   * Handle file selection for new product
   */
  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const file = target.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.showToast('Please select a valid image file', 'error');
        target.value = '';
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.showToast('Image size must be less than 5MB', 'error');
        target.value = '';
        return;
      }

      this.selectedImage = file;
    }
  }

  /**
   * Add new product
   */
  addProduct(): void {
    if (!this.validateNewProduct()) {
      return;
    }

    this.isSubmitting = true;

    this.productService.addProductWithImage(this.newProduct, this.selectedImage!)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
          this.showToast('Product added successfully!', 'success');
          this.isSubmitting = false;
        },
        error: (error) => {
          console.error('Error adding product:', error);
          this.showToast('Error adding product. Please try again.', 'error');
          this.isSubmitting = false;
        }
      });
  }

  /**
   * Update existing product
   */
  updateProduct(product: Product): void {
    if (!this.validateProduct(product)) {
      return;
    }

    this.isUpdating = true;

    this.productService.updateProduct(product.id, product)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.showToast('Product updated successfully!', 'success');
          this.isUpdating = false;
        },
        error: (error) => {
          console.error('Error updating product:', error);
          this.showToast('Error updating product. Please try again.', 'error');
          this.isUpdating = false;
        }
      });
  }

  /**
   * Delete product with confirmation
   */
  deleteProduct(id: number): void {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    this.isDeleting = true;

    this.productService.deleteProduct(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadProducts();
          this.showToast('Product deleted successfully!', 'success');
          this.isDeleting = false;
          
          // Adjust current page if necessary
          if (this.paginatedProducts.length === 1 && this.currentPage > 1) {
            this.currentPage--;
            this.updatePaginatedProducts();
          }
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          this.showToast('Error deleting product. Please try again.', 'error');
          this.isDeleting = false;
        }
      });
  }

  /**
   * Validate new product before submission
   */
  private validateNewProduct(): boolean {
    if (!this.newProduct.name?.trim()) {
      this.showToast('Product name is required', 'error');
      return false;
    }

    if (!this.newProduct.description?.trim()) {
      this.showToast('Product description is required', 'error');
      return false;
    }

    if (!this.newProduct.price || this.newProduct.price <= 0) {
      this.showToast('Please enter a valid price', 'error');
      return false;
    }

    if (!this.selectedImage) {
      this.showToast('Please select an image', 'error');
      return false;
    }

    return true;
  }

  /**
   * Validate existing product during update
   */
  private validateProduct(product: Product): boolean {
    if (!product.name?.trim()) {
      this.showToast('Product name cannot be empty', 'error');
      return false;
    }

    if (!product.description?.trim()) {
      this.showToast('Product description cannot be empty', 'error');
      return false;
    }

    if (!product.price || product.price <= 0) {
      this.showToast('Price must be greater than 0', 'error');
      return false;
    }

    return true;
  }

  /**
   * Reset the form after successful submission
   */
  private resetForm(): void {
    this.newProduct = { name: '', description: '', price: 0 };
    this.selectedImage = null;
    
    // Reset file input
    const fileInput = document.querySelector('#productImage') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  /**
   * Show toast notification
   */
  private showToast(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
    
    // Auto hide toast after 4 seconds
    setTimeout(() => {
      this.toastMessage = '';
    }, 4000);
  }

  /**
   * Track by function for ngFor optimization
   */
  trackByProductId(index: number, product: Product): number {
    return product.id;
  }

  /**
   * Utility method for Math.min in template
   */
  getMathMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  /**
   * Get formatted price for display
   */
  getFormattedPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  }

  /**
   * Handle Enter key in form inputs
   */
  onEnterKey(event: KeyboardEvent, action: () => void): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      action();
    }
  }

  /**
   * Set items per page and refresh pagination
   */
  setItemsPerPage(count: number): void {
    this.itemsPerPage = count;
    this.currentPage = 1;
    this.setupPagination();
  }

  /**
   * Export products data (could be extended for CSV/PDF export)
   */
  exportProducts(): void {
    const dataStr = JSON.stringify(this.products, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `products_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    this.showToast('Products exported successfully!', 'success');
  }

  /**
   * Bulk delete selected products (could be extended)
   */
  bulkDeleteProducts(productIds: number[]): void {
    if (productIds.length === 0) {
      this.showToast('No products selected', 'error');
      return;
    }

    const confirmMessage = `Are you sure you want to delete ${productIds.length} product(s)?`;
    if (!confirm(confirmMessage)) {
      return;
    }

    // This would need to be implemented in the service
    // this.productService.bulkDeleteProducts(productIds).subscribe(...)
  }
}