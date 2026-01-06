import QRCode from 'qrcode';

/**
 * Generate QR code data URL for an asset
 */
export async function generateQRCode(assetId: string, assetName: string): Promise<string> {
  try {
    const qrData = JSON.stringify({
      id: assetId,
      name: assetName,
      system: 'HappiPaw Asset Management',
      timestamp: new Date().toISOString()
    });
    
    const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return '';
  }
}

/**
 * Download QR code as image
 */
export function downloadQRCode(qrCodeDataUrl: string, assetName: string) {
  const link = document.createElement('a');
  link.href = qrCodeDataUrl;
  link.download = `QR-${assetName.replace(/\s+/g, '-')}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
