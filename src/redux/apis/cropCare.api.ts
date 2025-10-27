import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { storage } from '../../hooks/useMMKVStorage';
import { getTrackingId } from '../../utils/device';

// Types for Crop Care API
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

// Stage related interfaces
export interface CropStage {
  id: number;
  stageTitle: string;
  approxDuration: string;
  createdAt: string;
  updatedAt: string;
}

export interface CropStagesResponse extends BaseResponse {
  r: {
    data: {
      cropId: number;
      cropName: string;
      totalStages: number;
      stages: CropStage[];
    };
  };
}

// Task related interfaces
export interface CropTask {
  id: number;
  taskTitle: string;
  taskInstructions: string;
  whetherCondition: string;
  createdAt: string;
  updatedAt: string;
}

export interface CropStageDetailsResponse extends BaseResponse {
  r: {
    data: {
      stageId: number;
      cropId: number;
      stageNumber: number;
      stageTitle: string;
      approxDuration: string;
      numberOfTasks: number;
      createdAt: string;
      updatedAt: string;
      tasks: CropTask[];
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

// Create the Crop Care API slice
export const cropCareApi = createApi({
  reducerPath: 'cropCareApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://13.233.246.102:3000',
    prepareHeaders: (headers) => {
      const token = storage.getString('accessToken');
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['CropStages', 'CropStageDetails'],
  endpoints: (builder) => ({
    getCropStages: builder.query<CropStagesResponse, string>({
      query: (cropName) => {
        const url = `/buyer/stages?cropName=${encodeURIComponent(cropName)}`;
        console.log('🔵 Get Crop Stages Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(cropName, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Crop Stages Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Crop Stages Error:', error);
        }
      },
      providesTags: ['CropStages'],
    }),

    getCropStageDetails: builder.query<CropStageDetailsResponse, number>({
      query: (stageId) => {
        const url = `/buyer/stages/${stageId}`;
        console.log('🔵 Get Crop Stage Details Request:', url);
        return {
          url,
          method: 'GET',
          headers: {
            'accept': '*/*',
          },
        };
      },
      async onQueryStarted(stageId, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('✅ Get Crop Stage Details Response:', JSON.stringify(data, null, 2));
        } catch (error) {
          console.error('❌ Get Crop Stage Details Error:', error);
        }
      },
      providesTags: ['CropStageDetails'],
    }),
  }),
});

// Export hooks for usage in components
export const { 
  useGetCropStagesQuery,
  useLazyGetCropStagesQuery,
  useGetCropStageDetailsQuery,
  useLazyGetCropStageDetailsQuery
} = cropCareApi;
