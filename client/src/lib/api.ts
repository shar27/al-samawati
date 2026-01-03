// API helper functions
const API_BASE = "/api";

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

// Posts
export const postsAPI = {
  getAll: (limit = 50, offset = 0) =>
    fetchAPI(`/posts?limit=${limit}&offset=${offset}`),
  create: (content: string, imageUrl?: string) =>
    fetchAPI(`/posts`, {
      method: "POST",
      body: JSON.stringify({ content, imageUrl }),
    }),
  delete: (id: string) =>
    fetchAPI(`/posts/${id}`, { method: "DELETE" }),
};

// Comments
export const commentsAPI = {
  getByPost: (postId: string) => fetchAPI(`/posts/${postId}/comments`),
  create: (postId: string, content: string) =>
    fetchAPI(`/comments`, {
      method: "POST",
      body: JSON.stringify({ postId, content }),
    }),
};

// Reactions
export const reactionsAPI = {
  getByPost: (postId: string) => fetchAPI(`/posts/${postId}/reactions`),
  toggle: (postId: string, type: string) =>
    fetchAPI(`/reactions`, {
      method: "POST",
      body: JSON.stringify({ postId, type }),
    }),
};

// Jobs
export const jobsAPI = {
  getAll: (limit = 50, offset = 0) =>
    fetchAPI(`/jobs?limit=${limit}&offset=${offset}`),
  create: (job: any) =>
    fetchAPI(`/jobs`, {
      method: "POST",
      body: JSON.stringify(job),
    }),
};

// Job Applications
export const jobApplicationsAPI = {
  create: (jobId: string, coverLetter?: string, resumeUrl?: string) =>
    fetchAPI(`/job-applications`, {
      method: "POST",
      body: JSON.stringify({ jobId, status: "pending", coverLetter, resumeUrl }),
    }),
  getMyApplications: (applicantId: string) =>
    fetchAPI(`/job-applications/applicant/${applicantId}`),
};

// Saved Jobs
export const savedJobsAPI = {
  getAll: () => fetchAPI(`/saved-jobs`),
  save: (jobId: string) =>
    fetchAPI(`/saved-jobs`, {
      method: "POST",
      body: JSON.stringify({ jobId }),
    }),
  unsave: (jobId: string) =>
    fetchAPI(`/saved-jobs/${jobId}`, { method: "DELETE" }),
};

// Skills & Endorsements
export const skillsAPI = {
  getByUser: (userId: string) => fetchAPI(`/users/${userId}/skills`),
  create: (name: string) =>
    fetchAPI(`/skills`, {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  delete: (id: string) =>
    fetchAPI(`/skills/${id}`, { method: "DELETE" }),
  endorse: (skillId: string) =>
    fetchAPI(`/skills/${skillId}/endorse`, { method: "POST" }),
  unendorse: (skillId: string) =>
    fetchAPI(`/skills/${skillId}/endorse`, { method: "DELETE" }),
};

// Certificates
export const certificatesAPI = {
  getByUser: (userId: string) => fetchAPI(`/users/${userId}/certificates`),
  create: (certificate: {
    name: string;
    issuer: string;
    credentialId?: string;
    credentialUrl?: string;
    issueDate?: string;
    expiryDate?: string;
  }) =>
    fetchAPI(`/certificates`, {
      method: "POST",
      body: JSON.stringify(certificate),
    }),
  update: (id: string, updates: Partial<{
    name: string;
    issuer: string;
    credentialId?: string;
    credentialUrl?: string;
    issueDate?: string;
    expiryDate?: string;
  }>) =>
    fetchAPI(`/certificates/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  delete: (id: string) =>
    fetchAPI(`/certificates/${id}`, { method: "DELETE" }),
};

// Notifications
export const notificationsAPI = {
  getAll: (limit = 20) => fetchAPI(`/notifications?limit=${limit}`),
  getUnreadCount: () => fetchAPI(`/notifications/unread-count`),
  markAsRead: (id: string) =>
    fetchAPI(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllAsRead: () =>
    fetchAPI(`/notifications/read-all`, { method: "PATCH" }),
};

// Marketplace Listings
export const listingsAPI = {
  getAll: (params?: {
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    city?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append("category", params.category);
    if (params?.minPrice !== undefined) searchParams.append("minPrice", params.minPrice.toString());
    if (params?.maxPrice !== undefined) searchParams.append("maxPrice", params.maxPrice.toString());
    if (params?.city) searchParams.append("city", params.city);
    if (params?.search) searchParams.append("search", params.search);
    if (params?.limit) searchParams.append("limit", params.limit.toString());
    if (params?.offset) searchParams.append("offset", params.offset.toString());
    return fetchAPI(`/listings?${searchParams.toString()}`);
  },
  getOne: (id: string) => fetchAPI(`/listings/${id}`),
  create: (listing: {
    title: string;
    description: string;
    price: number;
    category: string;
    condition: string;
    images?: string[];
    location?: string;
    city?: string;
    postcode?: string;
  }) =>
    fetchAPI(`/listings`, {
      method: "POST",
      body: JSON.stringify(listing),
    }),
  update: (id: string, updates: Partial<{
    title: string;
    description: string;
    price: number;
    category: string;
    condition: string;
    images?: string[];
    location?: string;
    city?: string;
    postcode?: string;
    status: string;
  }>) =>
    fetchAPI(`/listings/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  delete: (id: string) =>
    fetchAPI(`/listings/${id}`, { method: "DELETE" }),
  getMyListings: () => fetchAPI(`/my-listings`),
  save: (listingId: string) =>
    fetchAPI(`/saved-listings`, {
      method: "POST",
      body: JSON.stringify({ listingId }),
    }),
  unsave: (listingId: string) =>
    fetchAPI(`/saved-listings/${listingId}`, { method: "DELETE" }),
  getSaved: () => fetchAPI(`/saved-listings-market`),
};