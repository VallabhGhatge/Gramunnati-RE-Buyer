import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WishlistItem {
  id: number;
  userId: number;
  variantId: number;
  createdAt: string;
  createdBy: string | null;
  variant: {
    id: number;
    variantName: string;
    description: string;
    stock: number;
    tags: string[];
    productId: number;
    createdAt: string;
    updatedAt: string;
    isActive: boolean;
    status: string;
    price: number;
    product: {
      id: number;
      productName: string;
      category: string;
      status: string;
      isActive: boolean;
      sellerId: number;
      createdAt: string;
      updatedAt: string;
      uploadedAt: string;
      uploadedBy: string;
      deactivationInfo: string | null;
      rejectionInfo: string | null;
      productMasterId: number;
    };
    variantFiles: Array<{
      id: number;
      url: string;
      variantId: number;
      uploadedAt: string;
    }>;
  };
}

interface WishlistState {
  items: WishlistItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: WishlistState = {
  items: [],
  isLoading: false,
  error: null,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    setWishlistItems: (state, action: PayloadAction<WishlistItem[]>) => {
      state.items = action.payload;
    },
    addWishlistItem: (state, action: PayloadAction<WishlistItem>) => {
      state.items.push(action.payload);
    },
    removeWishlistItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(item => item.variantId !== action.payload);
    },
    clearWishlist: (state) => {
      state.items = [];
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setWishlistItems,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
  setLoading,
  setError,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
