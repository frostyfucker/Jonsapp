export enum AppState {
  INVENTORY,
  CAMERA_READY_GARMENT,
  CAMERA_READY_LABEL,
  IDENTIFYING,
  VERIFYING,
  SEARCHING,
  RESULTS,
  ERROR
}

export enum ListingStatus {
  TO_LIST = 'To List',
  LISTED = 'Listed',
  SOLD = 'Sold',
}

export interface Listing {
  source: string;
  title?: string; // Optional for search links
  price?: string; // Optional for search links
  url: string;
  type: 'listing' | 'search'; // Differentiate between a specific item and a search page
  imageUrl?: string; // Image for visual confirmation
}

export interface PriceSuggestion {
  minPrice: string;
  maxPrice: string;
  summary: string;
  similarItemsUsed?: Listing[]; // The items used to generate the suggestion
}

export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface ItemDetails {
    itemName: string;
    brand: string;
    category: string;
    color: string;
    size: string;
    material: string;
}

export interface SavedItem extends ItemDetails {
  id: string; // Unique ID
  createdAt: string; // ISO date string for sorting
  garmentImageUrl: string; // Data URL for the image
  labelImageUrl: string; // Data URL for the image
  status: ListingStatus;
  // Optional saved listing details
  listingTitle?: string;
  listingPrice?: string;
  listingDescription?: string;
}