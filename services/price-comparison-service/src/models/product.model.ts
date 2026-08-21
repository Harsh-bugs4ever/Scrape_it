import mongoose, { Schema } from 'mongoose';
import { Platform } from '@deallens/shared-types';

export interface IProduct {
  canonicalName: string;
  brand: string;
  model: string;
  variant: string;
  platform: Platform;
  price: number;
  currency: string;
  url: string;
  imageUrl?: string;
  availability: boolean;
  sellerName?: string;
  scrapedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    canonicalName: { type: String, required: true },
    brand: { type: String, required: true },
    model: { type: String, required: true },
    variant: { type: String, default: '' },
    platform: { type: String, enum: Object.values(Platform), required: true },
    price: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    url: { type: String, required: true },
    imageUrl: { type: String },
    availability: { type: Boolean, default: true },
    sellerName: { type: String },
    scrapedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

ProductSchema.index({ canonicalName: 1, platform: 1 });

export const ProductModel = mongoose.model<IProduct>('Product', ProductSchema);
