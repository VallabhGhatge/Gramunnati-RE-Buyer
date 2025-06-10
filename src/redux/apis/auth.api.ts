import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';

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

// Helper to generate tracking ID
const generateTrackingId = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `${timestamp}-${random}`;
};

// Helper to get base request with tracking ID
const getBaseRequest = () => ({
  md: {
    trackingId: generateTrackingId(),
  },
});

// Create the API slice
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://192.168.1.13:3000',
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
      query: ({ phone, otp }) => {
        const request = {
          ...getBaseRequest(),
          r: {
            phone,
            otp,
            role: 'buyer',
            selected_language: 'en',
            deviceId: 'a3d0e222-94ef-4d43-939b-1733f7ddaa6e', // You might want to make this dynamic
          },
        };
        console.log('🔵 Verify OTP Request:', JSON.stringify(request, null, 2));
        return {
          url: '/auth/verify-otp',
          method: 'POST',
          body: request,
        };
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
  }),
});

// Export hooks for usage in components
export const { 
  useSendOtpMutation, 
  useVerifyOtpMutation, 
  useGetOnboardingStatusQuery,
  useLazyGetOnboardingStatusQuery 
} = authApi;

// Set default is_guest_user flag in MMKV
storage.set('is_guest_user', false);