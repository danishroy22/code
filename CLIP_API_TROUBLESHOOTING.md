# CLIP API Connection Troubleshooting Guide

## Issue: "Network request failed" error

Your mobile app is unable to connect to the CLIP API backend.

---

## Solution Steps

### 1. **Verify Backend is Running**
```bash
# In your Backend folder terminal
python clip_api.py
# Or
cd Backend && python run_server.py
```

You should see:
```
======================================================================
🚀 STARTING CLIP SEVERITY ANALYSIS API
======================================================================
Device: cpu
Model: ViT-B/32
Listening on: http://0.0.0.0:5000
```

### 2. **Find Your Correct IP Address**

When the backend starts, it shows:
```
* Running on http://127.0.0.1:5000          ❌ DON'T USE (localhost only)
* Running on http://172.16.154.0:5000       ✅ USE THIS (network IP)
```

**Windows:** Get your IP with:
```powershell
ipconfig
```
Look for **IPv4 Address** under your active network adapter (usually `192.168.x.x` or `172.16.x.x`)

**Mac/Linux:**
```bash
ifconfig
```
Look for `inet` address

### 3. **Update API Configuration**

Edit `mauguard/constants/api.ts`:

```typescript
export const API_CONFIG = {
  // Change this to your machine's IP
  CLIP_API_URL: 'http://172.16.154.0:5000',  // ← UPDATE THIS
  
  // ... rest of config
};
```

**Important:** 
- ✅ Use your **computer's actual IP address** (NOT 127.0.0.1 or localhost)
- ✅ Use **http** (not https)
- ✅ Use **port 5000** (unless you changed it)
- ✅ Your mobile device **MUST be on the same network** as your computer

### 4. **Network Connectivity Check**

From your mobile device, test the connection:

```bash
# Open a terminal on your computer and check if backend is accessible
curl http://172.16.154.0:5000/health
```

You should get:
```json
{"status": "ok", "device": "cpu"}
```

### 5. **Firewall Check**

If Windows Firewall blocks the connection, allow it:

1. **Settings** → **Privacy & Security** → **Windows Defender Firewall**
2. Click **Allow an app through firewall**
3. Find Python and check both **Private** and **Public**
4. Or manually allow port 5000

### 6. **Network/Wifi Check**

- ✅ Desktop (backend) and mobile device must be on **same WiFi network**
- ✅ Not on different WiFi networks
- ✅ Not on mobile hotspot and WiFi simultaneously
- ✅ If on corporate network, may need to ask IT to unblock port 5000

---

## Common IP Scenarios

| Setup | Correct IP | Notes |
|-------|-----------|-------|
| Mobile on same WiFi | `192.168.1.X` or `172.16.X.X` | Use your computer's IP from `ipconfig` |
| Mobile on phone hotspot | Won't work | Desktop must be on hotspot too |
| Desktop localhost | `127.0.0.1` | Only works if app runs on same computer |
| Expo on web browser | `localhost:5000` | If running on same machine |

---

## Debug Steps

### Check Backend is Accessible
```bash
# From mobile device browser, try:
http://<YOUR_IP>:5000/health
```

### Check Mobile Console
```bash
# In Expo terminal, you'll see detailed error logs
LOG 📸 Photo captured, sending to CLIP API...
LOG 🤖 Sending to CLIP API for analysis...
LOG 📍 Using endpoint: http://172.16.154.0:5000/analyze-severity
# Then either success or network error details
```

### Backend Debug Output
When request comes in, you should see:
```
======================================================================
🔍 SEVERITY ANALYSIS REQUEST
======================================================================
📝 Request received at HH:MM:SS
✓ Image received: X,XXX bytes
...
```

If you **don't see this**, the request never reached the backend.

---

## Still Not Working?

1. **Restart everything:**
   ```bash
   # Kill backend (Ctrl+C)
   # Kill Expo (Ctrl+C)
   # Restart both
   ```

2. **Check firewall/antivirus** is not blocking port 5000

3. **Test with curl/Postman** first:
   ```bash
   curl http://YOUR_IP:5000/health
   ```

4. **Use Postman** to test API:
   - Create POST to `http://YOUR_IP:5000/analyze-severity`
   - Send a small test image as base64

5. **Check both are really on same network:**
   ```bash
   # On desktop:
   ipconfig
   
   # On mobile (in Expo terminal):
   # Should show similar network range
   ```

---

## Updated `api.ts` Template

```typescript
export const API_CONFIG = {
  // 🔴 CHANGE THIS TO YOUR COMPUTER'S IP ADDRESS
  // Find it with: ipconfig (Windows) or ifconfig (Mac/Linux)
  // Looking for IPv4 Address like 192.168.1.100 or 172.16.154.0
  CLIP_API_URL: 'http://YOUR_IP_HERE:5000',
  
  ENDPOINTS: {
    HEALTH: '/health',
    ANALYZE_SEVERITY: '/analyze-severity',
    ANALYZE_BATCH: '/analyze-batch',
  },
  
  REQUEST_TIMEOUT: 10000,
  
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY_MS: 1000,
  },
};
```

---

**Last Updated:** November 15, 2025
**Status:** Ready for connection troubleshooting
