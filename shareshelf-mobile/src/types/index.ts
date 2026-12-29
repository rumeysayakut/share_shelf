export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  createdAt?: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
};

export type Book = {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  publisher?: string;
  publicationYear?: number;
  pageCount?: number;
  coverImageUrl?: string;
  description?: string;
  createdById?: number;
};

export type BookShare = {
  id: number;
  userId: number;
  userFirstName: string;
  userLastName: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  bookCoverImageUrl?: string;
  shareType: string;
  status: string;
  depositAmount?: number;
  salePrice?: number;
  conditionDescription?: string;
  description?: string;
};

export type Community = {
  id: number;
  name: string;
  description?: string;
  coverImageUrl?: string;
  visibility: string;
  creatorName?: string;
  memberCount: number;
  currentUserMember: boolean;
  currentUserJoinRequestStatus?: string;
};

export type Borrowing = {
  id: number;
  bookShareId: number;
  bookTitle: string;
  ownerId: number;
  ownerFirstName: string;
  ownerLastName: string;
  borrowerId: number;
  borrowerFirstName: string;
  borrowerLastName: string;
  status: string;
  statusLabel?: string;
  ownerHandoverConfirmed: boolean;
  borrowerHandoverConfirmed: boolean;
  requestedAt?: string;
  dueDate?: string;
};
