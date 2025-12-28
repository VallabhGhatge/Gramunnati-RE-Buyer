import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { storage } from '../../hooks/useMMKVStorage';
import { getTrackingId, getDeviceId } from '../../utils/device';
import { ComplaintsListResponse, CreateComplaintRequest, CreateComplaintResponse } from '../../types/complaint.type';
import { triggerLogout } from '../../context/AuthContext';

// Types for request and response
interface RequestMetadata {
  trackingId: string;
}

interface BaseResponse {
  md: RequestMetadata;
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

interface SendOtpRequest {
  md: RequestMetadata;
  r: {
    phone: string;
  };
}

interface SendOtpResponse extends BaseResponse {
  r: {
    data: {
      message: string;
    };
  };
}

interface VerifyOtpRequest {
  md: RequestMetadata;
  r: {
    phone: string;
    otp: string;
    role: string;
    selected_language: string;
    deviceId: string;
  };
}

interface VerifyOtpResponse extends BaseResponse {
  r: {
    data: {
      message: string;
      access_token: string;
    };
  };
}

interface OnboardingStatusResponse extends BaseResponse {
  r: {
    data: {
      onboarding_completed: boolean;
    };
  };
}

interface UpdateProfileRequest {
  md: RequestMetadata;
  r: {
    first_name: string;
    last_name: string;
    email: string;
    address_line_1: string;
    state: string;
    city: string;
    postal_code: string;
    selected_language: string;
  };
}

interface UpdateProfileResponse extends BaseResponse {
  r: {
    data: {
      message: string;
      user: {
        id: number;
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        selected_language: string;
        role: string;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
        refresh_token: string;
        onboarded_at: string;
      };
    };
  };
}

interface Crop {
  id: number;
  name: string;
  image_url: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface CropListResponse extends BaseResponse {
  r: {
    data: Crop[];
  };
}

interface ProductVariant {
  id: number;
  productId: number;
  name?: string;
  variantName?: string;
  description: string;
  price: number;
  salePrice?: number;
  stock: number;
  weight?: number;
  weightUnit?: string;
  images?: string[];
  isActive: boolean;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
  variantFiles?: any;
  offers?: any[];
  finalPrice?: number;
  offerPercentage?: number | null;
  tags?: string[];
  isDeleted?: boolean;
  status?: string;
}

interface ComboItem {
  type: string;
  id: number;
  productName: string;
  category: string;
  productFiles?: any[];
  variants: ProductVariant[];
}

interface Product {
  type: string;
  id: number;
  productName?: string;
  comboName?: string;
  description?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  images?: string[];
  isActive?: boolean;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
  variants?: ProductVariant[];
  // Combo specific fields
  comboPrice?: number;
  comboPercent?: number;
  offerPrice?: number;
  totalPrice?: number;
  comboFiles?: Array<{
    id: number;
    comboId: number;
    url: string;
    uploadedAt: string;
  }>;
  comboItems?: ComboItem[];
  // Product specific fields
  status?: string;
  sellerId?: number;
  productFiles?: any[];
  // Offer specific fields (to be defined later if needed)
}

interface ProductsResponse extends BaseResponse {
  r: {
    data: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      data: Product[];
    };
  };
}

interface ProductDetailVariant {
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
    variants:Array<any>
  };
  otherVariants?: Array<{
    id: number;
    variantName: string;
  }>;
  variantFiles: Array<{
    id: number;
    url: string;
    variantId: number;
    uploadedAt: string;
  }>;
}

interface ProductDetailResponse extends BaseResponse {
  r: {
    data: ProductDetailVariant;
  };
}

interface SaveCropsRequest {
  md: {
    trackingId: string;
  };
  r: {
    cropIds: number[];
  };
}

interface SaveCropsResponse extends BaseResponse {
  r: {
    data: {
      message: string;
    };
  };
}

interface GuestLoginRequest {
  md: RequestMetadata;
  r: {
    deviceId: string;
    selected_language: string;
  };
}

interface GuestLoginResponse extends BaseResponse {
  r: {
    data: {
      access_token: string;
    };
  };
}

