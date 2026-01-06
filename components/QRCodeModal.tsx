import React from 'react';
import { X, Download, Printer } from 'lucide-react';
import { Asset } from '../types/asset';
import { downloadQRCode } from '../utils/qrcode';

interface QRCodeModalProps {
  asset: Asset;
  onClose: () => void;
}

export function QRCodeModal({ asset, onClose }: QRCodeModalProps) {
  const handleDownload = () => {
    if (asset.qrCode) {
      downloadQRCode(asset.qrCode, asset.name);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && asset.qrCode) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Print QR Code - ${asset.name}</title>
            <style>
              body {
                margin: 0;
                padding: 20px;
                font-family: Arial, sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
              }
              .label-container {
                border: 2px solid #E91E8C;
                padding: 20px;
                text-align: center;
                max-width: 400px;
              }
              h1 {
                color: #E91E8C;
                margin: 0 0 10px 0;
                font-size: 24px;
              }
              .asset-name {
                font-size: 18px;
                font-weight: bold;
                margin: 10px 0;
              }
              .asset-id {
                font-size: 12px;
                color: #666;
                margin: 5px 0;
              }
              img {
                margin: 15px 0;
              }
              @media print {
                body {
                  margin: 0;
                  padding: 0;
                }
              }
            </style>
          </head>
          <body>
            <div class="label-container">
              <h1>HappiPaw Pet Care</h1>
              <div class="asset-name">${asset.name}</div>
              <div class="asset-id">Asset ID: ${asset.id}</div>
              <img src="${asset.qrCode}" alt="QR Code" />
              <p style="font-size: 12px; color: #666;">Scan to view asset details</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-900">Asset QR Code</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="text-center">
          <div className="border-2 border-[#E91E8C] rounded-lg p-6 mb-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{asset.name}</h3>
            <p className="text-sm text-gray-500 mb-4">Asset ID: {asset.id}</p>
            {asset.qrCode && (
              <img
                src={asset.qrCode}
                alt={`QR Code for ${asset.name}`}
                className="mx-auto w-64 h-64"
              />
            )}
            <p className="text-xs text-gray-500 mt-4">Scan to view asset details</p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center px-4 py-2 bg-[#E91E8C] text-white rounded-md hover:bg-[#D01A7D] transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center px-4 py-2 border border-[#E91E8C] text-[#E91E8C] rounded-md hover:bg-pink-50 transition-colors"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print Label
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
