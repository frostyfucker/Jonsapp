import React, { useState, useCallback } from 'react';
import { SavedItem, ListingStatus } from '../types';
import Spinner from './Spinner';

interface InventoryViewProps {
    items: SavedItem[];
    onScanNew: () => void;
    onSelectItem: (item: SavedItem) => void;
    onDeleteItem: (id: string) => Promise<void>;
    onUpdateStatus: (id: string, status: ListingStatus) => Promise<void>;
    activeFilter: ListingStatus | 'All';
    onFilterChange: (filter: ListingStatus | 'All') => void;
    isLoading: boolean;
}

const statusColors: { [key in ListingStatus]: { bg: string, text: string } } = {
    [ListingStatus.TO_LIST]: { bg: 'bg-blue-500/20', text: 'text-blue-300' },
    [ListingStatus.LISTED]: { bg: 'bg-green-500/20', text: 'text-green-300' },
    [ListingStatus.SOLD]: { bg: 'bg-purple-500/20', text: 'text-purple-300' },
};

const InventoryCard: React.FC<{ 
    item: SavedItem, 
    onSelect: () => void, 
    onDelete: (id: string) => Promise<void>,
    onUpdateStatus: (id: string, status: ListingStatus) => Promise<void> 
}> = React.memo(({ item, onSelect, onDelete, onUpdateStatus }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    
    const handleDelete = useCallback(async (e: React.MouseEvent) => {
        e.stopPropagation(); 
        if (window.confirm(`Are you sure you want to delete "${item.itemName}"?`)) {
            setIsUpdating(true);
            await onDelete(item.id);
            // No need to setIsUpdating(false) as the component will be removed
        }
    }, [onDelete, item.id, item.itemName]);

    const handleStatusChange = useCallback(async (e: React.ChangeEvent<HTMLSelectElement>) => {
        e.stopPropagation();
        setIsUpdating(true);
        await onUpdateStatus(item.id, e.target.value as ListingStatus);
        setIsUpdating(false);
    }, [onUpdateStatus, item.id]);

    return (
        <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 flex flex-col transition-all duration-300 hover:border-teal-500/50 hover:shadow-teal-500/20 relative">
            {isUpdating && <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center rounded-lg z-10"><Spinner message="Updating..." size="small" /></div>}
            <div className="relative aspect-square w-full">
                <img src={item.garmentImageUrl} alt={item.itemName} className="aspect-square w-full object-cover rounded-t-lg"/>
                <div className={`absolute top-2 left-2 px-2 py-1 text-xs font-bold rounded-full ${statusColors[item.status].bg} ${statusColors[item.status].text} border border-current`}>
                    {item.status}
                </div>
                <button onClick={handleDelete} className="absolute top-2 right-2 bg-red-600/50 hover:bg-red-600 text-white rounded-full p-1.5 backdrop-blur-sm transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-lg text-gray-200 truncate" title={item.itemName}>{item.itemName}</h3>
                <p className="text-sm text-gray-400 truncate">{item.brand || 'No brand'}</p>
                <div className="mt-4 space-y-2">
                     <select 
                        value={item.status} 
                        onChange={handleStatusChange}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full bg-slate-700 border border-slate-600 text-white text-sm rounded-lg p-2 focus:ring-teal-500 focus:border-teal-500"
                    >
                        {Object.values(ListingStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                    <button onClick={onSelect} className="w-full text-center bg-teal-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-700 transition-colors">
                        Find Listings
                    </button>
                </div>
            </div>
        </div>
    );
});

const SkeletonCard: React.FC = () => (
    <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 flex flex-col animate-pulse">
        <div className="aspect-square w-full bg-slate-700 rounded-t-lg"></div>
        <div className="p-4 flex flex-col flex-grow">
            <div className="h-6 bg-slate-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-slate-700 rounded w-1/2"></div>
            <div className="mt-4 space-y-2">
                <div className="h-10 bg-slate-700 rounded-lg"></div>
                <div className="h-10 bg-slate-700 rounded-lg"></div>
            </div>
        </div>
    </div>
);

const FilterButton: React.FC<{
    filter: ListingStatus | 'All';
    activeFilter: ListingStatus | 'All';
    onClick: (filter: ListingStatus | 'All') => void;
}> = ({ filter, activeFilter, onClick }) => (
    <button
        onClick={() => onClick(filter)}
        className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
            activeFilter === filter
                ? 'bg-teal-500 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
        }`}
    >
        {filter}
    </button>
);

const InventoryView: React.FC<InventoryViewProps> = ({ items, onScanNew, onSelectItem, onDeleteItem, onUpdateStatus, activeFilter, onFilterChange, isLoading }) => {
  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col space-y-6 animate-fade-in p-4">
        <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-3xl font-bold text-gray-200">Your Inventory</h2>
            <div className="flex items-center gap-2 p-1 bg-slate-800 rounded-full">
                <FilterButton filter="All" activeFilter={activeFilter} onClick={onFilterChange} />
                <FilterButton filter={ListingStatus.TO_LIST} activeFilter={activeFilter} onClick={onFilterChange} />
                <FilterButton filter={ListingStatus.LISTED} activeFilter={activeFilter} onClick={onFilterChange} />
                <FilterButton filter={ListingStatus.SOLD} activeFilter={activeFilter} onClick={onFilterChange} />
            </div>
            <button onClick={onScanNew} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-full hover:bg-indigo-700 transition-all duration-300 shadow-lg transform hover:scale-105">
                Scan New Item
            </button>
        </div>

        {isLoading ? (
            <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
        ) : items.length > 0 ? (
             <div className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {items.map(item => (
                    <InventoryCard 
                        key={item.id} 
                        item={item} 
                        onSelect={() => onSelectItem(item)} 
                        onDelete={onDeleteItem}
                        onUpdateStatus={onUpdateStatus}
                    />
                ))}
             </div>
        ) : (
            <div className="text-center py-20 px-6 bg-slate-800/50 rounded-lg border-2 border-dashed border-slate-700 w-full">
                <h3 className="text-2xl font-bold text-gray-300">Inventory is Empty</h3>
                <p className="text-gray-400 mt-2">No items match the current filter.</p>
                <p className="text-gray-500 mt-2">Try selecting a different filter or scan a new item!</p>
            </div>
        )}
       
    </div>
  );
};

export default React.memo(InventoryView);