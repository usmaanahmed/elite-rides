// Partner ke database queries (sirf queries, koi business logic nahi)
import { PartnerModel } from "./partner.model.js";
import { PartnerInput } from "./partner.types.js";

export function findAllPartners() {
  return PartnerModel.find().sort({ name: 1 }).lean();
}

export function findPartnerById(id: string) {
  return PartnerModel.findById(id).lean();
}

export function createPartner(data: PartnerInput & { logoFileName: string }) {
  return PartnerModel.create(data);
}

export function updatePartnerById(id: string, data: Partial<PartnerInput> & { logoFileName?: string }) {
  return PartnerModel.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deletePartnerById(id: string) {
  return PartnerModel.findByIdAndDelete(id).lean();
}
