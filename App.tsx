import React, { useState, useEffect } from 'react';
import { Plus, Package, DollarSign, TrendingDown, BarChart3 } from 'lucide-react';
import { Asset, AuditLog } from './types/asset';
import { StatCard } from './components/StatCard';
import { AddAssetModal } from './components/AddAssetModal';
import { AssetTable } from './components/AssetTable';
import { AuditLog as AuditLogComponent } from './components/AuditLog';
import { QRCodeModal } from './components/QRCodeModal';
import { Footer } from './components/Footer';
import { updateAssetValue } from './utils/depreciation';
import { generateQRCode } from './utils/qrcode';
import logo from 'figma:asset/efe858dbe86b0fbf6fd59a6b80191c29ccdfc404.png';

export default function App() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAssetForQR, setSelectedAssetForQR] = useState<Asset | null>(null);
  const [activeTab, setActiveTab] = useState<'assets' | 'audit'>('assets');

  // Add audit log entry
  const addAuditLog = (
    action: AuditLog['action'],
    details: string,
    assetId?: string,
    assetName?: string,
    previousValue?: number,
    newValue?: number
  ) => {
    const log: AuditLog = {
      id: `log-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      action,
      details,
      assetId,
      assetName,
      previousValue,
      newValue,
    };
    setAuditLogs((prev) => [log, ...prev]);
  };

  // Add new asset
  const handleAddAsset = async (newAssetData: Omit<Asset, 'id' | 'currentValue'>) => {
    const assetId = `asset-${Date.now()}`;
    const qrCode = await generateQRCode(assetId, newAssetData.name);
    
    const assetWithValue = updateAssetValue({
      ...newAssetData,
      id: assetId,
      currentValue: newAssetData.purchasePrice,
      qrCode,
    });

    setAssets((prev) => [...prev, assetWithValue]);
    addAuditLog(
      'asset_added',
      `New asset "${assetWithValue.name}" added to inventory with purchase price of $${assetWithValue.purchasePrice.toLocaleString()}`,
      assetWithValue.id,
      assetWithValue.name
    );
  };

  // Calculate depreciation for all assets
  const calculateDepreciation = () => {
    setAssets((prev) =>
      prev.map((asset) => {
        const previousValue = asset.currentValue;
        const updatedAsset = updateAssetValue(asset);
        
        if (previousValue !== updatedAsset.currentValue) {
          addAuditLog(
            'depreciation_calculated',
            `Asset value updated based on depreciation calculation`,
            asset.id,
            asset.name,
            previousValue,
            updatedAsset.currentValue
          );
        }
        
        return updatedAsset;
      })
    );
  };

  // Calculate total asset worth
  const totalWorth = assets.reduce((sum, asset) => sum + asset.currentValue, 0);
  const totalPurchaseValue = assets.reduce((sum, asset) => sum + asset.purchasePrice, 0);
  const totalDepreciation = totalPurchaseValue - totalWorth;

  // Load sample data on mount
  useEffect(() => {
    const loadInitialAssets = async () => {
      const sampleAssets: Omit<Asset, 'id' | 'currentValue' | 'qrCode'>[] = [
        {
          name: 'Grooming Table - Professional',
          category: 'Equipment',
          purchaseDate: '2023-01-15',
          purchasePrice: 1500,
          usefulLife: 5,
          salvageValue: 200,
          status: 'active',
        },
        {
          name: 'Pet Bathing Station',
          category: 'Equipment',
          purchaseDate: '2022-06-20',
          purchasePrice: 3500,
          usefulLife: 10,
          salvageValue: 500,
          status: 'active',
        },
        {
          name: 'Delivery Van',
          category: 'Vehicles',
          purchaseDate: '2021-03-10',
          purchasePrice: 25000,
          usefulLife: 8,
          salvageValue: 5000,
          status: 'active',
        },
        {
          name: 'Veterinary Examination Table',
          category: 'Equipment',
          purchaseDate: '2024-11-01',
          purchasePrice: 2200,
          usefulLife: 7,
          salvageValue: 300,
          status: 'active',
        },
      ];

      const initialAssets = await Promise.all(
        sampleAssets.map(async (assetData, index) => {
          const assetId = `asset-initial-${index}`;
          const qrCode = await generateQRCode(assetId, assetData.name);
          
          const assetWithValue = updateAssetValue({
            ...assetData,
            id: assetId,
            currentValue: assetData.purchasePrice,
            qrCode,
          });
          return assetWithValue;
        })
      );

      setAssets(initialAssets);
      
      // Add initial audit log
      addAuditLog(
        'asset_added',
        `System initialized with ${initialAssets.length} sample assets`,
        undefined,
        undefined
      );
    };
    
    loadInitialAssets();
  }, []);

  return (
    <div className="min-h-screen bg-pink-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-pink-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <img src={logo} alt="HappiPaw Pet Care" className="h-16 mr-4" />
              <div>
                <h1 className="text-3xl font-semibold text-gray-900">
                  HappiPaw Operation Management
                </h1>
                <p className="text-sm text-gray-500 mt-1">Grooming • Health Care • Accessories</p>
              </div>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-4 py-2 bg-[#E91E8C] text-white rounded-lg hover:bg-[#D01A7D] transition-colors shadow-sm"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Asset
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Assets"
            value={assets.length}
            icon={Package}
            color="bg-[#E91E8C]"
          />
          <StatCard
            title="Total Asset Worth"
            value={`$${totalWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={DollarSign}
            color="bg-green-500"
          />
          <StatCard
            title="Total Depreciation"
            value={`$${totalDepreciation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            icon={TrendingDown}
            color="bg-red-500"
          />
          <StatCard
            title="Active Assets"
            value={assets.filter((a) => a.status === 'active').length}
            icon={Package}
            color="bg-purple-500"
          />
        </div>

        {/* Depreciation Calculator Button */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={calculateDepreciation}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shadow-sm"
          >
            <TrendingDown className="w-5 h-5 mr-2" />
            Recalculate Depreciation
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('assets')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'assets'
                    ? 'border-[#E91E8C] text-[#E91E8C]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Asset Inventory
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'audit'
                    ? 'border-[#E91E8C] text-[#E91E8C]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Audit Log ({auditLogs.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'assets' ? (
          <AssetTable assets={assets} onViewQRCode={setSelectedAssetForQR} />
        ) : (
          <AuditLogComponent logs={auditLogs} />
        )}
      </main>

      {/* Add Asset Modal */}
      {showAddModal && (
        <AddAssetModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddAsset}
        />
      )}

      {/* QR Code Modal */}
      {selectedAssetForQR && (
        <QRCodeModal
          asset={selectedAssetForQR}
          onClose={() => setSelectedAssetForQR(null)}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
}