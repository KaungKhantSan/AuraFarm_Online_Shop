export interface User {
  _id: string;
  username: string;
  email: string;
  role: "customer" | "admin";
  avatar?: Image[];
  createdAt?: string;
}

interface Image {
  url: string;
  public_alt: string;
}
