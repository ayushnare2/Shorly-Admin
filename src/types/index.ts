export type PageId =
  | 'dashboard'
  | 'orders'
  | 'businesses'
  | 'qr-nfc'
  | 'review-funnel'
  | 'feedback'
  | 'reputation'
  | 'seo-optimizer'
  | 'gmb-audit'
  | 'subscriptions'
  | 'payments'
  | 'admin';

export type ProductType = 'NFC Card' | 'Standee' | 'Combo Kit';

export type OrderStatus = 'Completed' | 'Pending' | 'Shipped' | 'Cancelled';

export type PaymentStatus = 'Success' | 'Pending' | 'Failed' | 'Refunded';

export type SubscriptionStatus = 'Active' | 'Trial' | 'Expired';

export type BusinessHealth = 'Good' | 'Warning' | 'At Risk';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface Business {
  id: string;
  name: string;
  logo: string;
  category: string;
  googleReviewLink: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  services: string[];
  keywords: string[];
  brandVoice: 'Friendly' | 'Professional' | 'Playful' | 'Formal';
  subscriptionStatus: SubscriptionStatus;
  status: 'Active' | 'Suspended';
  health: BusinessHealth;
  healthScore: number;
  seoScore: number;
  qrScans: number;
  reviewsGenerated: number;
  googleReviewsPosted: number;
  createdAt: string;
  funnelServiceOptions?: string[];
  funnelHighlightOptions?: string[];
  brandAccentColor?: string;
  funnelSlug?: string;
  funnelPhotoUrl?: string;
  location?: string;
}

export interface OrderNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Order {
  id: string;
  businessId?: string;
  customerName: string;
  businessName: string;
  product: ProductType;
  quantity: number;
  amount: number;
  paymentStatus: PaymentStatus;
  shippingStatus: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  trackingNumber: string;
  date: string;
  notes: OrderNote[];
  shippingAddress: string;
}

export interface QRCodeItem {
  id: string;
  businessId: string;
  businessName: string;
  codeType: 'NFC' | 'QR' | 'Combo';
  destinationUrl: string;
  status: 'Enabled' | 'Disabled';
  scanCount: number;
  tapCount: number;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  businessId: string;
  businessName: string;
  rating: number; // 1 to 3 stars
  comment: string;
  customerName: string;
  customerContact: string;
  priority: PriorityLevel;
  date: string;
  status: 'New' | 'Archived';
  whatsappStatus: 'sent' | 'failed' | 'pending';
  emailStatus: 'sent' | 'failed' | 'pending';
}

export interface ReputationReply {
  id: string;
  businessId: string;
  businessName: string;
  customerName: string;
  rating: number;
  reviewText: string;
  aiDraftedReply: string;
  status: 'Pending' | 'Published' | 'Failed' | 'Discarded';
  date: string;
  publishedAt?: string;
}

export interface AuditFinding {
  id: string;
  title: string;
  status: 'passed' | 'failed';
  category: 'Categories' | 'Keywords' | 'Services' | 'Photos' | 'Profile';
  impact: 'High' | 'Medium' | 'Low';
}

export interface AuditRecommendation {
  id: string;
  title: string;
  description: string;
  actionType: string;
}

export interface AuditReport {
  businessId: string;
  healthScore: number;
  seoScore: number;
  lastAuditDate: string;
  findings: AuditFinding[];
  recommendations: AuditRecommendation[];
  history: { date: string; healthScore: number; seoScore: number }[];
}

export interface SubscriptionItem {
  id: string;
  businessId: string;
  businessName: string;
  planName: 'Starter NFC' | 'Pro Standee' | 'Enterprise Combo';
  monthlyPrice: number;
  status: SubscriptionStatus;
  renewalDate: string;
  renewalsDue: boolean; // renewal within 7 days
}

export interface PaymentItem {
  id: string;
  businessId: string;
  businessName: string;
  amount: number;
  gateway: string; // e.g. Razorpay
  status: PaymentStatus;
  date: string;
  transactionRef: string;
  invoiceUrl: string;
}

export interface WebhookLog {
  id: string;
  eventType: string;
  timestamp: string;
  status: 'Success' | 'Failed';
  payloadSummary: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  timestamp: string;
  type: 'order' | 'business' | 'review' | 'feedback' | 'payment';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
