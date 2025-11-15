/**
 * API Configuration
 * Update the CLIP_API_URL to match your backend server's IP address
 * 
 * For local development:
 * - If running on same machine: http://localhost:5000
 * - If running on different machine: http://<YOUR_MACHINE_IP>:5000
 * 
 * To find your machine's IP:
 * - Windows: Run `ipconfig` in terminal, look for IPv4 Address
 * - Mac/Linux: Run `ifconfig` in terminal, look for inet
 * 
 * Common IPs from your output:
 * - 172.16.154.0 (shown in server startup)
 * - 192.168.100.152 (previous config)
 * - 127.0.0.1 (localhost only, won't work from mobile)
 */

export const API_CONFIG = {
  // Update this IP to match your backend server
  CLIP_API_URL: 'http://172.16.154.0:5000',
  
  // API Endpoints
  ENDPOINTS: {
    HEALTH: '/health',
    ANALYZE_SEVERITY: '/analyze-severity',
    ANALYZE_BATCH: '/analyze-batch',
  },
  
  // Request timeout in milliseconds
  REQUEST_TIMEOUT: 10000,
  
  // Retry configuration
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY_MS: 1000,
  },
};

/**
 * Helper function to construct full API URL
 */
export function getApiUrl(endpoint: string): string {
  return `${API_CONFIG.CLIP_API_URL}${API_CONFIG.ENDPOINTS[endpoint as keyof typeof API_CONFIG.ENDPOINTS] || endpoint}`;
}
