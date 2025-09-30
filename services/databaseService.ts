import { ListingStatus } from '../types';
import type { SavedItem, ItemDetails } from '../types';

const INVENTORY_KEY = 'ai_market_scanner_inventory';

// Helper to get all items from localStorage
const getAllItems = (): SavedItem[] => {
    try {
        const itemsJson = localStorage.getItem(INVENTORY_KEY);
        if (!itemsJson) return [];
        
        const items = JSON.parse(itemsJson);
        // Ensure createdAt is a string for consistent sorting, even if old data exists
        return items.map((item: any) => ({ ...item, createdAt: String(item.createdAt) }));
    } catch (error) {
        console.error("Could not parse inventory from localStorage", error);
        return [];
    }
};

// Helper to save all items to localStorage
const saveAllItems = (items: SavedItem[]) => {
    try {
        // Sort by createdAt descending before saving
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const itemsJson = JSON.stringify(items);
        localStorage.setItem(INVENTORY_KEY, itemsJson);
    } catch (error) {
        console.error("Could not save inventory to localStorage", error);
    }
};


// No longer uploads to a server, just passes the data URL through.
// The async keyword is kept to maintain the function signature and avoid breaking changes in App.tsx
export const uploadImage = async (imageDataUrl: string, fileName: string): Promise<string> => {
    return Promise.resolve(imageDataUrl);
};


export const getItems = async (): Promise<SavedItem[]> => {
    // The ordering is handled when items are saved.
    // Here we just retrieve the already sorted list.
    return Promise.resolve(getAllItems());
};

export const saveItem = async (itemDetails: ItemDetails, garmentImageUrl: string, labelImageUrl: string): Promise<string> => {
    const items = getAllItems();
    const id = crypto.randomUUID();
    const newItem: SavedItem = {
        ...itemDetails,
        id,
        garmentImageUrl,
        labelImageUrl,
        status: ListingStatus.TO_LIST,
        createdAt: new Date().toISOString(),
    };
    items.push(newItem);
    saveAllItems(items);
    return Promise.resolve(id);
};

export const deleteItem = async (id: string): Promise<void> => {
    let items = getAllItems();
    items = items.filter(item => item.id !== id);
    saveAllItems(items);
    return Promise.resolve();
};

export const updateItem = async (id: string, updatedData: Partial<SavedItem>): Promise<void> => {
    let items = getAllItems();
    items = items.map(item => item.id === id ? { ...item, ...updatedData } : item);
    saveAllItems(items);
    return Promise.resolve();
};