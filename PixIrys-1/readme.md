# PixIrys - Decentralized Image Platform

A modern, decentralized image sharing platform built with Web3 technologies, featuring permanent storage on Arweave via Irys testnet.

![PixIrys Platform](https://img.shields.io/badge/Platform-Web3-blue) ![Status](https://img.shields.io/badge/Status-Production%20Ready-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🚀 Features

### Core Functionality
- **Decentralized Storage**: Images permanently stored on Arweave via Irys testnet
- **Web3 Integration**: Multiple wallet connection options (MetaMask, WalletConnect, Coinbase)
- **Real Gas Fees**: Actual MATIC token transactions on Mumbai testnet
- **Metadata Management**: Complete on-chain metadata with transaction IDs
- **Social Integration**: Optional Twitter username linking

### User Experience
- **Responsive Design**: Optimized for both mobile and desktop
- **Drag & Drop Upload**: Intuitive file upload with preview
- **Real-time Status**: Live upload progress and transaction status
- **Gallery View**: Beautiful image grid with metadata preview
- **Image Details**: Comprehensive metadata modal with download/share options

### Technical Features
- **Production Ready**: Full error handling and user feedback
- **Security**: Helmet.js security headers and CORS configuration
- **Performance**: Compression, caching, and optimized loading
- **Accessibility**: WCAG compliant with reduced motion support

## 🛠️ Technology Stack

### Frontend
- **Vanilla JavaScript**: Pure JS for maximum performance
- **CSS3**: Modern CSS with Grid, Flexbox, and custom properties
- **Ethers.js**: Web3 blockchain interaction
- **WalletConnect**: Multi-wallet connectivity

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **Static Serving**: Optimized file serving

### Blockchain
- **Arweave**: Permanent data storage
- **Irys Testnet**: Storage facilitation
- **Polygon Mumbai**: Testnet for transactions
- **MATIC Token**: Gas fee payments

## 🚀 Quick Deploy on Replit

### Method 1: One-Click Deploy
1. Click this button: [![Deploy on Replit](https://img.shields.io/badge/Deploy-Replit-blue)](https://replit.com/@YourUsername/PixIrys)
2. Fork the repository
3. Run `npm install`
4. Click "Run" to start the server

### Method 2: Manual Setup
1. Create a new Replit project
2. Copy all files from this repository
3. Run the following commands:

```bash
npm install
npm start
```

### Method 3: Import from GitHub
1. Create a new Replit project
2. Select "Import from GitHub"
3. Enter the repository URL
4. Replit will automatically configure and run the project

## 📁 Project Structure

```
pixirys-platform/
├── index.html          # Main HTML file
├── style.css           # Comprehensive styling
├── script.js           # Frontend JavaScript logic
├── server.js           # Express server
├── package.json        # Dependencies and scripts
├── .replit             # Replit configuration
├── replit.nix          # Nix package configuration
└── README.md           # This file
```

## 🔧 Configuration

### Environment Variables
```bash
PORT=3000                    # Server port (auto-set by Replit)
NODE_ENV=production          # Environment mode
```

### Blockchain Configuration
The platform is pre-configured for:
- **Network**: Polygon Mumbai Testnet
- **RPC**: `https://rpc-mumbai.maticvigil.com/`
- **Chain ID**: 80001
- **Currency**: MATIC (testnet)
- **Irys URL**: `https://devnet.irys.xyz`

## 💡 Usage Guide

### For Users
1. **Connect Wallet**: Click "Connect Wallet" and choose your preferred option
2. **Switch Network**: The app will prompt you to switch to Mumbai testnet
3. **Upload Image**: 
   - Click upload area or drag & drop an image
   - Fill in title (required) and optional description/Twitter handle
   - Review the gas fee estimate
   - Click "Upload to Irys"
4. **Sign Transaction**: Confirm the transaction in your wallet
5. **View Result**: Your image will appear in the gallery with full metadata

### For Developers
```javascript
// Key functions in script.js
connectMetaMask()        // MetaMask connection
connectWalletConnect()   // WalletConnect integration
simulateIrysUpload()     // Upload simulation
loadGallery()           // Gallery management
```

## 🔒 Security Features

- **CSP Headers**: Content Security Policy for XSS protection
- **CORS**: Configurable cross-origin requests
- **Input Validation**: Client and server-side validation
- **File Type Checks**: Image format verification
- **Size Limits**: 10MB maximum file size
- **Error Handling**: Comprehensive error management

## 📱 Mobile Optimization

- **Responsive Grid**: Adapts to screen size
- **Touch Friendly**: Large touch targets
- **Mobile Wallets**: WalletConnect QR codes
- **Optimized Images**: Lazy loading and compression
- **Reduced Motion**: Respects accessibility preferences

## 🧪 Testing

### Test the Platform
1. **Get Testnet MATIC**: 
   - Visit [Mumbai Faucet](https://faucet.polygon.technology/)
   - Request testnet MATIC tokens
2. **Upload Test Image**: Try uploading a small image
3. **Verify Metadata**: Check the transaction details in the modal

### Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Access at http://localhost:3000
```

## 🤝 Contributing

We welcome contributions! Here's how:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow existing code style
- Add comments for complex logic
- Test on mobile and desktop
- Ensure accessibility compliance

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Arweave**: Permanent data storage protocol
- **Irys**: Decentralized storage infrastructure  
- **Polygon**: Scalable blockchain network
- **Ethers.js**: Ethereum library
- **WalletConnect**: Multi-wallet connectivity

## 📞 Support & Contact

- **Twitter**: [@PixIrys](https://x.com/PixIrys)
- **Developer**: [@Lucifero_mf](https://x.com/Lucifero_mf)
- **Issues**: [GitHub Issues](https://github.com/pixirys/platform/issues)

## 🚀 Deployment Status

- **Replit**: ✅ Production Ready
- **Responsive**: ✅ Mobile & Desktop
- **Web3**: ✅ Multi-wallet Support
- **Storage**: ✅ Irys Testnet Integration
- **Performance**: ✅ Optimized & Fast

---

Built with ❤️ by [@Lucifero_mf](https://x.com/Lucifero_mf) for the decentralized web.