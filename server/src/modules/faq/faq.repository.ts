// FAQ group ke database queries (sirf queries, koi business logic nahi)
import { FaqGroup } from "./faq.model.js";
import { FaqGroupInput } from "./faq.types.js";

// Purana group upar, naya neeche (jis tarah add kiya gaya)
export function findAllFaqGroups() {
  return FaqGroup.find().sort({ createdAt: 1 }).lean();
}

export function createFaqGroup(data: FaqGroupInput) {
  return FaqGroup.create(data);
}

export function updateFaqGroupById(id: string, data: FaqGroupInput) {
  return FaqGroup.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteFaqGroupById(id: string) {
  return FaqGroup.findByIdAndDelete(id).lean();
}
