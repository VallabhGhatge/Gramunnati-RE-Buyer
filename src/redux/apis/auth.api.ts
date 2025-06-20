import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';
import { getTrackingId, getDeviceId } from '../../utils/device';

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

// Create the API slice
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://ec2-3-111-52-145.ap-south-1.compute.amazonaws.com:3000',
    prepareHeaders: (headers) => {
      const token = storage.getString('accessToken');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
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
            storage.set('isOnboardingComplete', data.r.data.onboarding_completed);
            console.log('📝 Onboarding status stored successfully');
          }
        } catch (error) {
          console.error('❌ Onboarding Status Error:', error);
        }
      },
    }),
    updateProfile: builder.mutation<UpdateProfileResponse, Omit<UpdateProfileRequest['r'], 'selected_language'>>({
      query: (profileData) => {
        const request = {
          ...getBaseRequest(),
          r: {
            ...profileData,
            selected_language: 'en',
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
  useGuestLoginMutation
} = authApi;
