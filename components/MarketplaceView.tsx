import React, { useState, useCallback, useEffect } from 'react';
import type { Listing, PriceSuggestion, SavedItem } from '../types';
import { generateListingDescription } from '../services/geminiService';
import Spinner from './Spinner';
import { ArrowUpRightIcon } from './icons/ArrowUpRightIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface MarketplaceViewProps {
  listings: Listing[];
  priceSuggestion: PriceSuggestion | null;
  selectedItem: SavedItem;
  onBackToInventory: () => void;
  onSaveListing: (listingDetails: { title: string; price: string; description: string }) => Promise<void>;
}

const ListingCard: React.FC<{ listing: Listing }> = React.memo(({ listing }) => (
    <a 
        href={listing.url} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="block bg-slate-800 p-4 rounded-lg shadow-md hover:shadow-teal-500/20 hover:bg-slate-700/50 border border-slate-700 transition-all duration-300 group flex flex-col"
    >
        {listing.imageUrl ? (
            <div className="w-full aspect-square bg-slate-700 rounded-md mb-3 overflow-hidden">
                <img src={listing.imageUrl} alt={listing.title || 'Product image'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
        ) : (
             <div className="w-full aspect-square bg-slate-700 rounded-md mb-3 flex items-center justify-center">
                <p className="text-xs text-slate-400">No Image</p>
            </div>
        )}
        <div className="flex justify-between items-start flex-grow">
            <h3 className="text-base font-semibold text-gray-200 group-hover:text-teal-300 flex-1">{listing.title}</h3>
            {listing.type === 'listing' &&
              <ArrowUpRightIcon className="w-5 h-5 text-gray-400 group-hover:text-teal-400 transition-transform transform-gpu group-hover:translate-x-1 group-hover:-translate-y-1 ml-2 shrink-0" />
            }
        </div>
        <p className="text-sm text-gray-400 mt-1">{listing.source}</p>
        {listing.price && <p className="text-lg font-bold text-teal-400 mt-2">{listing.price}</p>}
    </a>
));

const ListingEditor: React.FC<{ item: SavedItem, priceSuggestion: PriceSuggestion | null, onSave: (details: { title: string, price: string, description: string }) => Promise<void> }> = ({ item, priceSuggestion, onSave }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const [title, setTitle] = useState(item.listingTitle || item.itemName);
    const [description, setDescription] = useState(item.listingDescription || '');
    const [price, setPrice] = useState(item.listingPrice || '');

    useEffect(() => {
        // Pre-fill price from suggestion only if not already saved
        if (!item.listingPrice && priceSuggestion?.maxPrice) {
            setPrice(priceSuggestion.maxPrice);
        }
    }, [priceSuggestion, item.listingPrice]);

    const handleGenerateListing = useCallback(async () => {
        setIsGenerating(true);
        try {
            const fullText = await generateListingDescription(item.itemName);
            const titleMatch = fullText.match(/Title:(.*)/);
            const descriptionMatch = fullText.match(/Description:([\s\S]*?)Keywords:/);
            
            if (titleMatch) setTitle(titleMatch[1].trim());
            if (descriptionMatch) setDescription(descriptionMatch[1].trim());
        } catch (error) {
            console.error("Failed to generate description:", error);
            setDescription("Could not generate a description. Please write one manually.");
        } finally {
            setIsGenerating(false);
        }
    }, [item.itemName]);
    
    const handleSave = async () => {
        setIsSaving(true);
        await onSave({ title, price, description });
        setIsSaving(false);
    }

    return (
        <div className="w-full mt-8 p-6 bg-slate-800/50 rounded-lg border border-slate-700">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold text-gray-200">Create & Save Listing</h3>
                {!description && (
                     <button onClick={handleGenerateListing} disabled={isGenerating} className="group flex items-center justify-center gap-2 px-4 py-2 bg-indigo-500 text-white text-sm font-bold rounded-full hover:bg-indigo-600 transition-all duration-300 disabled:bg-indigo-800 disabled:cursor-not-allowed">
                         {isGenerating ? <Spinner message="Generating..." size="small" /> : 
                         <>
                            <SparklesIcon className="w-5 h-5 transition-transform group-hover:scale-125" />
                            Auto-generate
                         </>
                         }
                     </button>
                )}
             </div>
             
             <div className="space-y-4">
                 <div>
                     <label htmlFor="title" className="block text-sm font-medium text-gray-400">Title</label>
                     <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"/>
                 </div>
                 <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-400">Price ($)</label>
                    <input type="text" id="price" value={price} onChange={e => setPrice(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200" placeholder="e.g., 25.00"/>
                    {priceSuggestion && <p className="text-xs text-gray-500 mt-1">Suggested range: ${priceSuggestion.minPrice} - ${priceSuggestion.maxPrice}</p>}
                 </div>
                 <div>
                     <label htmlFor="description" className="block text-sm font-medium text-gray-400">Description</label>
                     <textarea id="description" rows={8} value={description} onChange={e => setDescription(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200" placeholder="Item description..."></textarea>
                 </div>
                 <button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-indigo-800 disabled:cursor-not-allowed">
                     {isSaving ? 'Saving...' : 'Save Listing Details'}
                 </button>
             </div>
        </div>
    );
};

const MarketplaceView: React.FC<MarketplaceViewProps> = ({ listings, priceSuggestion, selectedItem, onBackToInventory, onSaveListing }) => {
  const specificListings = listings.filter(l => l.type === 'listing');
  const searchLinks = listings.filter(l => l.type === 'search');
  const objectName = [selectedItem.color, selectedItem.brand, selectedItem.material, selectedItem.itemName, selectedItem.category, selectedItem.size ? `(Size: ${selectedItem.size})` : ''].filter(Boolean).join(' ').trim();

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center space-y-8 animate-fade-in p-4">
        <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-200">Market Research for:</h2>
            <p className="text-2xl font-semibold text-teal-300 mt-1">{objectName}</p>
        </div>
        
        {priceSuggestion && (
          <div className="w-full p-6 bg-slate-800/50 rounded-lg border-2 border-teal-500/50 text-center shadow-lg">
            <h3 className="text-xl font-bold text-gray-200 mb-2">Suggested Price Range</h3>
            <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-green-400">
                {`$${priceSuggestion.minPrice} - $${priceSuggestion.maxPrice}`}
            </p>
            <p className="text-sm text-gray-400 mt-2 max-w-2xl mx-auto">{priceSuggestion.summary}</p>
          </div>
        )}

        {priceSuggestion?.similarItemsUsed && priceSuggestion.similarItemsUsed.length > 0 && (
             <div className="w-full">
                <h3 className="text-2xl font-bold text-gray-200 mb-4 text-center">Items Used for Price Estimate</h3>
                <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {priceSuggestion.similarItemsUsed.map((listing, index) => (
                        <ListingCard key={`similar-${index}`} listing={listing} />
                    ))}
                </div>
            </div>
        )}

        {specificListings.length > 0 && (
            <div className="w-full">
                <h3 className="text-2xl font-bold text-gray-200 mb-4 text-center">Specific Listings Found</h3>
                <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {specificListings.map((listing, index) => (
                        <ListingCard key={`listing-${index}`} listing={listing} />
                    ))}
                </div>
            </div>
        )}
        
        {searchLinks.length > 0 && (
            <div className="w-full">
                <h3 className="text-2xl font-bold text-gray-200 mb-4 text-center">Search Marketplaces</h3>
                <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchLinks.map((listing, index) => (
                        <ListingCard key={`search-${index}`} listing={listing} />
                    ))}
                </div>
            </div>
        )}

        {listings.length === 0 && (
            <p className="text-gray-400 text-center text-lg bg-slate-800 p-6 rounded-lg border border-slate-700">No market listings or search links could be found for this item.</p>
        )}
        
        <ListingEditor item={selectedItem} priceSuggestion={priceSuggestion} onSave={onSaveListing} />
        
        <button onClick={onBackToInventory} className="mt-8 px-6 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors">
            Back to Inventory
        </button>
    </div>
  );
};

export default MarketplaceView;