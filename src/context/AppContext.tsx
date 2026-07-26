import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
import {
  ActivityItem,
  Business,
  FeedbackItem,
  Order,
  PageId,
  PaymentItem,
  ProductType,
  QRCodeItem,
  ReputationReply,
  SubscriptionItem,
  ToastMessage,
  WebhookLog,
} from '../types';
// ---- Supabase row <-> app-facing ActivityItem mapping ----
const formatRelativeTime = (iso: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  const pad = (n: number) => String(n).padStart(2, '0');

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  if (diffDay === 1) return `Yesterday at ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (diffDay < 7) return `${diffDay} days ago`;
  return date.toISOString().split('T')[0];
};

interface ActivityRow {
  id: string;
  title: string;
  type: ActivityItem['type'];
  created_at: string;
}

const mapRowToActivity = (row: ActivityRow): ActivityItem => ({
  id: row.id,
  title: row.title,
  timestamp: formatRelativeTime(row.created_at),
  type: row.type,
});

// ---- Supabase row <-> app-facing Business mapping ----
// The DB uses snake_case columns; the app's Business type uses camelCase.
interface BusinessRow {
  id: string;
  name: string;
  logo: string | null;
  category: string | null;
  google_review_link: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  services: string[];
  keywords: string[];
  brand_voice: Business['brandVoice'];
  subscription_status: Business['subscriptionStatus'];
  status: Business['status'];
  health: Business['health'];
  health_score: number;
  seo_score: number;
  qr_scans: number;
  reviews_generated: number;
  google_reviews_posted: number;
  funnel_slug: string | null;
  funnel_photo_url: string | null;
  funnel_service_options: string[];
  funnel_highlight_options: string[];
  brand_accent_color: string | null;
  location: string | null;
  created_at: string;
}

const mapRowToBusiness = (row: BusinessRow): Business => ({
  id: row.id,
  name: row.name,
  logo: row.logo || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&auto=format&fit=crop&q=80',
  category: row.category || '',
  googleReviewLink: row.google_review_link || '',
  contactEmail: row.contact_email || '',
  contactPhone: row.contact_phone || '',
  address: row.address || '',
  services: row.services || [],
  keywords: row.keywords || [],
  brandVoice: row.brand_voice,
  subscriptionStatus: row.subscription_status,
  status: row.status,
  health: row.health,
  healthScore: row.health_score,
  seoScore: row.seo_score,
  qrScans: row.qr_scans,
  reviewsGenerated: row.reviews_generated,
  googleReviewsPosted: row.google_reviews_posted,
  createdAt: row.created_at ? row.created_at.split('T')[0] : '',
  funnelSlug: row.funnel_slug || undefined,
  funnelPhotoUrl: row.funnel_photo_url || undefined,
  funnelServiceOptions: row.funnel_service_options || undefined,
  funnelHighlightOptions: row.funnel_highlight_options || undefined,
  brandAccentColor: row.brand_accent_color || undefined,
  location: row.location || undefined,
});

// Maps a partial Business (camelCase) into DB column names (snake_case)
// Only includes keys that are actually present in `updates`.
const mapBusinessToRow = (biz: Partial<Business>): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  if (biz.name !== undefined) row.name = biz.name;
  if (biz.logo !== undefined) row.logo = biz.logo;
  if (biz.category !== undefined) row.category = biz.category;
  if (biz.googleReviewLink !== undefined) row.google_review_link = biz.googleReviewLink;
  if (biz.contactEmail !== undefined) row.contact_email = biz.contactEmail;
  if (biz.contactPhone !== undefined) row.contact_phone = biz.contactPhone;
  if (biz.address !== undefined) row.address = biz.address;
  if (biz.services !== undefined) row.services = biz.services;
  if (biz.keywords !== undefined) row.keywords = biz.keywords;
  if (biz.brandVoice !== undefined) row.brand_voice = biz.brandVoice;
  if (biz.subscriptionStatus !== undefined) row.subscription_status = biz.subscriptionStatus;
  if (biz.status !== undefined) row.status = biz.status;
  if (biz.health !== undefined) row.health = biz.health;
  if (biz.healthScore !== undefined) row.health_score = biz.healthScore;
  if (biz.seoScore !== undefined) row.seo_score = biz.seoScore;
  if (biz.qrScans !== undefined) row.qr_scans = biz.qrScans;
  if (biz.reviewsGenerated !== undefined) row.reviews_generated = biz.reviewsGenerated;
  if (biz.googleReviewsPosted !== undefined) row.google_reviews_posted = biz.googleReviewsPosted;
  if (biz.funnelSlug !== undefined) row.funnel_slug = biz.funnelSlug;
  if (biz.funnelPhotoUrl !== undefined) row.funnel_photo_url = biz.funnelPhotoUrl;
  if (biz.funnelServiceOptions !== undefined) row.funnel_service_options = biz.funnelServiceOptions;
  if (biz.funnelHighlightOptions !== undefined) row.funnel_highlight_options = biz.funnelHighlightOptions;
  if (biz.brandAccentColor !== undefined) row.brand_accent_color = biz.brandAccentColor;
  if (biz.location !== undefined) row.location = biz.location;
  return row;
};

// ---- Supabase row <-> app-facing Order mapping ----
interface OrderNoteRow {
  id: string;
  order_id: string;
  author: string;
  text: string;
  created_at: string;
}

interface OrderRow {
  id: string;
  business_id: string | null;
  business_name: string;
  customer_name: string;
  product: ProductType;
  quantity: number;
  amount: number;
  payment_status: Order['paymentStatus'];
  shipping_status: Order['shippingStatus'];
  tracking_number: string | null;
  shipping_address: string | null;
  created_at: string;
  notes: OrderNoteRow[] | null;
}

const mapRowToOrder = (row: OrderRow): Order => ({
  id: row.id,
  businessId: row.business_id || undefined,
  customerName: row.customer_name,
  businessName: row.business_name,
  product: row.product,
  quantity: row.quantity,
  amount: row.amount,
  paymentStatus: row.payment_status,
  shippingStatus: row.shipping_status,
  trackingNumber: row.tracking_number || '',
  date: row.created_at ? row.created_at.split('T')[0] : '',
  shippingAddress: row.shipping_address || '',
  notes: (row.notes || [])
    .slice()
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((n) => ({
      id: n.id,
      author: n.author,
      text: n.text,
      createdAt: new Date(n.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    })),
});

const mapOrderToRow = (order: Partial<Order>): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  if (order.businessId !== undefined) row.business_id = order.businessId || null;
  if (order.businessName !== undefined) row.business_name = order.businessName;
  if (order.customerName !== undefined) row.customer_name = order.customerName;
  if (order.product !== undefined) row.product = order.product;
  if (order.quantity !== undefined) row.quantity = order.quantity;
  if (order.amount !== undefined) row.amount = order.amount;
  if (order.paymentStatus !== undefined) row.payment_status = order.paymentStatus;
  if (order.shippingStatus !== undefined) row.shipping_status = order.shippingStatus;
  if (order.trackingNumber !== undefined) row.tracking_number = order.trackingNumber;
  if (order.shippingAddress !== undefined) row.shipping_address = order.shippingAddress;
  return row;
};

// ---- Supabase row <-> app-facing QRCodeItem mapping ----
interface QRCodeRow {
  id: string;
  business_id: string | null;
  business_name: string;
  code_type: QRCodeItem['codeType'];
  destination_url: string;
  status: QRCodeItem['status'];
  scan_count: number;
  tap_count: number;
  created_at: string;
}

const mapRowToQRCode = (row: QRCodeRow): QRCodeItem => ({
  id: row.id,
  businessId: row.business_id || '',
  businessName: row.business_name,
  codeType: row.code_type,
  destinationUrl: row.destination_url,
  status: row.status,
  scanCount: row.scan_count,
  tapCount: row.tap_count,
  createdAt: row.created_at ? row.created_at.split('T')[0] : '',
});

const mapQRCodeToRow = (qr: Partial<QRCodeItem>): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  if (qr.businessId !== undefined) row.business_id = qr.businessId || null;
  if (qr.businessName !== undefined) row.business_name = qr.businessName;
  if (qr.codeType !== undefined) row.code_type = qr.codeType;
  if (qr.destinationUrl !== undefined) row.destination_url = qr.destinationUrl;
  if (qr.status !== undefined) row.status = qr.status;
  if (qr.scanCount !== undefined) row.scan_count = qr.scanCount;
  if (qr.tapCount !== undefined) row.tap_count = qr.tapCount;
  return row;
};

// ---- Supabase row <-> app-facing FeedbackItem mapping ----
interface FeedbackRow {
  id: string;
  business_id: string | null;
  business_name: string;
  rating: number;
  comment: string;
  customer_name: string;
  customer_contact: string;
  priority: FeedbackItem['priority'];
  status: FeedbackItem['status'];
  whatsapp_status: FeedbackItem['whatsappStatus'];
  email_status: FeedbackItem['emailStatus'];
  created_at: string;
}

const mapRowToFeedback = (row: FeedbackRow): FeedbackItem => ({
  id: row.id,
  businessId: row.business_id || '',
  businessName: row.business_name,
  rating: row.rating,
  comment: row.comment,
  customerName: row.customer_name,
  customerContact: row.customer_contact,
  priority: row.priority,
  date: row.created_at ? row.created_at.split('T')[0] : '',
  status: row.status,
  whatsappStatus: row.whatsapp_status,
  emailStatus: row.email_status,
});

// ---- Supabase row <-> app-facing ReputationReply mapping ----
interface ReputationReplyRow {
  id: string;
  business_id: string | null;
  business_name: string;
  customer_name: string;
  rating: number;
  review_text: string;
  ai_drafted_reply: string;
  status: ReputationReply['status'];
  published_at: string | null;
  created_at: string;
}

const mapRowToReputationReply = (row: ReputationReplyRow): ReputationReply => ({
  id: row.id,
  businessId: row.business_id || '',
  businessName: row.business_name,
  customerName: row.customer_name,
  rating: row.rating,
  reviewText: row.review_text,
  aiDraftedReply: row.ai_drafted_reply,
  status: row.status,
  date: row.created_at ? row.created_at.split('T')[0] : '',
  publishedAt: row.published_at
    ? new Date(row.published_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
    : undefined,
});

// ---- Supabase row <-> app-facing SubscriptionItem mapping ----
interface SubscriptionRow {
  id: string;
  business_id: string | null;
  business_name: string;
  plan_name: SubscriptionItem['planName'];
  monthly_price: number;
  status: SubscriptionItem['status'];
  renewal_date: string;
  created_at: string;
}

// renewalsDue isn't stored — it's derived from renewal_date so it never goes stale.
const mapRowToSubscription = (row: SubscriptionRow): SubscriptionItem => {
  const renewalDate = row.renewal_date ? row.renewal_date.split('T')[0] : '';
  const daysUntilRenewal = renewalDate
    ? Math.ceil((new Date(renewalDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : Infinity;

  return {
    id: row.id,
    businessId: row.business_id || '',
    businessName: row.business_name,
    planName: row.plan_name,
    monthlyPrice: Number(row.monthly_price),
    status: row.status,
    renewalDate,
    renewalsDue: daysUntilRenewal <= 7,
  };
};

const mapSubscriptionToRow = (sub: Partial<SubscriptionItem>): Record<string, unknown> => {
  const row: Record<string, unknown> = {};
  if (sub.businessId !== undefined) row.business_id = sub.businessId || null;
  if (sub.businessName !== undefined) row.business_name = sub.businessName;
  if (sub.planName !== undefined) row.plan_name = sub.planName;
  if (sub.monthlyPrice !== undefined) row.monthly_price = sub.monthlyPrice;
  if (sub.status !== undefined) row.status = sub.status;
  if (sub.renewalDate !== undefined) row.renewal_date = sub.renewalDate;
  return row;
};

// ---- Supabase row <-> app-facing PaymentItem / WebhookLog mapping ----
// Both tables are populated by a payment-gateway webhook receiver (backend
// infra outside this repo) — the admin panel only ever reads these, it
// never inserts or updates them.
const formatDateTime = (iso: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const formatDateTimeWithSeconds = (iso: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

interface PaymentRow {
  id: string;
  business_id: string | null;
  business_name: string;
  amount: number;
  gateway: string;
  status: PaymentItem['status'];
  transaction_ref: string;
  invoice_url: string | null;
  created_at: string;
}

const mapRowToPayment = (row: PaymentRow): PaymentItem => ({
  id: row.id,
  businessId: row.business_id || '',
  businessName: row.business_name,
  amount: Number(row.amount),
  gateway: row.gateway,
  status: row.status,
  date: formatDateTime(row.created_at),
  transactionRef: row.transaction_ref,
  invoiceUrl: row.invoice_url || '#',
});

interface WebhookLogRow {
  id: string;
  event_type: string;
  status: WebhookLog['status'];
  payload_summary: string;
  created_at: string;
}

const mapRowToWebhookLog = (row: WebhookLogRow): WebhookLog => ({
  id: row.id,
  eventType: row.event_type,
  timestamp: formatDateTimeWithSeconds(row.created_at),
  status: row.status,
  payloadSummary: row.payload_summary,
});

interface AppContextType {
  isLoggedIn: boolean;
  authLoading: boolean;
  userEmail: string | null;
  activePage: PageId;
  searchQuery: string;
  selectedBusinessFilterId: string | null;
  businesses: Business[];
  businessesLoading: boolean;
  orders: Order[];
  qrcodes: QRCodeItem[];
  feedbacks: FeedbackItem[];
  reputationReplies: ReputationReply[];
  subscriptions: SubscriptionItem[];
  payments: PaymentItem[];
  webhookLogs: WebhookLog[];
  activities: ActivityItem[];
  toasts: ToastMessage[];

  // Actions
  setSearchQuery: (q: string) => void;
  navigate: (page: PageId, options?: { businessId?: string }) => void;
  login: (email: string, pass: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;

  // Business actions
  addBusiness: (biz: Omit<Business, 'id' | 'createdAt' | 'healthScore' | 'seoScore' | 'qrScans' | 'reviewsGenerated' | 'googleReviewsPosted'>) => Promise<Business | null>;
  updateBusiness: (id: string, updates: Partial<Business>) => Promise<void>;
  toggleBusinessStatus: (id: string) => Promise<void>;
  deleteBusiness: (id: string) => Promise<void>;

  // Order actions
  addOrder: (orderData: Omit<Order, 'id' | 'date' | 'notes' | 'shippingStatus' | 'trackingNumber'>) => Promise<void>;
  updateOrder: (id: string, updates: Partial<Order>) => Promise<void>;
  addOrderNote: (orderId: string, text: string) => Promise<void>;
  convertOrderToBusiness: (order: Order) => void;

  // QR / NFC actions
  addQRCode: (item: Omit<QRCodeItem, 'id' | 'scanCount' | 'tapCount' | 'createdAt'>) => Promise<void>;
  toggleQRCodeStatus: (id: string) => Promise<void>;
  updateQRCodeUrl: (id: string, url: string) => Promise<void>;

  // Feedback actions
  addFeedback: (fb: Omit<FeedbackItem, 'id' | 'date' | 'status' | 'priority' | 'whatsappStatus' | 'emailStatus'>) => void;
  archiveFeedback: (id: string) => Promise<void>;
  recordPublicReviewSubmit: (businessId: string) => void;

  // Reputation actions
  publishReputationReply: (id: string, updatedReplyText?: string) => Promise<void>;
  discardReputationReply: (id: string) => Promise<void>;
  retryReputationReply: (id: string) => Promise<void>;

  // Subscription actions
  toggleSubscriptionStatus: (id: string) => Promise<void>;
  upgradeSubscriptionPlan: (id: string, newPlan: 'Starter NFC' | 'Pro Standee' | 'Enterprise Combo') => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const isLoggedIn = session !== null;
  const userEmail = session?.user?.email ?? null;
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBusinessFilterId, setSelectedBusinessFilterId] = useState<string | null>(null);

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessesLoading, setBusinessesLoading] = useState<boolean>(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [qrcodes, setQRCodes] = useState<QRCodeItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [reputationReplies, setReputationReplies] = useState<ReputationReply[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    // Restore existing session on load (e.g. after page refresh)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    // Keep session in sync across tabs / token refreshes / sign-out
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Fetch real businesses from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setBusinesses([]);
      return;
    }

    const fetchBusinesses = async () => {
      setBusinessesLoading(true);
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchBusinesses] Supabase error:', error);
        addToast(`Failed to load businesses: ${error.message}`, 'error');
        setBusinessesLoading(false);
        return;
      }

      setBusinesses((data as BusinessRow[]).map(mapRowToBusiness));
      setBusinessesLoading(false);
    };

    fetchBusinesses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real orders (with their notes) from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setOrders([]);
      return;
    }

    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, notes:order_notes(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchOrders] Supabase error:', error);
        addToast(`Failed to load orders: ${error.message}`, 'error');
        return;
      }

      setOrders((data as OrderRow[]).map(mapRowToOrder));
    };

    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real QR/NFC codes from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setQRCodes([]);
      return;
    }

    const fetchQRCodes = async () => {
      const { data, error } = await supabase
        .from('qrcodes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchQRCodes] Supabase error:', error);
        addToast(`Failed to load QR/NFC codes: ${error.message}`, 'error');
        return;
      }

      setQRCodes((data as QRCodeRow[]).map(mapRowToQRCode));
    };

    fetchQRCodes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real feedback entries from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setFeedbacks([]);
      return;
    }

    const fetchFeedbacks = async () => {
      const { data, error } = await supabase
        .from('feedbacks')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchFeedbacks] Supabase error:', error);
        addToast(`Failed to load feedback: ${error.message}`, 'error');
        return;
      }

      setFeedbacks((data as FeedbackRow[]).map(mapRowToFeedback));
    };

    fetchFeedbacks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real reputation replies from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setReputationReplies([]);
      return;
    }

    const fetchReputationReplies = async () => {
      const { data, error } = await supabase
        .from('reputation_replies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchReputationReplies] Supabase error:', error);
        addToast(`Failed to load reputation replies: ${error.message}`, 'error');
        return;
      }

      setReputationReplies((data as ReputationReplyRow[]).map(mapRowToReputationReply));
    };

    fetchReputationReplies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real subscriptions from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setSubscriptions([]);
      return;
    }

    const fetchSubscriptions = async () => {
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchSubscriptions] Supabase error:', error);
        addToast(`Failed to load subscriptions: ${error.message}`, 'error');
        return;
      }

      setSubscriptions((data as SubscriptionRow[]).map(mapRowToSubscription));
    };

    fetchSubscriptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real payments from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setPayments([]);
      return;
    }

    const fetchPayments = async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchPayments] Supabase error:', error);
        addToast(`Failed to load payments: ${error.message}`, 'error');
        return;
      }

      setPayments((data as PaymentRow[]).map(mapRowToPayment));
    };

    fetchPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real webhook logs from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setWebhookLogs([]);
      return;
    }

    const fetchWebhookLogs = async () => {
      const { data, error } = await supabase
        .from('webhook_logs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[fetchWebhookLogs] Supabase error:', error);
        addToast(`Failed to load webhook logs: ${error.message}`, 'error');
        return;
      }

      setWebhookLogs((data as WebhookLogRow[]).map(mapRowToWebhookLog));
    };

    fetchWebhookLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  // Fetch real activity log entries from Supabase once logged in; clear on logout.
  useEffect(() => {
    if (!isLoggedIn) {
      setActivities([]);
      return;
    }

    const fetchActivities = async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('[fetchActivities] Supabase error:', error);
        addToast(`Failed to load activity log: ${error.message}`, 'error');
        return;
      }

      setActivities((data as ActivityRow[]).map(mapRowToActivity));
    };

    fetchActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigate = (page: PageId, options?: { businessId?: string }) => {
    setActivePage(page);
    if (options?.businessId !== undefined) {
      setSelectedBusinessFilterId(options.businessId);
    } else {
      setSelectedBusinessFilterId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = async (email: string, pass: string): Promise<{ error: string | null }> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    if (error) {
      addToast(error.message, 'error');
      return { error: error.message };
    }

    setSession(data.session);
    setActivePage('dashboard');
    addToast(`Welcome back, ${email.split('@')[0]}!`, 'success');
    return { error: null };
  };

  const logout = async (): Promise<void> => {
    await supabase.auth.signOut();
    setSession(null);
    addToast('Logged out successfully.', 'info');
  };

  const addBusiness = async (
    bizData: Omit<Business, 'id' | 'createdAt' | 'healthScore' | 'seoScore' | 'qrScans' | 'reviewsGenerated' | 'googleReviewsPosted'>
  ): Promise<Business | null> => {
    const funnelSlug = bizData.funnelSlug || bizData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const brandAccentColor = bizData.brandAccentColor || '#1A73E8';
    const funnelServiceOptions = bizData.funnelServiceOptions && bizData.funnelServiceOptions.length > 0
      ? bizData.funnelServiceOptions
      : (bizData.services.length > 0 ? bizData.services : ['General Service', 'Customer Support']);
    const funnelHighlightOptions = bizData.funnelHighlightOptions && bizData.funnelHighlightOptions.length > 0
      ? bizData.funnelHighlightOptions
      : ['Great Customer Service', 'Clean & Beautiful Ambience', 'Friendly Staff', 'Fast Service'];

    const insertRow = mapBusinessToRow({
      ...bizData,
      funnelSlug,
      brandAccentColor,
      funnelServiceOptions,
      funnelHighlightOptions,
      healthScore: 85,
      seoScore: 78,
      qrScans: 0,
      reviewsGenerated: 0,
      googleReviewsPosted: 0,
    });

    const { data, error } = await supabase
      .from('businesses')
      .insert(insertRow)
      .select()
      .single();

    if (error) {
      // Full error object logged for diagnosis: message, details, hint, code all matter.
      console.error('[addBusiness] Supabase error:', error, 'Payload sent:', insertRow);
      addToast(`Failed to create business: ${error.message}`, 'error');
      return null;
    }

    const newBiz = mapRowToBusiness(data as BusinessRow);
    setBusinesses((prev) => [newBiz, ...prev]);

    // Every new business starts on a Pro Standee plan with a 30-day renewal cycle.
    const insertSubRow = mapSubscriptionToRow({
      businessId: newBiz.id,
      businessName: newBiz.name,
      planName: 'Pro Standee',
      monthlyPrice: 99.00,
      status: newBiz.subscriptionStatus,
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    });

    const { data: subData, error: subError } = await supabase
      .from('subscriptions')
      .insert(insertSubRow)
      .select()
      .single();

    if (subError) {
      // Business itself was created successfully; only the subscription record failed.
      console.error('[addBusiness->subscription] Supabase error:', subError, 'Payload sent:', insertSubRow);
      addToast(`Business created, but subscription setup failed: ${subError.message}`, 'error');
    } else {
      const newSub = mapRowToSubscription(subData as SubscriptionRow);
      setSubscriptions((prev) => [newSub, ...prev]);
    }

    const { data: actData, error: actError } = await supabase
      .from('activities')
      .insert({ title: `Business "${newBiz.name}" onboarded`, type: 'business' })
      .select()
      .single();

    if (actError) {
      console.error('[addBusiness->activity] Supabase error:', actError);
      // Non-fatal — the business and subscription were already created successfully.
    } else {
      setActivities((prev) => [mapRowToActivity(actData as ActivityRow), ...prev]);
    }

    addToast(`Business "${newBiz.name}" created successfully!`, 'success');
    return newBiz;
  };

  const updateBusiness = async (id: string, updates: Partial<Business>): Promise<void> => {
    const updateRow = mapBusinessToRow(updates);

    const { data, error } = await supabase
      .from('businesses')
      .update(updateRow)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[updateBusiness] Supabase error:', error, 'Payload sent:', updateRow);
      addToast(`Failed to update business: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToBusiness(data as BusinessRow);
    setBusinesses((prev) => prev.map((b) => (b.id === id ? updated : b)));
    addToast('Business details updated.', 'success');
  };

  const toggleBusinessStatus = async (id: string): Promise<void> => {
    const target = businesses.find((b) => b.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Suspended' : 'Active';

    const { data, error } = await supabase
      .from('businesses')
      .update({ status: nextStatus })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[toggleBusinessStatus] Supabase error:', error);
      addToast(`Failed to update status: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToBusiness(data as BusinessRow);
    setBusinesses((prev) => prev.map((b) => (b.id === id ? updated : b)));
    addToast(`Business status changed to ${nextStatus}`, nextStatus === 'Active' ? 'success' : 'warning');
  };

  const deleteBusiness = async (id: string): Promise<void> => {
    const target = businesses.find((b) => b.id === id);

    const { error } = await supabase
      .from('businesses')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[deleteBusiness] Supabase error:', error);
      addToast(`Failed to delete business: ${error.message}`, 'error');
      return;
    }

    setBusinesses((prev) => prev.filter((b) => b.id !== id));
    addToast(`Deleted business "${target?.name || id}"`, 'info');
  };

  const addOrder = async (orderData: Omit<Order, 'id' | 'date' | 'notes' | 'shippingStatus' | 'trackingNumber'>) => {
    const insertRow = mapOrderToRow({
      ...orderData,
      shippingStatus: 'Processing',
      trackingNumber: 'TRK-PENDING-' + Math.floor(10 + Math.random() * 89),
    });

    const { data, error } = await supabase
      .from('orders')
      .insert(insertRow)
      .select('*, notes:order_notes(*)')
      .single();

    if (error) {
      addToast(`Failed to create order: ${error.message}`, 'error');
      return;
    }

    const newOrd = mapRowToOrder(data as OrderRow);
    setOrders((prev) => [newOrd, ...prev]);

    const { data: actData, error: actError } = await supabase
      .from('activities')
      .insert({ title: `New order #${newOrd.id} placed for ${newOrd.businessName}`, type: 'order' })
      .select()
      .single();

    if (actError) {
      console.error('[addOrder->activity] Supabase error:', actError);
      // Non-fatal — the order was already created successfully.
    } else {
      setActivities((prev) => [mapRowToActivity(actData as ActivityRow), ...prev]);
    }

    addToast(`Order #${newOrd.id} created successfully!`, 'success');
  };

  const updateOrder = async (id: string, updates: Partial<Order>) => {
    const updateRow = mapOrderToRow(updates);

    const { data, error } = await supabase
      .from('orders')
      .update(updateRow)
      .eq('id', id)
      .select('*, notes:order_notes(*)')
      .single();

    if (error) {
      addToast(`Failed to update order: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToOrder(data as OrderRow);
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    addToast(`Order #${id} updated.`, 'success');
  };

  const addOrderNote = async (orderId: string, text: string) => {
    const { data, error } = await supabase
      .from('order_notes')
      .insert({ order_id: orderId, author: 'Admin', text })
      .select()
      .single();

    if (error) {
      addToast(`Failed to add note: ${error.message}`, 'error');
      return;
    }

    const newNote = {
      id: data.id as string,
      author: data.author as string,
      text: data.text as string,
      createdAt: new Date(data.created_at as string).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    };

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, notes: [...o.notes, newNote] } : o))
    );
    addToast('Note added to order.', 'success');
  };

  const convertOrderToBusiness = async (order: Order) => {
    let existing = businesses.find((b) => b.name.toLowerCase() === order.businessName.toLowerCase());
    if (!existing) {
      const created = await addBusiness({
        name: order.businessName,
        logo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80',
        category: 'General Business',
        googleReviewLink: `https://g.page/r/${order.businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}/review`,
        contactEmail: `${order.customerName.toLowerCase().replace(/[^a-z0-9]/g, '')}@gmail.com`,
        contactPhone: '+1 (555) 000-1122',
        address: order.shippingAddress,
        services: ['Primary Service'],
        keywords: ['local service'],
        brandVoice: 'Friendly',
        subscriptionStatus: 'Active',
        status: 'Active',
        health: 'Good',
      });
      if (!created) return;
      existing = created;
    }
    // Link order to businessId
    await updateOrder(order.id, { businessId: existing.id });
    addToast(`Converted Order #${order.id} to Business Profile "${existing.name}"`, 'success');
    navigate('businesses', { businessId: existing.id });
  };

  const addQRCode = async (item: Omit<QRCodeItem, 'id' | 'scanCount' | 'tapCount' | 'createdAt'>) => {
    const insertRow = mapQRCodeToRow({
      ...item,
      scanCount: 0,
      tapCount: 0,
    });

    const { data, error } = await supabase
      .from('qrcodes')
      .insert(insertRow)
      .select()
      .single();

    if (error) {
      console.error('[addQRCode] Supabase error:', error, 'Payload sent:', insertRow);
      addToast(`Failed to generate QR/NFC code: ${error.message}`, 'error');
      return;
    }

    const newQR = mapRowToQRCode(data as QRCodeRow);
    setQRCodes((prev) => [newQR, ...prev]);
    addToast(`QR/NFC code generated for ${newQR.businessName}`, 'success');
  };

  const toggleQRCodeStatus = async (id: string) => {
    const target = qrcodes.find((q) => q.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Enabled' ? 'Disabled' : 'Enabled';

    const { data, error } = await supabase
      .from('qrcodes')
      .update({ status: nextStatus })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[toggleQRCodeStatus] Supabase error:', error);
      addToast(`Failed to update QR/NFC status: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToQRCode(data as QRCodeRow);
    setQRCodes((prev) => prev.map((q) => (q.id === id ? updated : q)));
    addToast(`QR/NFC Code status set to ${nextStatus}`, 'info');
  };

  const updateQRCodeUrl = async (id: string, url: string) => {
    const { data, error } = await supabase
      .from('qrcodes')
      .update({ destination_url: url })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[updateQRCodeUrl] Supabase error:', error);
      addToast(`Failed to update destination URL: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToQRCode(data as QRCodeRow);
    setQRCodes((prev) => prev.map((q) => (q.id === id ? updated : q)));
    addToast('Destination URL updated!', 'success');
  };

  const addFeedback = (fbData: Omit<FeedbackItem, 'id' | 'date' | 'status' | 'priority' | 'whatsappStatus' | 'emailStatus'>) => {
    const newFeedback: FeedbackItem = {
      ...fbData,
      id: 'fb-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      status: 'New',
      priority: fbData.rating === 1 ? 'High' : fbData.rating === 2 ? 'Medium' : 'Low',
      whatsappStatus: 'pending',
      emailStatus: 'pending',
    };
    setFeedbacks((prev) => [newFeedback, ...prev]);
    setActivities((prev) => [
      {
        id: 'act-' + Date.now(),
        title: `Private feedback received for ${fbData.businessName} (${fbData.rating} ★)`,
        timestamp: 'Just now',
        type: 'feedback',
      },
      ...prev,
    ]);
  };

  const recordPublicReviewSubmit = (businessId: string) => {
    setBusinesses((prev) =>
      prev.map((b) =>
        b.id === businessId
          ? {
              ...b,
              reviewsGenerated: b.reviewsGenerated + 1,
              googleReviewsPosted: b.googleReviewsPosted + 1,
              qrScans: b.qrScans + 1,
            }
          : b
      )
    );
  };

  const archiveFeedback = async (id: string) => {
    const { data, error } = await supabase
      .from('feedbacks')
      .update({ status: 'Archived' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[archiveFeedback] Supabase error:', error);
      addToast(`Failed to archive feedback: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToFeedback(data as FeedbackRow);
    setFeedbacks((prev) => prev.map((f) => (f.id === id ? updated : f)));
    addToast('Feedback archived.', 'info');
  };

  const publishReputationReply = async (id: string, updatedReplyText?: string) => {
    const updateRow: Record<string, unknown> = {
      status: 'Published',
      published_at: new Date().toISOString(),
    };
    if (updatedReplyText !== undefined) {
      updateRow.ai_drafted_reply = updatedReplyText;
    }

    const { data, error } = await supabase
      .from('reputation_replies')
      .update(updateRow)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[publishReputationReply] Supabase error:', error);
      addToast(`Failed to publish reply: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToReputationReply(data as ReputationReplyRow);
    setReputationReplies((prev) => prev.map((r) => (r.id === id ? updated : r)));
    addToast('AI Reply published to Google Business Profile!', 'success');
  };

  const discardReputationReply = async (id: string) => {
    const { data, error } = await supabase
      .from('reputation_replies')
      .update({ status: 'Discarded' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[discardReputationReply] Supabase error:', error);
      addToast(`Failed to discard reply: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToReputationReply(data as ReputationReplyRow);
    setReputationReplies((prev) => prev.map((r) => (r.id === id ? updated : r)));
    addToast('Reply discarded.', 'info');
  };

  const retryReputationReply = async (id: string) => {
    await publishReputationReply(id);
  };

  const toggleSubscriptionStatus = async (id: string) => {
    const target = subscriptions.find((s) => s.id === id);
    if (!target) return;
    const nextStatus = target.status === 'Active' ? 'Expired' : 'Active';

    const { data, error } = await supabase
      .from('subscriptions')
      .update({ status: nextStatus })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[toggleSubscriptionStatus] Supabase error:', error);
      addToast(`Failed to update subscription status: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToSubscription(data as SubscriptionRow);
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? updated : s)));
    addToast(`Subscription status updated to ${nextStatus}`, 'info');
  };

  const upgradeSubscriptionPlan = async (id: string, newPlan: 'Starter NFC' | 'Pro Standee' | 'Enterprise Combo') => {
    const priceMap = { 'Starter NFC': 49, 'Pro Standee': 99, 'Enterprise Combo': 149 };

    const { data, error } = await supabase
      .from('subscriptions')
      .update({ plan_name: newPlan, monthly_price: priceMap[newPlan], status: 'Active' })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[upgradeSubscriptionPlan] Supabase error:', error);
      addToast(`Failed to upgrade plan: ${error.message}`, 'error');
      return;
    }

    const updated = mapRowToSubscription(data as SubscriptionRow);
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? updated : s)));
    addToast(`Plan upgraded to ${newPlan}!`, 'success');
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        authLoading,
        userEmail,
        activePage,
        searchQuery,
        selectedBusinessFilterId,
        businesses,
        businessesLoading,
        orders,
        qrcodes,
        feedbacks,
        reputationReplies,
        subscriptions,
        payments,
        webhookLogs,
        activities,
        toasts,
        setSearchQuery,
        navigate,
        login,
        logout,
        addToast,
        removeToast,
        addBusiness,
        updateBusiness,
        toggleBusinessStatus,
        deleteBusiness,
        addOrder,
        updateOrder,
        addOrderNote,
        convertOrderToBusiness,
        addQRCode,
        toggleQRCodeStatus,
        updateQRCodeUrl,
        addFeedback,
        archiveFeedback,
        recordPublicReviewSubmit,
        publishReputationReply,
        discardReputationReply,
        retryReputationReply,
        toggleSubscriptionStatus,
        upgradeSubscriptionPlan,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};