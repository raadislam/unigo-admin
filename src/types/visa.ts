export type VerificationStatus = "not_verified" | "pending_review" | "verified";
export type CountrySummary = { id: number; name: string; iso2: string; iso3: string | null; flag_emoji: string | null };
export type VisaRequirementSource = { id: number; source_type: "official" | "provider" | "secondary"; source_name: string | null; source_url: string; provider_name: string | null; provider_record_id: string | null; source_last_checked_at: string | null; is_primary: boolean; verification_notes: string | null };
export type VisaRequirement = {
  id: number; country_id: number; country?: CountrySummary; passport_nationality_iso3: string; passport_nationality_name: string;
  travel_purpose: "tourism" | "business" | "study" | "transit" | "work"; requirement_type: string | null; visa_required: boolean | null;
  visa_free_available: boolean | null; visa_on_arrival_available: boolean | null; evisa_available: boolean | null; maximum_permitted_stay: string | null;
  entry_count: string | null; passport_validity_rule: string | null; blank_passport_pages_rule: string | null; return_ticket_rule: string | null;
  proof_of_funds_rule: string | null; accommodation_rule: string | null; travel_insurance_rule: string | null; health_requirements: string | null;
  transit_requirements: string | null; application_channel: string | null; application_fee: string | null; processing_time: string | null;
  required_documents: string[] | null; verification_status: VerificationStatus; is_published: boolean; sources?: VisaRequirementSource[]; updated_at: string;
};
