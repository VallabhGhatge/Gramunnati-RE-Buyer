export interface ComplaintFile {
  id: number;
  url: string;
  complaintId: number;
  uploadedAt: string;
}

export interface Complaint {
  id: number;
  ticketId: string;
  ticketCategory: string;
  orderId: number;
  paymentId: number;
  description: string;
  complaintType: string[];
  assignedToId: number | null;
  raisedBySeller: boolean;
  sellerId: number;
  buyerId: number | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  dateRaised: string;
  files: ComplaintFile[];
  internalComments: any[];
  assignedTo: any;
  buyer: any;
}

export interface ComplaintsListResponse {
  md: any;
  r: {
    data: Complaint[];
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export interface CreateComplaintRequest {
  r: {
    complaintId?: number;
    ticketCategory: string;
    orderId: string;
    paymentId: string;
    description: string;
    complaintType?: string[];
  };
}

export interface CreateComplaintResponse {
  md: any;
  r: {
    data: Complaint;
  };
  s: {
    s: boolean;
    m: string;
    c: number;
  };
}

export const COMPLAINT_CATEGORIES = [
  {label:'Product Issue', value:'PRODUCT_ISSUE'},
  {label:'Delivery Issue', value:'DELIVERY_ISSUE'},
  {label:'Payment Issue', value:'PAYMENT_ISSUE'},
  {label:'Payout not received', value:'PAYOUT_NOT_RECEIVED'},
  {label:'Order Issue', value:'ORDER_ISSUE'},
  {label:'Account Issue', value:'ACCOUNT_ISSUE'},
  {label:'Technical Issue', value:'TECHNICAL_ISSUE'},
  {label:'Other', value:'OTHER'}
] as const;

export type ComplaintCategory = typeof COMPLAINT_CATEGORIES[number];
