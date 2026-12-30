import mongoose, { Schema, Model } from "mongoose";

export interface IGiftReservation {
  name: string;
  phone: string;
  reservedAt: Date;
}

export interface IGift {
  name: string;
  category: string;
  exampleUrl?: string;
  isReserved: boolean;
  reservedBy?: IGiftReservation;
  createdAt: Date;
  updatedAt: Date;
}

const ReservationSchema = new Schema<IGiftReservation>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    reservedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const GiftSchema = new Schema<IGift>(
  {
    name: {
      type: String,
      required: [true, "O nome do presente é obrigatório."],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "A categoria do presente é obrigatória."],
      trim: true,
      default: "Cozinha",
    },
    exampleUrl: {
      type: String,
      trim: true,
      default: "",
    },
    isReserved: {
      type: Boolean,
      default: false,
      index: true,
    },
    reservedBy: {
      type: ReservationSchema,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

GiftSchema.index({ category: 1, name: 1 });

const GiftModel: Model<IGift> =
  mongoose.models.Gift || mongoose.model<IGift>("Gift", GiftSchema);

export default GiftModel;
