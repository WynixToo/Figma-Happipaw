import React, { useState } from 'react';
import { Info, X } from 'lucide-react';
import { 
  VERSION_STRING, 
  FULL_VERSION_STRING, 
  APP_NAME, 
  COPYRIGHT_YEAR, 
  COMPANY_NAME,
  RELEASE_NOTES,
  APP_VERSION 
} from '../config/version';

export function Footer() {
  const [showVersionInfo, setShowVersionInfo] = useState(false);
  const currentVersion = `${APP_VERSION.major}.${APP_VERSION.minor}.${APP_VERSION.patch}`;

  return (
    <>
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-600">
              © {COPYRIGHT_YEAR} {COMPANY_NAME}. All rights reserved.
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowVersionInfo(true)}
                className="flex items-center gap-2 text-gray-600 hover:text-[#E91E8C] transition-colors"
              >
                <Info className="w-4 h-4" />
                <span className="font-medium">{VERSION_STRING}</span>
              </button>
              
              <div className="h-4 w-px bg-gray-300"></div>
              
              <div className="text-gray-500">
                Build {APP_VERSION.build}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Version Info Modal */}
      {showVersionInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl p-6 m-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">{APP_NAME}</h2>
                <p className="text-gray-600 mt-1">{FULL_VERSION_STRING}</p>
              </div>
              <button
                onClick={() => setShowVersionInfo(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Current Version Info */}
              <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 bg-[#E91E8C] rounded-full"></div>
                  <h3 className="font-semibold text-gray-900">Current Version</h3>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Version:</span>
                    <span className="ml-2 font-medium text-gray-900">{VERSION_STRING}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Build:</span>
                    <span className="ml-2 font-medium text-gray-900">{APP_VERSION.build}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-600">Release Date:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {RELEASE_NOTES[currentVersion]?.date || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Release Notes */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">What's New in {VERSION_STRING}</h3>
                <ul className="space-y-2">
                  {RELEASE_NOTES[currentVersion]?.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-[#E91E8C] mt-1">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* System Information */}
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">System Information</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Platform:</span>
                    <span className="font-medium text-gray-900">Web Application</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Framework:</span>
                    <span className="font-medium text-gray-900">React + TypeScript</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">User Agent:</span>
                    <span className="font-medium text-gray-900 text-right truncate ml-2">
                      {navigator.userAgent.split(' ').slice(0, 2).join(' ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Screen:</span>
                    <span className="font-medium text-gray-900">
                      {window.screen.width} × {window.screen.height}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-gray-200 pt-4 text-center text-sm text-gray-600">
                <p>© {COPYRIGHT_YEAR} {COMPANY_NAME}</p>
                <p className="mt-1">Grooming • Health Care • Accessories</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowVersionInfo(false)}
                className="px-4 py-2 bg-[#E91E8C] text-white rounded-md hover:bg-[#D01A7D] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
