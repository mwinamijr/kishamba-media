// Mirrors backend/prisma/schema.prisma + backend/README.md §4 API contract.
// Keep in sync manually for now; consider generating from the Prisma schema
// (prisma-json-schema-generator or a shared package) once both apps are stable.

export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "EDITOR_IN_CHIEF"
  | "MANAGING_EDITOR"
  | "SECTION_EDITOR"
  | "COPY_EDITOR"
  | "REPORTER"
  | "CONTRIBUTOR"
  | "PHOTOJOURNALIST"
  | "SOCIAL_MEDIA_MANAGER"
  | "MODERATOR"
  | "SUBSCRIBER"
  | "USER";

export type ArticleStatus =
  | "DRAFT"
  | "IN_REVIEW"
  | "APPROVED"
  | "PUBLISHED"
  | "CORRECTED"
  | "RETRACTED";

export interface UserSummary {
  id: string;
  username: string;
  firstName?: string | null;
  lastName?: string | null;
}

export type ArticleType =
  | "NEWS"
  | "ANALYSIS"
  | "OPINION"
  | "FEATURE"
  | "INTERVIEW"
  | "EXPLAINER"
  | "LIVE"
  | "VIDEO"
  | "GALLERY";

export interface AuthorProfile extends UserSummary {
  bio?: string | null;
  profilePicUrl?: string | null;
  role: Role;
  articleCount: number;
}

export interface LiveUpdate {
  id: string;
  title?: string | null;
  body: string;
  isPinned: boolean;
  createdAt: string;
  author: UserSummary;
}

export interface YoutubeVideo {
  id: string; // YouTube video id
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  views?: number | null;
  publishedAt: string;
  isHidden: boolean;
  article?: { slug: string } | null;
}

export type AdPlacement = "LEADERBOARD" | "RECTANGLE" | "IN_ARTICLE";

export interface Ad {
  id: string;
  name: string;
  advertiser: string;
  placement: AdPlacement;
  imageUrl: string;
  linkUrl: string;
  altText?: string | null;
  startsAt: string;
  endsAt?: string | null;
  isActive: boolean;
  impressions: number;
  clicks: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export interface NewsletterIssue {
  id: string;
  subject: string;
  recipientCount: number;
  sentAt: string;
}

export type PaymentMethod = "MPESA" | "TIGOPESA" | "AIRTELMONEY" | "HALOPESA" | "SANDBOX";

export interface Payment {
  id: string;
  plan: "MONTHLY" | "YEARLY";
  amount: number;
  method: PaymentMethod;
  phone: string;
  reference: string;
  status: "PENDING" | "PAID" | "REJECTED";
  createdAt: string;
  user?: { id: string; username: string; email: string };
}

export interface MembershipPlans {
  plans: { id: "MONTHLY" | "YEARLY"; amount: number; days: number; label: string }[];
  payTo: { lipaNamba: string | null; name: string };
  sandbox: boolean;
}

export interface PublicCorrection {
  id: string;
  correctionNote: string;
  createdAt: string;
}

export interface User extends UserSummary {
  email: string;
  role: Role;
  phone?: string | null;
  profilePicUrl?: string | null;
  bio?: string | null;
  membershipExpiresAt?: string | null;
  // Only populated for SECTION_EDITOR — the categories they're allowed to
  // act on (mirrors backend/utils/permissions.js's isScopedToArticle()).
  editedCategories?: { id: string; slug: string }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder?: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  articleCount?: number; // present on GET /api/tags (admin list), not on the tags embedded in an Article
}

export interface ContentBlock {
  type: "paragraph" | "image" | "subheading" | "quote" | "embed";
  text?: string;
  imageUrl?: string;
  alignment?: "left" | "center" | "right";
}

export interface Source {
  id: string;
  label: string;
  url?: string | null;
}

export interface ArticleImage {
  id: string;
  title?: string | null;
  url: string;
  mimeType?: string;
  size?: number;
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  summary?: string | null;
  contentBlocks: ContentBlock[];
  dateline?: string | null;
  status: ArticleStatus;
  type: ArticleType;
  isBreaking: boolean;
  isFeatured: boolean;
  isPremium?: boolean;
  // Set by the API on premium stories the viewer can't fully read.
  isLocked?: boolean;
  featuredImageUrl?: string | null;
  featuredImageCaption?: string | null;
  videoUrl?: string | null;
  // Computed by the API: featuredImageUrl, else first upload, else first
  // image block. Use this everywhere a thumbnail/hero is shown.
  coverImageUrl?: string | null;
  readingMinutes?: number;
  publishAt?: string | null;
  publishedAt?: string | null;
  views: number;
  category: Category;
  reportedBy: UserSummary;
  editedBy?: UserSummary | null;
  tags: Tag[];
  sources: Source[];
  images: ArticleImage[];
  createdAt: string;
  updatedAt: string;
}

export interface ArticleRevision {
  id: string;
  editedBy: UserSummary;
  correctionNote?: string | null;
  snapshot: Pick<Article, "headline" | "summary" | "contentBlocks">;
  createdAt: string;
}

export interface Comment {
  id: string;
  articleId: string;
  user: UserSummary;
  parentId?: string | null;
  content: string;
  createdAt: string;
  replies: Comment[];
}

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
