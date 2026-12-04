import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  Article,
  ArticleImage,
  ArticleRevision,
  ArticleStatus,
  Category,
  Comment,
  ContentBlock,
  LiveUpdate,
  Ad,
  ContactMessage,
  MembershipPlans,
  NewsletterIssue,
  NewsletterSubscriber,
  Payment,
  PaymentMethod,
  YoutubeVideo,
  Paginated,
  Role,
  Tag,
  User,
} from "@/types/api";

// Single RTK Query api slice for the whole app. Generated hooks +
// tag-based cache invalidation mean the newsroom dashboard updates itself
// automatically after every editorial action, with no manual refetch logic.
export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
    credentials: "include", // sends the httpOnly session cookie set by the backend
  }),
  tagTypes: ["Article", "Category", "TagTaxonomy", "Comment", "Me", "User", "Image", "LiveUpdate", "Video", "Ad", "Contact", "Newsletter", "Payment", "Membership"],
  endpoints: (builder) => ({
    // --- Auth ---------------------------------------------------------
    getMe: builder.query<{ user: User }, void>({
      query: () => "/auth/me",
      providesTags: ["Me"],
    }),
    login: builder.mutation<{ user: User }, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      invalidatesTags: ["Me"],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
      invalidatesTags: ["Me"],
    }),
    // Self-service edit (or an admin editing someone else's profile — the
    // backend allows both, see backend/README.md §4). Used by /profile.
    updateMyProfile: builder.mutation<
      User,
      { id: string; username?: string; email?: string; phone?: string; firstName?: string; lastName?: string }
    >({
      query: ({ id, ...body }) => ({ url: `/auth/users/${id}/profile`, method: "PUT", body }),
      invalidatesTags: ["Me"],
    }),
    updateMyPassword: builder.mutation<
      { message: string },
      { id: string; currentPassword: string; newPassword: string }
    >({
      query: ({ id, ...body }) => ({ url: `/auth/users/${id}/password`, method: "PUT", body }),
    }),

    // --- User administration (ADMIN/SUPER_ADMIN, see backend/README.md §4) ---
    getUsers: builder.query<Paginated<User>, { page?: number } | void>({
      query: (params) => ({ url: "/auth/users", params: params ?? undefined }),
      providesTags: (result) =>
        result
          ? [...result.data.map((u) => ({ type: "User" as const, id: u.id })), { type: "User" as const, id: "LIST" }]
          : [{ type: "User" as const, id: "LIST" }],
    }),
    createUserByAdmin: builder.mutation<
      { user: User; tempPassword: string },
      { username: string; email: string; role?: Role; phone?: string; firstName?: string; lastName?: string }
    >({
      query: (body) => ({ url: "/auth/create", method: "POST", body }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    assignUserRole: builder.mutation<User, { id: string; role: Role }>({
      query: ({ id, role }) => ({ url: `/auth/users/${id}/role`, method: "PUT", body: { role } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "User", id }, { type: "User", id: "LIST" }],
    }),
    // Dedicated admin-UI endpoint (previously Prisma Studio only, see
    // backend/README.md §3.5) for setting which categories a SECTION_EDITOR
    // has authority over. Full-replace: categoryIds is the user's entire
    // scope after this call, not an incremental add/remove.
    assignUserCategoryScope: builder.mutation<User, { id: string; categoryIds: string[] }>({
      query: ({ id, categoryIds }) => ({ url: `/auth/users/${id}/categories`, method: "PUT", body: { categoryIds } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "User", id }, { type: "User", id: "LIST" }],
    }),
    deleteUser: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/auth/users/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),

    // --- Categories -----------------------------------------------------
    getCategories: builder.query<Category[], void>({
      query: () => "/categories",
      providesTags: (result) =>
        result
          ? [...result.map((c) => ({ type: "Category" as const, id: c.id })), { type: "Category" as const, id: "LIST" }]
          : [{ type: "Category" as const, id: "LIST" }],
    }),
    createCategory: builder.mutation<Category, { name: string; description?: string }>({
      query: (body) => ({ url: "/categories", method: "POST", body }),
      invalidatesTags: [{ type: "Category", id: "LIST" }],
    }),
    updateCategory: builder.mutation<Category, { id: string; name: string; description?: string }>({
      query: ({ id, ...body }) => ({ url: `/categories/${id}`, method: "PUT", body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Category", id }, { type: "Category", id: "LIST" }],
    }),
    deleteCategory: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/categories/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Category", id: "LIST" }],
    }),

    // --- Tags -----------------------------------------------------------
    getTags: builder.query<Tag[], void>({
      query: () => "/tags",
      providesTags: (result) =>
        result
          ? [...result.map((t) => ({ type: "TagTaxonomy" as const, id: t.id })), { type: "TagTaxonomy" as const, id: "LIST" }]
          : [{ type: "TagTaxonomy" as const, id: "LIST" }],
    }),
    createTag: builder.mutation<Tag, { name: string }>({
      query: (body) => ({ url: "/tags", method: "POST", body }),
      invalidatesTags: [{ type: "TagTaxonomy", id: "LIST" }],
    }),
    updateTag: builder.mutation<Tag, { id: string; name: string }>({
      query: ({ id, ...body }) => ({ url: `/tags/${id}`, method: "PUT", body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "TagTaxonomy", id }, { type: "TagTaxonomy", id: "LIST" }],
    }),
    deleteTag: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/tags/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: "TagTaxonomy", id: "LIST" }],
    }),

    // --- Articles ---------------------------------------------------------
    getArticles: builder.query<
      Paginated<Article>,
      { status?: ArticleStatus; category?: string; tag?: string; q?: string; page?: number }
    >({
      query: (params) => ({ url: "/articles", params }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((a) => ({ type: "Article" as const, id: a.id })),
              { type: "Article" as const, id: "LIST" },
            ]
          : [{ type: "Article" as const, id: "LIST" }],
    }),
    getArticleBySlug: builder.query<Article, string>({
      query: (slug) => `/articles/${slug}`,
      providesTags: (_result, _err, slug) => [{ type: "Article", id: slug }],
    }),
    createArticle: builder.mutation<
      Article,
      {
        headline: string;
        summary?: string;
        contentBlocks: ContentBlock[];
        categoryId: string;
        tagNames?: string[];
        dateline?: string;
        isBreaking?: boolean;
        publishAt?: string | null;
      }
    >({
      query: (body) => ({ url: "/articles", method: "POST", body }),
      invalidatesTags: [{ type: "Article", id: "LIST" }],
    }),
    updateArticle: builder.mutation<Article, { id: string; correctionNote?: string; [key: string]: unknown }>({
      query: ({ id, ...body }) => ({ url: `/articles/${id}`, method: "PUT", body }),
      // Invalidating the whole list + this article covers both the pre-publish
      // edit case and the published-with-correction case in one place.
      invalidatesTags: (_r, _e, { id }) => [{ type: "Article", id }, { type: "Article", id: "LIST" }],
    }),
    // The single most important mutation for the newsroom dashboard: submit
    // for review / approve / publish / correct / retract all go through
    // here, and the tag invalidation means every board/list using
    // getArticles refetches automatically.
    transitionArticleStatus: builder.mutation<Article, { id: string; status: ArticleStatus }>({
      query: ({ id, status }) => ({ url: `/articles/${id}/status`, method: "PATCH", body: { status } }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Article", id }, { type: "Article", id: "LIST" }],
    }),
    getArticleRevisions: builder.query<ArticleRevision[], string>({
      query: (articleId) => `/articles/${articleId}/revisions`,
    }),

    // --- Comments ---------------------------------------------------------
    getComments: builder.query<Comment[], string>({
      query: (articleId) => `/comments/article/${articleId}`,
      providesTags: (_r, _e, articleId) => [{ type: "Comment", id: articleId }],
    }),
    createComment: builder.mutation<Comment, { articleId: string; content: string; parentId?: string }>({
      query: ({ articleId, ...body }) => ({
        url: `/comments/article/${articleId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { articleId }) => [{ type: "Comment", id: articleId }],
    }),

    // --- Live blogs ---------------------------------------------------------
    getLiveUpdates: builder.query<LiveUpdate[], string>({
      query: (articleId) => `/articles/${articleId}/live-updates`,
      providesTags: (_r, _e, articleId) => [{ type: "LiveUpdate", id: articleId }],
    }),
    createLiveUpdate: builder.mutation<LiveUpdate, { articleId: string; title?: string; body: string; isPinned?: boolean }>({
      query: ({ articleId, ...body }) => ({ url: `/articles/${articleId}/live-updates`, method: "POST", body }),
      invalidatesTags: (_r, _e, { articleId }) => [{ type: "LiveUpdate", id: articleId }],
    }),
    deleteLiveUpdate: builder.mutation<{ message: string }, { articleId: string; id: string }>({
      query: ({ articleId, id }) => ({ url: `/articles/${articleId}/live-updates/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { articleId }) => [{ type: "LiveUpdate", id: articleId }],
    }),

    // --- YouTube ---------------------------------------------------------
    getVideosAdmin: builder.query<Paginated<YoutubeVideo>, number | void>({
      query: (page) => ({ url: "/videos", params: { all: "true", pageSize: 24, page: page ?? 1 } }),
      providesTags: [{ type: "Video", id: "LIST" }],
    }),
    syncVideos: builder.mutation<{ synced: number; skipped?: string }, void>({
      query: () => ({ url: "/videos/sync", method: "POST" }),
      invalidatesTags: [{ type: "Video", id: "LIST" }],
    }),
    setVideoHidden: builder.mutation<YoutubeVideo, { id: string; isHidden: boolean }>({
      query: ({ id, isHidden }) => ({ url: `/videos/${id}`, method: "PATCH", body: { isHidden } }),
      invalidatesTags: [{ type: "Video", id: "LIST" }],
    }),
    createArticleFromVideo: builder.mutation<{ id: string; slug: string; status: string }, { id: string; categoryId?: string; publish?: boolean }>({
      query: ({ id, ...body }) => ({ url: `/videos/${id}/article`, method: "POST", body }),
      invalidatesTags: [{ type: "Video", id: "LIST" }, { type: "Article", id: "LIST" }],
    }),

    // --- Ads ---------------------------------------------------------
    getAds: builder.query<Ad[], void>({ query: () => "/ads", providesTags: [{ type: "Ad", id: "LIST" }] }),
    saveAd: builder.mutation<Ad, Partial<Ad> & { id?: string }>({
      query: ({ id, impressions, clicks, ...body }) =>
        id ? { url: `/ads/${id}`, method: "PUT", body } : { url: "/ads", method: "POST", body },
      invalidatesTags: [{ type: "Ad", id: "LIST" }],
    }),
    deleteAd: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/ads/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Ad", id: "LIST" }],
    }),

    // --- Contact inbox ---------------------------------------------------------
    getContactMessages: builder.query<ContactMessage[], void>({ query: () => "/contact", providesTags: [{ type: "Contact", id: "LIST" }] }),
    markContactRead: builder.mutation<ContactMessage, string>({
      query: (id) => ({ url: `/contact/${id}/read`, method: "PATCH" }),
      invalidatesTags: [{ type: "Contact", id: "LIST" }],
    }),
    deleteContactMessage: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/contact/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Contact", id: "LIST" }],
    }),

    // --- Newsletter ---------------------------------------------------------
    getSubscribers: builder.query<NewsletterSubscriber[], void>({ query: () => "/newsletter", providesTags: [{ type: "Newsletter", id: "SUBS" }] }),
    getNewsletterPreview: builder.query<{ subject: string; html: string; storyCount: number }, void>({
      query: () => "/newsletter/preview",
      providesTags: [{ type: "Newsletter", id: "PREVIEW" }],
    }),
    getNewsletterIssues: builder.query<NewsletterIssue[], void>({ query: () => "/newsletter/issues", providesTags: [{ type: "Newsletter", id: "ISSUES" }] }),
    sendNewsletter: builder.mutation<{ sent: number; stories?: number; reason?: string }, void>({
      query: () => ({ url: "/newsletter/send", method: "POST" }),
      invalidatesTags: [{ type: "Newsletter", id: "ISSUES" }],
    }),

    // --- Membership ---------------------------------------------------------
    getMembershipPlans: builder.query<MembershipPlans, void>({ query: () => "/membership/plans" }),
    getMyMembership: builder.query<{ active: boolean; membershipExpiresAt: string | null; payments: Payment[] }, void>({
      query: () => "/membership/me",
      providesTags: [{ type: "Membership", id: "ME" }],
    }),
    submitPayment: builder.mutation<
      { status: string; message?: string; membershipExpiresAt?: string },
      { plan: "MONTHLY" | "YEARLY"; method: PaymentMethod; phone: string; reference: string }
    >({
      query: (body) => ({ url: "/membership/payments", method: "POST", body }),
      invalidatesTags: [{ type: "Membership", id: "ME" }, "Me"],
    }),
    getPayments: builder.query<Payment[], string | void>({
      query: (status) => ({ url: "/membership/payments", params: status ? { status } : undefined }),
      providesTags: [{ type: "Payment", id: "LIST" }],
    }),
    reviewPayment: builder.mutation<{ status: string }, { id: string; status: "PAID" | "REJECTED" }>({
      query: ({ id, status }) => ({ url: `/membership/payments/${id}`, method: "PATCH", body: { status } }),
      invalidatesTags: [{ type: "Payment", id: "LIST" }],
    }),

    // --- Media ---------------------------------------------------------
    // formData must contain the file under field name "image", plus
    // optionally "name" (custom title) and "articleId" (link immediately).
    // fetchBaseQuery passes FormData through untouched — it only
    // JSON-stringifies plain objects, so the browser sets the multipart
    // Content-Type/boundary itself.
    uploadImage: builder.mutation<ArticleImage, FormData>({
      query: (formData) => ({ url: "/uploads", method: "POST", body: formData }),
      invalidatesTags: [{ type: "Image", id: "LIST" }],
    }),
    getImages: builder.query<ArticleImage[], void>({
      query: () => "/uploads",
      providesTags: [{ type: "Image", id: "LIST" }],
    }),
    deleteImage: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: `/uploads/${id}`, method: "DELETE" }),
      invalidatesTags: [{ type: "Image", id: "LIST" }],
    }),
  }),
});

