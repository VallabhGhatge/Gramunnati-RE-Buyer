
export type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  BasicDetails: undefined;
  DeliveryDetails: undefined;
  AddressSelectionScreen: { fromProfile?: boolean };
  CropDetails: { cropDetails?: Array<{ id: number; name: string; image_url: string; selectedAt: string }> };
  LanguageScreen: undefined;
  NewAddressScreen: undefined;
  HelpAndSupport: undefined;
  RaiseComplaint: undefined;
  ComplaintDetails:{ complaint: any } | undefined;
};