// Cart related interfaces
interface CartItem {
  id: number;
  userId: number;
  variantId: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
}

interface AddToCartRequest {
  md: RequestMetadata;
  r: {
    items: Array<{
      variantId: number;
      quantity: number;
    }>;
  };
}

interface AddToCartResponse extends BaseResponse {
  r: {
    data: CartItem[];
  };
}

// Cart summary response from backend
interface CartSummaryVariantFile { id: number; url: string }
interface CartSummaryVariant {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  files: CartSummaryVariantFile[];
}
interface CartSummaryProduct { id: number; name: string; files: CartSummaryVariantFile[] }
interface CartSummaryItem {
  cartItemId: number;
  quantity: number;
  subtotal: number;
  variant: CartSummaryVariant;
  product: CartSummaryProduct;
}
interface CartSummaryData {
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
  items: CartSummaryItem[];
}

interface GetCartResponse extends BaseResponse {
  r: {
    data: CartSummaryData;
  };
}

interface UpdateCartItemRequest {
  md: RequestMetadata;
  r: {
    quantity: number;
  };
}

interface UpdateCartItemResponse extends BaseResponse {
  r: {
    data: CartItem;
  };
}

interface RemoveCartItemResponse extends BaseResponse {
  r: {
    data: CartItem;
  };
}

// Address related interfaces
interface Address {
  id: number;
  userId: number;
  nickname: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface GetAddressesResponse extends BaseResponse {
  r: {
    data: Address[];
  };
}

interface AddAddressRequest {
  md: RequestMetadata;
  r: {
    nickname: string;
    fullAddress: string;
    isDefault: boolean;
  };
}

interface AddAddressResponse extends BaseResponse {
  r: {
    data: Address;
  };
}

interface PlaceOrderRequest {
  md: RequestMetadata;
  r: {
    addressId: number;
    paymentMethod: string;
  };
}

interface PlaceOrderResponse extends BaseResponse {
  r: {
    data: Array<{
      id: number;
      orderNumber: string;
      buyerId: number;
      sellerId: number;
      addressId: number;
      status: string;
      paymentStatus: string;
      paymentMethod: string;
      totalAmount: number;
      createdAt: string;
      updatedAt: string;
      createdBy: string | null;
    }>;
  };
}

// Order related interfaces
interface OrderItem {
  variantId: number;
  itemName: string;
  quantity: number;
  file: {
    id: number;
    url: string;
    variantId: number;
    uploadedAt: string;
  };
}

interface Order {
  orderId: number;
  orderNumber: string;
  status: string;
  placedAt: string;
  totalAmount: number;
  items: OrderItem[];
  payment?: {
    paymentId: number;
    transactionId: string;
    status: string;
    provider: string;
    amount: number;
    method: string;
  };
}

interface OrdersListResponse extends BaseResponse {
  r: {
    data: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      data: Order[];
    };
  };
}

interface OrderDetailItem {
  file: string;
  name: string;
  description: string;
  quantity: number;
  orderId: number;
  placedDate: string;
  itemTotalPrice: number;
}

interface OrderStatusHistory {
  status: string;
  updatedAt: string;
}

interface ShippingDetails {
  recipientName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
}

interface PriceDetails {
  total: number;
}

interface PaymentDetails {
  paidBy: string;
  paymentDate: string;
  totalAmount: number;
}

interface OrderDetailResponse extends BaseResponse {
  r: {
    data: {
      orderId: number;
      orderNumber: string;
      placedDate: string;
      items: OrderDetailItem[];
      orderStatusHistory: OrderStatusHistory[];
      shippingDetails: ShippingDetails;
      priceDetails: PriceDetails;
      paymentDetails: PaymentDetails;
    };
  };
}

