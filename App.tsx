import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { AppState, ListingStatus } from './types';
import type { Listing, PriceSuggestion, SavedItem } from './types';
import { analyzeClothingItem, findMarketListings } from './services/geminiService';
import * as db from './services/databaseService';
import CameraView from './components/CameraView';
import IdentificationView from './components/IdentificationView';
import MarketplaceView from './components/MarketplaceView';
import InventoryView from './components/InventoryView';
import Spinner from './components/Spinner';
import ErrorView from './components/ErrorView';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INVENTORY);

  const [inventory, setInventory] = useState<SavedItem[]>([]);
  const [isInventoryLoading, setIsInventoryLoading] = useState(true);
  const [inventoryFilter, setInventoryFilter] = useState<ListingStatus | 'All'>('All');
  
  const [garmentImageSrc, setGarmentImageSrc] = useState<string | null>(null);
  const [labelImageSrc, setLabelImageSrc] = useState<string | null>(null);
  
  const [listings, setListings] = useState<Listing[]>([]);
  const [priceSuggestion, setPriceSuggestion] = useState<PriceSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<SavedItem | null>(null);

  // Editable fields state
  const [editedIdentification, setEditedIdentification] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [brand, setBrand] = useState<string>('');
  const [size, setSize] = useState<string>('');
  const [color, setColor] = useState<string>('');
  const [material, setMaterial] = useState<string>('');

  const handleError = useCallback((message: string) => {
    setError(message);
    setAppState(AppState.ERROR);
  }, []);

  useEffect(() => {
    const loadInventory = async () => {
        setIsInventoryLoading(true);
        try {
          const items = await db.getItems();
          setInventory(items);
        } catch (e) {
            console.error("Failed to load inventory:", e);
            handleError("Could not load inventory from the database.");
        } finally {
            setIsInventoryLoading(false);
        }
    };
    loadInventory();
  }, [handleError]);


  const resetEditableFields = useCallback(() => {
    setEditedIdentification(''); setCategory(''); setBrand(''); setSize(''); setColor(''); setMaterial('');
  }, []);

  const runAnalysis = useCallback(async (garmentImg: string, labelImg: string) => {
    try {
      const result = await analyzeClothingItem(garmentImg, labelImg);
      setEditedIdentification(result.itemName || '');
      setBrand(result.brand || '');
      setCategory(result.category || '');
      setColor(result.color || '');
      setSize(result.size || '');
      setMaterial(result.material || '');
      setAppState(AppState.VERIFYING);
    } catch (err) {
      console.error(err);
      handleError('Failed to analyze the images. The AI service may be unavailable.');
    }
  }, [handleError]);

  const handleCapture = useCallback(async (imageDataUrl: string) => {
    if (appState === AppState.CAMERA_READY_GARMENT) {
      setGarmentImageSrc(imageDataUrl);
      setAppState(AppState.CAMERA_READY_LABEL);
    } else if (appState === AppState.CAMERA_READY_LABEL) {
      setLabelImageSrc(imageDataUrl);
      setAppState(AppState.IDENTIFYING);
      if (garmentImageSrc) {
        runAnalysis(garmentImageSrc, imageDataUrl);
      } else {
        handleError("Garment image was lost. Please restart the scan.");
      }
    }
  }, [appState, garmentImageSrc, runAnalysis, handleError]);

  const handleStartScan = useCallback(() => {
    setGarmentImageSrc(null); setLabelImageSrc(null); setError(null); resetEditableFields();
    setAppState(AppState.CAMERA_READY_GARMENT);
  }, [resetEditableFields]);
  
  const handleBackToInventory = useCallback(() => {
    setSelectedItem(null); setListings([]); setPriceSuggestion(null);
    setAppState(AppState.INVENTORY);
  }, []);

  const handleSaveItem = useCallback(async () => {
    if (!garmentImageSrc || !labelImageSrc) {
        handleError("Cannot save item. Missing images.");
        return;
    }
    // UX: Go back to inventory and show loading state
    setAppState(AppState.INVENTORY);
    setIsInventoryLoading(true);

    try {
      const garmentImageUrl = await db.uploadImage(garmentImageSrc, `${crypto.randomUUID()}.jpg`);
      const labelImageUrl = await db.uploadImage(labelImageSrc, `${crypto.randomUUID()}.jpg`);

      const itemDetails = {
        itemName: editedIdentification, brand, category, color, size, material,
      };

      await db.saveItem(itemDetails, garmentImageUrl, labelImageUrl);
      const items = await db.getItems();
      setInventory(items);

    } catch (e) {
        console.error("Failed to save item:", e);
        handleError("Could not save item to the database.");
    } finally {
        setIsInventoryLoading(false);
    }
  }, [editedIdentification, brand, category, color, size, material, garmentImageSrc, labelImageSrc, handleError]);

  const handleSearchForItem = useCallback(async (item: SavedItem) => {
    setSelectedItem(item);
    const objectDescription = [item.color, item.brand, item.material, item.itemName, item.category, item.size ? `(Size: ${item.size})` : ''].filter(Boolean).join(' ').trim();
    setAppState(AppState.SEARCHING);
    try {
      const { listings, priceSuggestion } = await findMarketListings(objectDescription);
      setListings(listings);
      setPriceSuggestion(priceSuggestion);
      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error(err);
      handleError('Failed to find market listings. Please try again later.');
    }
  }, [handleError]);

  const handleDeleteItem = useCallback(async (id: string) => {
    try {
        await db.deleteItem(id);
        setInventory(prev => prev.filter(item => item.id !== id));
    } catch (e) {
        console.error("Failed to delete item:", e);
        handleError("Could not delete item from the database.");
    }
  }, [handleError]);

  const handleUpdateItemStatus = useCallback(async (id: string, status: ListingStatus) => {
    const originalInventory = [...inventory];
    // Optimistic UI update
    setInventory(prev => prev.map(item => item.id === id ? { ...item, status } : item));
    try {
      await db.updateItem(id, { status });
    } catch (e) {
      // Revert on error
      setInventory(originalInventory);
      console.error("Failed to update status:", e);
      handleError("Could not update item status.");
    }
  }, [inventory, handleError]);
  
  const handleSaveListingDetails = useCallback(async (details: { title: string; price: string; description: string; }) => {
    if (!selectedItem) return;
    const { title, price, description } = details;
    const updateData = {
      listingTitle: title,
      listingPrice: price,
      listingDescription: description,
    };
    try {
      await db.updateItem(selectedItem.id, updateData);
      // Update local state for immediate reflection
      const updatedItem = { ...selectedItem, ...updateData };
      setSelectedItem(updatedItem);
      setInventory(prev => prev.map(item => item.id === selectedItem.id ? updatedItem : item));
    } catch(e) {
        console.error("Failed to save listing details:", e);
        handleError("Could not save listing details.");
    }
  }, [selectedItem, handleError]);

  const filteredInventory = useMemo(() => {
    if (inventoryFilter === 'All') return inventory;
    return inventory.filter(item => item.status === inventoryFilter);
  }, [inventory, inventoryFilter]);

  const renderContent = () => {
    switch (appState) {
      case AppState.INVENTORY:
        return <InventoryView items={filteredInventory} onScanNew={handleStartScan} onSelectItem={handleSearchForItem} onDeleteItem={handleDeleteItem} onUpdateStatus={handleUpdateItemStatus} activeFilter={inventoryFilter} onFilterChange={setInventoryFilter} isLoading={isInventoryLoading} />;
      case AppState.CAMERA_READY_GARMENT:
        return <CameraView onCapture={handleCapture} onError={handleError} promptText="Step 1: Capture the entire garment" />;
      case AppState.CAMERA_READY_LABEL:
        return <CameraView onCapture={handleCapture} onError={handleError} promptText="Step 2: Capture a clear photo of the label" />;
      case AppState.IDENTIFYING:
      case AppState.VERIFYING:
        if (!garmentImageSrc || !labelImageSrc) {
            handleError("Image sources are missing.");
            return <ErrorView message="Something went wrong, image sources are missing." onReset={handleStartScan} />
        }
        return <IdentificationView isLoading={appState === AppState.IDENTIFYING} garmentImageSrc={garmentImageSrc} labelImageSrc={labelImageSrc} editedIdentification={editedIdentification} setEditedIdentification={setEditedIdentification} category={category} setCategory={setCategory} brand={brand} setBrand={setBrand} size={size} setSize={setSize} color={color} setColor={setColor} material={material} setMaterial={setMaterial} onConfirm={handleSaveItem} onRetry={handleStartScan} />;
      case AppState.SEARCHING:
        const searchName = selectedItem ? [selectedItem.brand, selectedItem.itemName].filter(Boolean).join(' ') : 'item';
        return <Spinner message={`Scouring the web for "${searchName}"...`} />;
      case AppState.RESULTS:
        if (!selectedItem) {
          handleError("No item was selected for searching.");
          return <ErrorView message="An unexpected error occurred. No item was selected." onReset={handleBackToInventory} />
        }
        return <MarketplaceView listings={listings} priceSuggestion={priceSuggestion} selectedItem={selectedItem} onBackToInventory={handleBackToInventory} onSaveListing={handleSaveListingDetails} />;
      case AppState.ERROR:
        return <ErrorView message={error!} onReset={handleBackToInventory} />;
      default:
        return <InventoryView items={filteredInventory} onScanNew={handleStartScan} onSelectItem={handleSearchForItem} onDeleteItem={handleDeleteItem} onUpdateStatus={handleUpdateItemStatus} activeFilter={inventoryFilter} onFilterChange={setInventoryFilter} isLoading={isInventoryLoading} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 flex flex-col items-center p-4">
      <header className="w-full max-w-6xl mx-auto my-6 flex justify-between items-center">
        <div className="text-left">
            <h1 className="text-2xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-blue-500">
              AI Market Scanner
            </h1>
            <p className="text-slate-400 text-sm md:text-base mt-1">Your AI-powered resale assistant.</p>
        </div>
      </header>
      <main className="w-full flex-grow flex flex-col justify-center">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;