
import React from 'react';
import Spinner from './Spinner';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ArrowPathIcon } from './icons/ArrowPathIcon';

interface IdentificationViewProps {
  garmentImageSrc: string;
  labelImageSrc: string;
  editedIdentification: string;
  setEditedIdentification: (value: string) => void;
  category: string;
  setCategory: (value: string) => void;
  brand: string;
  setBrand: (value: string) => void;
  size: string;
  setSize: (value: string) => void;
  color: string;
  setColor: (value: string) => void;
  material: string;
  setMaterial: (value: string) => void;
  onConfirm: () => void;
  onRetry: () => void;
  isLoading: boolean;
}

const IdentificationView: React.FC<IdentificationViewProps> = ({
  garmentImageSrc,
  labelImageSrc,
  editedIdentification,
  setEditedIdentification,
  category,
  setCategory,
  brand,
  setBrand,
  size,
  setSize,
  color,
  setColor,
  material,
  setMaterial,
  onConfirm,
  onRetry,
  isLoading,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center space-y-6 animate-fade-in">
      <h2 className="text-3xl font-bold text-center text-gray-200">{isLoading ? 'Analyzing Images...' : 'Confirm & Refine Details'}</h2>
      <div className="flex flex-col md:flex-row gap-4 justify-center items-start">
        <div className="bg-slate-800 p-2 rounded-lg shadow-lg border border-slate-700">
          <p className="text-center text-sm text-gray-400 mb-2">Garment</p>
          <img src={garmentImageSrc} alt="Captured garment" className="rounded-md max-h-60 w-auto" />
        </div>
        <div className="bg-slate-800 p-2 rounded-lg shadow-lg border border-slate-700">
          <p className="text-center text-sm text-gray-400 mb-2">Label</p>
          <img src={labelImageSrc} alt="Captured label" className="rounded-md max-h-60 w-auto" />
        </div>
      </div>
      <div className="w-full max-w-2xl">
        {isLoading ? (
          <div className="w-full p-6 bg-slate-800 rounded-lg text-center min-h-[100px] flex items-center justify-center border border-slate-700">
            <Spinner message="Extracting details..." />
          </div>
        ) : (
          <>
            <div className="w-full p-6 bg-slate-800 rounded-lg border border-slate-700 space-y-4 mb-6">
                <div>
                    <label htmlFor="identification" className="block text-sm font-medium text-gray-400">Item/Object Name</label>
                    <input 
                        type="text" 
                        id="identification" 
                        value={editedIdentification} 
                        onChange={e => setEditedIdentification(e.target.value)} 
                        className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"
                    />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="brand" className="block text-sm font-medium text-gray-400">Brand</label>
                        <input type="text" id="brand" value={brand} onChange={e => setBrand(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"/>
                    </div>
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-400">Category</label>
                        <input type="text" id="category" value={category} onChange={e => setCategory(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"/>
                    </div>
                    <div>
                        <label htmlFor="color" className="block text-sm font-medium text-gray-400">Color</label>
                        <input type="text" id="color" value={color} onChange={e => setColor(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"/>
                    </div>
                    <div>
                        <label htmlFor="size" className="block text-sm font-medium text-gray-400">Size</label>
                        <input type="text" id="size" value={size} onChange={e => setSize(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"/>
                    </div>
                    <div>
                        <label htmlFor="material" className="block text-sm font-medium text-gray-400">Material</label>
                        <input type="text" id="material" value={material} onChange={e => setMaterial(e.target.value)} className="w-full mt-1 p-2 bg-slate-700 border border-slate-600 rounded-md text-gray-200 focus:ring-teal-500 focus:border-teal-500"/>
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={onRetry}
                className="group flex items-center justify-center gap-2 px-6 py-3 bg-gray-600 text-white font-bold rounded-full hover:bg-gray-700 transition-all duration-300 transform hover:scale-105"
              >
                <ArrowPathIcon className="w-6 h-6 transition-transform group-hover:-rotate-90"/>
                Retry
              </button>
              <button
                onClick={onConfirm}
                className="group flex items-center justify-center gap-2 px-6 py-3 bg-teal-500 text-white font-bold rounded-full hover:bg-teal-600 transition-all duration-300 transform hover:scale-105"
              >
                <CheckCircleIcon className="w-6 h-6"/>
                Save to Inventory
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default IdentificationView;