export const {
  useGetMeQuery,
  useLoginMutation,
  useLogoutMutation,
  useUpdateMyProfileMutation,
  useUpdateMyPasswordMutation,
  useGetUsersQuery,
  useCreateUserByAdminMutation,
  useAssignUserRoleMutation,
  useAssignUserCategoryScopeMutation,
  useDeleteUserMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetTagsQuery,
  useCreateTagMutation,
  useUpdateTagMutation,
  useDeleteTagMutation,
  useGetArticlesQuery,
  useGetArticleBySlugQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useTransitionArticleStatusMutation,
  useGetArticleRevisionsQuery,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useGetLiveUpdatesQuery,
  useCreateLiveUpdateMutation,
  useDeleteLiveUpdateMutation,
  useGetVideosAdminQuery,
  useSyncVideosMutation,
  useSetVideoHiddenMutation,
  useCreateArticleFromVideoMutation,
  useGetAdsQuery,
  useSaveAdMutation,
  useDeleteAdMutation,
  useGetContactMessagesQuery,
  useMarkContactReadMutation,
  useDeleteContactMessageMutation,
  useGetSubscribersQuery,
  useGetNewsletterPreviewQuery,
  useGetNewsletterIssuesQuery,
  useSendNewsletterMutation,
  useGetMembershipPlansQuery,
  useGetMyMembershipQuery,
  useSubmitPaymentMutation,
  useGetPaymentsQuery,
  useReviewPaymentMutation,
  useUploadImageMutation,
  useGetImagesQuery,
  useDeleteImageMutation,
} = api;
