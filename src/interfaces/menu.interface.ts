import { Document } from "mongoose";

export interface IReview {
  user: string;
  name: string;
  rating: number;
  comment: string;
}

export interface IMenu extends Document {
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  availability: boolean;
  ratings: number;
  numReviews: number;
  reviews: IReview[];
  featured: boolean;
  discount: number;
  published: boolean; // New field for publish/unpublish
  preparationTime: number; // in minutes
  allergens: string[];
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  calories?: number;
  createdAt: Date;
  updatedAt: Date;
} 