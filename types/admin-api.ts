export type AdminStatsResponse = {
  totalPlumbers: number;
  verifiedPlumbers: number;
  pendingVerification: number;
  activeJobs: number;
  newPlumbersThisMonth: number;
  plumbersByCity: { city: string; count: number }[];
  registrationsLast30Days: { date: string; count: number }[];
};

export type KycStatus = "pending" | "approved" | "reject" | "suspect";

export type PlumberListItem = {
  id: string;
  name: string;
  phone: string;
  city: string;
  skills: string[];
  verified: boolean;
  kycStatus: KycStatus;
  state?: string;
  district?: string;
  country?: string;
  address?: string;
  aadhar?: string;
  pan?: string;
  bankName?: string;
  accountHolderName?: string;
  accountNo?: string;
  kycRemark?: string;
  importedSrNo?: string;
  importedDateCreated?: string;
  doa?: string;
  dob?: string;
  kycVerifiedDate?: string;
  kycVerifiedBy?: string;
  importedStatus?: string;
  siteStatus?: string;
  referredBy?: string;
  referredCode?: string;
  referredName?: string;
  approvedBy?: string;
  scanPoint?: string;
  welcomePoint?: string;
  firstApprovedDate?: string;
  lastApprovedDate?: string;
  rating: number;
  jobsDone: number;
  joinedDate: string;
  status: "active" | "inactive" | "suspended";
  available: "available" | "busy" | "offline";
};

export type PlumbersListResponse = {
  plumbers: PlumberListItem[];
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
};

export type PlumberFiltersResponse = {
  cities: string[];
  skills: string[];
};

export type PlumberVerifyStats = {
  pending: number;
  approvedToday: number;
  rejectedToday: number;
};

export type PlumberVerifyHistoryItem = {
  id: string;
  name: string;
  city: string;
  verifiedAt: string;
  verifiedBy: string;
};

export type PlumberVerifyResponse = {
  stats: PlumberVerifyStats;
  queue: PlumberListItem[];
  history: PlumberVerifyHistoryItem[];
};

export type PlumberBulkAction = "verify" | "suspend" | "delete";

export type PlumberBulkPatchBody = {
  ids: string[];
  action: PlumberBulkAction;
};

export type PlumberDetailResponse = {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  languages: string[];
  skills: string[];
  verified: boolean;
  kycStatus: KycStatus;
  rating: number;
  reviewCount: number;
  joinedDate: string;
  lastActive: string;
  status: string;
  available: string;
  location: { lat: number; lng: number } | null;
  adminNotes: string;
  state?: string;
  district?: string;
  country?: string;
  address?: string;
  aadhar?: string;
  pan?: string;
  bankName?: string;
  accountHolderName?: string;
  accountNo?: string;
  kycRemark?: string;
  importedSrNo?: string;
  importedDateCreated?: string;
  doa?: string;
  dob?: string;
  kycVerifiedDate?: string;
  kycVerifiedBy?: string;
  importedStatus?: string;
  siteStatus?: string;
  referredBy?: string;
  referredCode?: string;
  referredName?: string;
  approvedBy?: string;
  scanPoint?: string;
  welcomePoint?: string;
  firstApprovedDate?: string;
  lastApprovedDate?: string;
  stats: {
    jobsDone: number;
    earningsEstimate: number;
    profileViews: number;
  };
  jobs: {
    id: string;
    title: string;
    customer: string;
    city: string;
    status: string;
    amount: number;
    date: string;
  }[];
  documents: {
    id: string;
    type: string;
    fileName: string;
    uploadedAt: string;
    status: string;
  }[];
  activityLog: {
    id: string;
    action: string;
    detail: string;
    timestamp: string;
  }[];
};

export type JobListItem = {
  id: string;
  title: string;
  postedBy: string;
  city: string;
  salary: number;
  skills: string[];
  applications: number;
  status: string;
  jobType: string;
  postedDate: string;
  featured: boolean;
};

export type JobsListResponse = {
  jobs: JobListItem[];
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
};

export type JobPatchBody = {
  id?: string;
  ids?: string[];
  action: "feature" | "unfeature" | "update_status" | "delete";
  status?: string;
};

export type PodcastEpisode = {
  id: string;
  episodeNumber: number;
  title: string;
  description: string;
  guest: string | null;
  duration: string;
  plays: number;
  publishedDate: string;
  status: "published" | "draft";
  featured: boolean;
  language: string;
  audioUrl: string | null;
  coverUrl: string | null;
  createdAt: string;
};

export type PodcastListResponse = {
  episodes: PodcastEpisode[];
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
};

export type AdminBlogStats = {
  total: number;
  published: number;
  drafts: number;
  scheduled: number;
  totalViews: number;
};

export type AdminBlogListResponse = {
  posts: import("@/lib/blog-posts").BlogArticle[];
  stats: AdminBlogStats;
  totalCount: number;
  totalPages: number;
  page: number;
  limit: number;
};