// Wishlist related interfaces
interface WishlistItem {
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

interface GetWishlistResponse extends BaseResponse {
  r: {
    data: WishlistItem[];
  };
}

interface AddToWishlistRequest {
  md: RequestMetadata;
  r: {
    variantId: number;
  };
}

interface AddToWishlistResponse extends BaseResponse {
  r: {
    data: {
      id: number;
      userId: number;
      variantId: number;
      createdAt: string;
      createdBy: string | null;
    };
  };
}

interface RemoveFromWishlistResponse extends BaseResponse {
  r: {
    data: {
      id: number;
      userId: number;
      variantId: number;
      createdAt: string;
      createdBy: string | null;
    };
  };
}

interface ClearWishlistResponse extends BaseResponse {
  r: {
    data: {
      count: number;
    };
  };
}

// Get Me related interfaces
interface BasicDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: {
    recipientName: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    phone: string;
    district: string | null;
    village: string | null;
  };
}

interface DeliveryDetails {
  nickname: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

interface CropDetail {
  id: number;
  name: string;
  image_url: string;
  selectedAt: string;
}

interface LanguageDetails {
  selectedLanguage: string;
}

interface NotificationDetails {}

interface GetMeResponse extends BaseResponse {
  r: {
    data: {
      basicDetails: BasicDetails;
      deliveryDetails: DeliveryDetails;
      cropDetails: CropDetail[];
      language: LanguageDetails;
      notification: NotificationDetails;
    };
  };
}

// Helper to generate tracking ID
const generateTrackingId = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `${timestamp}-${random}`;
};

// Helper to get base request with tracking ID
const getBaseRequest = () => ({
  md: {
    trackingId: getTrackingId(),
  },
});

