// FAQ ki business logic
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { createFaqGroup, deleteFaqGroupById, findAllFaqGroups, updateFaqGroupById } from "./faq.repository.js";
import { FaqGroupInput, FaqGroupRecord, FaqGroupResponse, FaqItemRecord, FaqItemResponse } from "./faq.types.js";

// Ek FAQ ko frontend ke format me badalta hai
function toFaqItemResponse(item: FaqItemRecord): FaqItemResponse {
  return {
    id: item._id.toString(),
    question: item.question,
    answer: item.answer,
  };
}

// Database wale group ko frontend ke format me badalta hai
function toFaqGroupResponse(group: FaqGroupRecord): FaqGroupResponse {
  const faqs: FaqItemResponse[] = [];
  for (const item of group.faqs) {
    faqs.push(toFaqItemResponse(item));
  }

  return {
    id: group._id.toString(),
    heading: group.heading,
    icon: group.icon,
    faqs,
  };
}

export async function getAllFaqs(): Promise<FaqGroupResponse[]> {
  const groups = await findAllFaqGroups();
  return groups.map((group) => toFaqGroupResponse(group as unknown as FaqGroupRecord));
}

export async function createFaq(input: FaqGroupInput): Promise<FaqGroupResponse> {
  const group = await createFaqGroup(input);
  return toFaqGroupResponse(group.toObject() as unknown as FaqGroupRecord);
}

export async function updateFaq(id: string, input: FaqGroupInput): Promise<FaqGroupResponse> {
  if (!isValidObjectId(id)) {
    throw new AppError("FAQ group not found", 404);
  }

  const updatedGroup = await updateFaqGroupById(id, input);
  if (!updatedGroup) {
    throw new AppError("FAQ group not found", 404);
  }
  return toFaqGroupResponse(updatedGroup as unknown as FaqGroupRecord);
}

export async function deleteFaq(id: string): Promise<void> {
  if (!isValidObjectId(id)) {
    throw new AppError("FAQ group not found", 404);
  }

  const deletedGroup = await deleteFaqGroupById(id);
  if (!deletedGroup) {
    throw new AppError("FAQ group not found", 404);
  }
}
