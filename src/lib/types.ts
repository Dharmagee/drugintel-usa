export type DataSource = "typesense" | "supabase" | "openfda" | "snapshot" | "sample";

export type DrugRecord = {
  id: string;
  setId?: string;
  brandNames: string[];
  genericNames: string[];
  substanceNames: string[];
  manufacturerNames: string[];
  productNdcs: string[];
  routes: string[];
  dosageForms: string[];
  applicationNumbers: string[];
  productType?: string;
  indications?: string;
  warnings?: string;
  boxedWarning?: string;
  dosageAndAdministration?: string;
  adverseReactions?: string;
  contraindications?: string;
  drugInteractions?: string;
  description?: string;
};

export type ShortageRecord = {
  id: string;
  genericName?: string;
  brandName?: string;
  status?: string;
  shortageReason?: string;
  relatedInfo?: string;
  updateDate?: string;
};

export type RecallRecord = {
  id: string;
  recallNumber?: string;
  status?: string;
  classification?: string;
  productDescription?: string;
  reasonForRecall?: string;
  recallingFirm?: string;
  reportDate?: string;
};

export type NdcProduct = {
  ndc: string;
  proprietaryName?: string;
  genericName?: string;
  dosageForm?: string;
  route?: string;
  labelerName?: string;
};

export type ApprovalRecord = {
  applicationNumber?: string;
  sponsorName?: string;
  brandName?: string;
  activeIngredients?: string;
};

export type SearchHit = {
  id: string;
  brandNames: string[];
  genericNames: string[];
  manufacturerNames: string[];
  productNdcs: string[];
  indicationsPreview?: string;
  source: DataSource;
  isSample: boolean;
};

export type AutocompleteSuggestion = {
  id: string;
  label: string;
  subtitle?: string;
  source: DataSource;
  isSample: boolean;
};

export type QueryInterpretation = {
  original: string;
  terms: string[];
  intent?: string;
  source: "groq" | "local" | "passthrough";
  isSample: boolean;
};

export type SearchResponse = {
  query: string;
  hits: SearchHit[];
  source: DataSource;
  isSample: boolean;
  notice?: string;
  interpretation?: QueryInterpretation;
};

export type AutocompleteResponse = {
  query: string;
  suggestions: AutocompleteSuggestion[];
  source: DataSource;
  isSample: boolean;
  notice?: string;
  interpretation?: QueryInterpretation;
};

export type DrugDetail = DrugRecord & {
  shortages: ShortageRecord[];
  recalls: RecallRecord[];
  ndcProducts: NdcProduct[];
  approvals: ApprovalRecord[];
  source: DataSource;
  isSample: boolean;
  notice?: string;
};

export type SummaryResponse = {
  summary: string;
  source: "groq" | "sample";
  isSample: boolean;
  model?: string;
  notice?: string;
};

export type SnapshotDrug = DrugRecord & {
  shortages: ShortageRecord[];
  recalls: RecallRecord[];
  ndcProducts: NdcProduct[];
  approvals: ApprovalRecord[];
};

export type FdaSnapshot = {
  version: 1;
  ingestedAt: string;
  source: "openFDA";
  seedQueries: string[];
  drugs: SnapshotDrug[];
  shortages: ShortageRecord[];
  recalls: RecallRecord[];
};

export type ServiceStatus = {
  typesense: boolean;
  supabase: boolean;
  groq: boolean;
  openFdaKey: boolean;
  snapshot: {
    ingestedAt?: string;
    drugCount: number;
    shortageCount: number;
    recallCount: number;
  };
};
