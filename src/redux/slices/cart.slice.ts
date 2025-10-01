import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  id: number;
  userId: number;
  variantId: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  // Additional fields for UI display
  productName?: string;
  variantName?: string;
  price?: number;
  imageUrl?: string;
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  // Cart summary from API
  subTotal: number;
  vatAmount: number;
  shippingFee: number;
  total: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  subTotal: 0,
  vatAmount: 0,
  shippingFee: 0,
  total: 0,
  isLoading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
      state.totalItems = action.payload.reduce((sum, item) => sum + item.quantity, 0);
      state.totalPrice = action.payload.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
    },
    setCartSummary: (state, action: PayloadAction<{
      totalQuantity: number;
      subTotal: number;
      vatAmount: number;
      shippingFee: number;
      total: number;
    }>) => {
      state.totalItems = action.payload.totalQuantity;
      state.subTotal = action.payload.subTotal;
      state.vatAmount = action.payload.vatAmount;
      state.shippingFee = action.payload.shippingFee;
      state.total = action.payload.total;
    },
    addCartItem: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.items.find(item => item.variantId === action.payload.variantId);
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }
    },
    updateCartItemQuantity: (state, action: PayloadAction<{ cartItemId: number; quantity: number }>) => {
      const item = state.items.find(item => item.id === action.payload.cartItemId);
      if (item) {
        item.quantity = action.payload.quantity;
        state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
        state.totalPrice = state.items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
      }
    },
    removeCartItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
      state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.totalPrice = state.items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
    },
    clearCart: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.totalPrice = 0;
      state.subTotal = 0;
      state.vatAmount = 0;
      state.shippingFee = 0;
      state.total = 0;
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
  setCartItems,
  setCartSummary,
  addCartItem,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  setLoading,
  setError,
} = cartSlice.actions;

export default cartSlice.reducer;
