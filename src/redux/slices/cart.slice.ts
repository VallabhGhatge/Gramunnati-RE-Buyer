import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  id: number;
  userId: number;
  variantId?: number; // Optional - for regular products
  comboId?: number; // Optional - for combo products
  quantity: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  itemType?: 'product' | 'combo'; // Type to distinguish between product and combo
  // Additional fields for UI display
  productName?: string;
  variantName?: string;
  price?: number;
  originalPrice?: number; // For combo original price
  savedAmount?: number; // Amount saved in combo
  discountPercentage?: number; // Discount percentage for combo
  imageUrl?: string;
  comboItems?: any[]; // Combo items array
}

interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  // Cart summary from API
  subTotal: number;
  finalSubTotal: number;
  totalSaved: number;
  vatPercent: number;
  vatAmount: number;
  shippingFee: number;
  platformFee: number;
  handlingFee: number;
  total: number;
  finalTotal: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  subTotal: 0,
  finalSubTotal: 0,
  totalSaved: 0,
  vatAmount: 0,
  vatPercent: 0,
  shippingFee: 0,
  platformFee: 0,
  handlingFee: 0,
  total: 0,
  finalTotal: 0,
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
      finalSubTotal: number;
      total: number;
      finalTotal: number;
      totalSaved: number;
      vatPercent: number;
      vatAmount: number;
      shippingFee: number;
      platformFee: number;
      handlingFee: number;
    }>) => {
      state.totalItems = action.payload.totalQuantity;
      state.subTotal = action.payload.subTotal;
      state.finalSubTotal = action.payload.finalSubTotal;
      state.total = action.payload.total;
      state.finalTotal = action.payload.finalTotal;
      state.totalSaved = action.payload.totalSaved;
      state.vatPercent = action.payload.vatPercent;
      state.vatAmount = action.payload.vatAmount;
      state.shippingFee = action.payload.shippingFee;
      state.platformFee = action.payload.platformFee;
      state.handlingFee = action.payload.handlingFee;
    },
    addCartItem: (state, action: PayloadAction<CartItem>) => {
      // Check for existing item based on itemType
      const existingItem = action.payload.itemType === 'combo'
        ? state.items.find(item => item.comboId === action.payload.comboId)
        : state.items.find(item => item.variantId === action.payload.variantId);
      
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
      state.finalSubTotal = 0;
      state.totalSaved = 0;
      state.vatPercent = 0;
      state.vatAmount = 0;
      state.shippingFee = 0;
      state.platformFee = 0;
      state.handlingFee = 0;
      state.total = 0;
      state.finalTotal = 0;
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
