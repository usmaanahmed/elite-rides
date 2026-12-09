// Settings ki business logic. Doosre modules bhi getSettings() se settings parhte hain
import { createDefaultSettings, findSettings, updateSettings as saveSettings } from "./setting.repository.js";
import { SettingsInput, SettingsRecord, SettingsResponse } from "./setting.types.js";

// Database ke extra fields (_id, createdAt...) hata kar sirf settings wapas karta hai
function toSettingsResponse(record: SettingsRecord): SettingsResponse {
  return {
    office: record.office,
    // singleRates purane documents me nahi hota, isliye missing ho to khaali rates maante hain
    pricing: {
      ...record.pricing,
      // showCash purane documents me nahi hota, isliye missing ho to "on" maante hain
      showCash: record.pricing.showCash !== false,
      singleRates: {
        fixedPrice: record.pricing.singleRates?.fixedPrice || 0,
        mileageBands: record.pricing.singleRates?.mileageBands || [],
        slabBands: record.pricing.singleRates?.slabBands || [],
      },
    },
    // Purane documents me kuch extras missing ho sakte hain, isliye har price missing ho to 0 maante hain
    extras: {
      babySeatPrice: record.extras.babySeatPrice || 0,
      boosterSeatPrice: record.extras.boosterSeatPrice || 0,
      meetAndGreetPrice: record.extras.meetAndGreetPrice || 0,
      luggagePrice: record.extras.luggagePrice || 0,
      specialLuggagePrice: record.extras.specialLuggagePrice || 0,
      wheelchairPrice: record.extras.wheelchairPrice || 0,
      petPrice: record.extras.petPrice || 0,
      returnExtraPrice: record.extras.returnExtraPrice || 0,
      waitingPricePer5Minutes: record.extras.waitingPricePer5Minutes || 0,
      viaPrice: record.extras.viaPrice || 0,
    },
    general: record.general,
    // Purane documents me discount.percent nahi hota, isliye missing ho to 0 maante hain
    discount: { percent: record.discount?.percent || 0 },
  };
}

// Settings wapas karta hai. Agar abhi tak bani nahi to default values ke saath bana deta hai
export async function getSettings(): Promise<SettingsResponse> {
  const existing = await findSettings();
  if (existing) {
    return toSettingsResponse(existing as unknown as SettingsRecord);
  }

  const created = await createDefaultSettings();
  return toSettingsResponse(created.toObject() as unknown as SettingsRecord);
}

export async function updateSettings(input: SettingsInput): Promise<SettingsResponse> {
  const saved = await saveSettings(input);
  return toSettingsResponse(saved as unknown as SettingsRecord);
}
