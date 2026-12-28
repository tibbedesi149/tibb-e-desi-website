export interface Post {
  slug: string;
  title: string;
  tag: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
}

// Shown only when the database cannot be reached.
export const posts: Post[] = [];