// Base query configuration
const baseQuery = fetchBaseQuery({
  baseUrl: 'https://bedev-gramunnati.4mindia.com',
  prepareHeaders: (headers) => {
    const token = storage.getString('accessToken');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Custom base query with automatic logout on 401
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  
  // Check for 401 Unauthorized error
  if (result.error && result.error.status === 401) {
    console.log('🔴 401 Unauthorized - Triggering logout');
    
    // Trigger logout after a small delay to allow the error to be processed
    setTimeout(() => {
      triggerLogout();
    }, 100);
  }
  
  return result;
};

// Create the API slice
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Cart', 'Orders', 'Addresses'],
  endpoints: (builder) => ({
    sendOtp: builder.mutation<SendOtpResponse, string>({
      query: (phone) => {
        const request = {
          ...getBaseRequest(),
          r: {
            phone,
          },
        };
        console.log('🔵 Send OTP Request:', JSON.stringify(request, null, 2));
        return {
          url: '/auth/send-otp',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(phone, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Send OTP Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Send OTP Error:', error);
        }
      },
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, { phone: string; otp: string }>({
      queryFn: async ({ phone, otp }, api, extraOptions, baseQuery) => {
        try {
          const deviceId = await getDeviceId();
          const selectedLanguage = storage.getString('APP_LANGUAGE') || 'en';
          
          const request = {
            ...getBaseRequest(),
            r: {
              phone,
              otp,
              role: 'buyer',
              selected_language: selectedLanguage,
              deviceId,
            },
          };
          console.log('🔵 Verify OTP Request:', JSON.stringify(request, null, 2));
          
          const result = await baseQuery({
            url: '/auth/verify-otp',
            method: 'POST',
            body: request,
          });

          if (result.error) {
            return { error: result.error };
          }

          return { data: result.data as VerifyOtpResponse };
        } catch (error) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Failed to get device ID' } };
        }
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Verify OTP Response:', JSON.stringify(data, null, 2));
          if (data.r.data.access_token) {
            storage.set('accessToken', data.r.data.access_token);
            console.log('🔐 Access token stored successfully');
          }
        } catch (error) {
          console.error('❌ Verify OTP Error:', error);
        }
      },
    }),
    getOnboardingStatus: builder.query<OnboardingStatusResponse, void>({
      query: () => ({
        url: '/buyer/onboarding-status',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Onboarding Status Response:', JSON.stringify(data, null, 2));
          if (data.s.s) {
            storage.set('isOnboardingComplete', data.r.data.onboarding_completed.toString());
            console.log('📝 Onboarding status stored successfully');
          }
        } catch (error) {
          console.error('❌ Onboarding Status Error:', error);
        }
      },
    }),
    updateProfile: builder.mutation<UpdateProfileResponse, UpdateProfileRequest['r']>({
      query: (profileData) => {
        const request = {
          ...getBaseRequest(),
          r: {
            ...profileData
          },
        };
        console.log('🔵 Update Profile Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/me',
          method: 'PATCH',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Update Profile Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Update Profile Error:', error);
        }
      },
    }),
    getCrops: builder.query<CropListResponse, void>({
      query: () => ({
        url: '/buyer/crop',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Crops Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Crops Error:', error);
        }
      },
    }),
    saveCrops: builder.mutation<SaveCropsResponse, number[]>({
      query: (cropIds) => {
        const request: SaveCropsRequest = {
          ...getBaseRequest(),
          r: {
            cropIds,
          },
        };
        console.log('🔵 Save Crops Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/crop',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Save Crops Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Save Crops Error:', error);
        }
      },
    }),
    guestLogin: builder.mutation<GuestLoginResponse, void>({
      queryFn: async (_, api, extraOptions, baseQuery) => {
        try {
          const deviceId = await getDeviceId();
          const selectedLanguage = storage.getString('APP_LANGUAGE') || 'en';
          
          const request: GuestLoginRequest = {
            ...getBaseRequest(),
            r: {
              deviceId,
              selected_language: selectedLanguage,
            },
          };
          console.log('🔵 Guest Login Request:', JSON.stringify(request, null, 2));
          
          const result = await baseQuery({
            url: '/guest/login',
            method: 'POST',
            body: request,
          });

          if (result.error) {
            return { error: result.error };
          }

          return { data: result.data as GuestLoginResponse };
        } catch (error) {
          return { error: { status: 'CUSTOM_ERROR', error: 'Failed to get device ID' } };
        }
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Guest Login Response:', JSON.stringify(data, null, 2));
          if (data.r.data.access_token) {
            storage.set('isGuestUser', "true");
            storage.set('accessToken', data.r.data.access_token);
            console.log('🔐 Guest access token stored successfully');
          }
        } catch (error) {
          console.error('❌ Guest Login Error:', error);
        }
      },
    }),

    checkPincodeServiceability: builder.query<{ r: { data: boolean }, s: { s: boolean, m: string, c: number } }, string>({
      query: (pincode) => {
        console.log('🔵 Check Pincode Serviceability Request:', pincode);
        return {
          url: `https://bedev-gramunnati.4mindia.com/pincodes/${pincode}/check`,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Check Pincode Serviceability Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Check Pincode Serviceability Error:', error);
        }
      },
    }),

    getPincodeDetails: builder.query<{ r: { data: { state: string, district: string, pincode: string } }, s: { s: boolean, m: string, c: number } }, string>({
      query: (pincode) => {
        console.log('🔵 Get Pincode Details Request:', pincode);
        return {
          url: `https://bedev-gramunnati.4mindia.com/pincodes/${pincode}/validate`,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Pincode Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Pincode Details Error:', error);
        }
      },
    }),

    getProducts: builder.query<ProductsResponse, { 
      page: number; 
      limit: number; 
      category?: string; 
      cropType?: string; 
      productCategory?: string;
      search?: string;
      priceMin?: number;
      priceMax?: number;
      priceOrder?: string;
      quantityMin?: number;
      quantityMax?: number;
    }>({
      query: ({ page, limit, category, cropType, productCategory, search, priceMin, priceMax, priceOrder, quantityMin, quantityMax }) => {
        let url = `/buyer/product-management/approved?page=${page}&limit=${limit}`;
        
        if (category && category !== 'All' && category !== 'All Categories') {
          url += `&category=${encodeURIComponent(category)}`;
        }
        
        if (cropType && cropType !== 'All Crops') {
          url += `&cropType=${encodeURIComponent(cropType)}`;
        }
        
        if (productCategory && productCategory !== 'All') {
          url += `&productCategory=${encodeURIComponent(productCategory)}`;
        }

        if (search && search.trim()) {
          url += `&search=${encodeURIComponent(search.trim())}`;
        }

        if (priceMin !== undefined && priceMin !== null) {
          url += `&priceMin=${priceMin}`;
        }

        if (priceMax !== undefined && priceMax !== null) {
          url += `&priceMax=${priceMax}`;
        }

        if (priceOrder && priceOrder !== 'Relevance') {
          // Map UI sort options to API values
          if (priceOrder === 'Price: Low - High') {
            url += `&priceOrder=low-to-high`;
          } else if (priceOrder === 'Price: High - Low') {
            url += `&priceOrder=high-to-low`;
          } else {
            url += `&priceOrder=${encodeURIComponent(priceOrder)}`;
          }
        }

        if (quantityMin !== undefined && quantityMin !== null) {
          url += `&quantityMin=${quantityMin}`;
        }

        if (quantityMax !== undefined && quantityMax !== null) {
          url += `&quantityMax=${quantityMax}`;
        }
        
        console.log('🔵 Get Products Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Products Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Products Error:', error);
        }
      },
    }),

    getProductDetail: builder.query<ProductDetailResponse, { productId: number; variantId: number }>({
      query: ({ productId, variantId }) => {
        const url = `https://bedev-gramunnati.4mindia.com/buyer/product-management/${productId}/variant/${variantId}`;
        console.log('🔵 Get Product Detail Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Product Detail Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Product Detail Error:', error);
        }
      },
    }),

    // Cart API endpoints
    addToCart: builder.mutation<AddToCartResponse, Array<{ variantId: number; quantity: number }>>({
      query: (items) => {
        const request: AddToCartRequest = {
          ...getBaseRequest(),
          r: {
            items,
          },
        };
        console.log('🔵 Add to Cart Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/my-bag/add',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Add to Cart Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Add to Cart Error:', error);
        }
      },
      invalidatesTags: ['Cart'],
    }),

    getCart: builder.query<GetCartResponse, void>({
      query: () => ({
        url: 'https://bedev-gramunnati.4mindia.com/buyer/my-bag/cart-summary',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Cart Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Cart Error:', error);
        }
      },
      providesTags: ['Cart'],
    }),

    updateCartItem: builder.mutation<UpdateCartItemResponse, { cartItemId: number; quantity: number }>({
      query: ({ cartItemId, quantity }) => {
        const request: UpdateCartItemRequest = {
          ...getBaseRequest(),
          r: {
            quantity,
          },
        };
        console.log('🔵 Update Cart Item Request:', JSON.stringify(request, null, 2));
        console.log("cartItemId",cartItemId)
        return {
          url: `/buyer/my-bag/update/${cartItemId}`,
          method: 'PATCH',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Update Cart Item Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Update Cart Item Error:', error);
        }
      },
      invalidatesTags: ['Cart'],
    }),

    removeFromCart: builder.mutation<RemoveCartItemResponse, number>({
      query: (cartItemId) => {
        console.log('🔵 Remove from Cart Request:', cartItemId);
        return {
          url: `/buyer/my-bag/remove/${cartItemId}`,
          method: 'DELETE',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Remove from Cart Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Remove from Cart Error:', error);
        }
      },
      invalidatesTags: ['Cart'],
    }),

    // Address API endpoints
    getAddresses: builder.query<GetAddressesResponse, void>({
      query: () => ({
        url: '/buyer/address/list',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Addresses Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Addresses Error:', error);
        }
      },
    }),

    addAddress: builder.mutation<AddAddressResponse, Omit<AddAddressRequest['r'], 'md'>>({
      query: (addressData) => {
        const request: AddAddressRequest = {
          ...getBaseRequest(),
          r: addressData,
        };
        console.log('🔵 Add Address Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/address/add',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Add Address Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Add Address Error:', error);
        }
      },
    }),

    placeOrder: builder.mutation<PlaceOrderResponse, Omit<PlaceOrderRequest['r'], 'md'>>({
      query: (orderData) => {
        const request: PlaceOrderRequest = {
          ...getBaseRequest(),
          r: orderData,
        };
        console.log('🔵 Place Order Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/orders/place',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Place Order Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Place Order Error:', error);
        }
      },
      invalidatesTags: ['Cart', 'Orders'],
    }),

    // Orders API endpoints
    getOrders: builder.query<OrdersListResponse, { page: number; limit: number; statusFilter?: string }>({
      query: ({ page, limit, statusFilter }) => {
        let url = `/buyer/orders/list?page=${page}&limit=${limit}`;
        if (statusFilter && statusFilter !== 'all') {
          url += `&statusFilter=${statusFilter}`;
        }
        console.log('🔵 Get Orders Request:', url);
        return {
          url,
          method: 'GET',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Orders Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Orders Error:', error);
        }
      },
      providesTags: ['Orders'],
    }),

    getOrderDetail: builder.query<OrderDetailResponse, number>({
      query: (orderId) => {
        const url = `/buyer/orders/order/${orderId}`;
        console.log('🔵 Get Order Detail Request:', url);
        return {
          url,
          method: 'GET',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Order Detail Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Order Detail Error:', error);
        }
      },
    }),

    // Wishlist API endpoints
    getWishlist: builder.query<GetWishlistResponse, void>({
      query: () => ({
        url: '/buyer/wishlist/list',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Wishlist Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Wishlist Error:', error);
        }
      },
    }),

    addToWishlist: builder.mutation<AddToWishlistResponse, number>({
      query: (variantId) => {
        const request: AddToWishlistRequest = {
          ...getBaseRequest(),
          r: {
            variantId,
          },
        };
        console.log('🔵 Add to Wishlist Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/wishlist/add',
          method: 'POST',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Add to Wishlist Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Add to Wishlist Error:', error);
        }
      },
    }),

    removeFromWishlist: builder.mutation<RemoveFromWishlistResponse, number>({
      query: (variantId) => {
        console.log('🔵 Remove from Wishlist Request:', variantId);
        return {
          url: `/buyer/wishlist/remove/${variantId}`,
          method: 'DELETE',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Remove from Wishlist Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Remove from Wishlist Error:', error);
        }
      },
    }),

    clearWishlist: builder.mutation<ClearWishlistResponse, void>({
      query: () => {
        console.log('🔵 Clear Wishlist Request');
        return {
          url: '/buyer/wishlist/clear',
          method: 'DELETE',
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Clear Wishlist Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Clear Wishlist Error:', error);
        }
      },
    }),

    getMe: builder.query<GetMeResponse, void>({
      query: () => ({
        url: '/buyer/me',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Me Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Me Error:', error);
        }
      },
    }),

    // Complaint API endpoints
    getComplaints: builder.query<ComplaintsListResponse, void>({
      query: () => ({
        url: '/buyer/complaints',
        method: 'GET',
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Complaints Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Complaints Error:', error);
        }
      },
    }),

    createComplaint: builder.mutation<CreateComplaintResponse, Omit<CreateComplaintRequest['r'], 'md'>>({
      query: (complaintData) => {
        const request: CreateComplaintRequest = {
          r: complaintData,
        };
        console.log('🔵 Create Complaint Request:', JSON.stringify(request, null, 2));
        return {
          url: '/buyer/complaints',
          method: 'PATCH',
          body: request,
        };
      },
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Create Complaint Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Create Complaint Error:', error);
        }
      },
    }),
  }),
});

// Export hooks for usage in components
export const { 
  useSendOtpMutation, 
  useVerifyOtpMutation, 
  useGetOnboardingStatusQuery,
  useLazyGetOnboardingStatusQuery,
  useUpdateProfileMutation,
  useGetCropsQuery,
  useLazyGetCropsQuery,
  useSaveCropsMutation,
  useGuestLoginMutation,
  useCheckPincodeServiceabilityQuery,
  useGetPincodeDetailsQuery,
  useGetProductsQuery,
  useLazyGetProductsQuery,
  useGetProductDetailQuery,
  useLazyGetProductDetailQuery,
  useAddToCartMutation,
  useGetCartQuery,
  useLazyGetCartQuery,
  useUpdateCartItemMutation,
  useRemoveFromCartMutation,
  useGetAddressesQuery,
  useLazyGetAddressesQuery,
  useAddAddressMutation,
  usePlaceOrderMutation,
  useGetOrdersQuery,
  useLazyGetOrdersQuery,
  useGetOrderDetailQuery,
  useLazyGetOrderDetailQuery,
  useGetWishlistQuery,
  useLazyGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useClearWishlistMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useGetComplaintsQuery,
  useLazyGetComplaintsQuery,
  useCreateComplaintMutation
} = authApi;
