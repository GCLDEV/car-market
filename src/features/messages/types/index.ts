export interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  carId: string;
  readAt: string | null;
  createdAt: string;
  sender?: { id: string; name: string };
  receiver?: { id: string; name: string };
  car?: { id: string; title: string };
}

export interface MessagesListResponse {
  data: Message[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateMessageRequest {
  content: string;
  senderId: string;
  receiverId: string;
  carId: string;
}
