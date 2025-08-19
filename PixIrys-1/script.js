// Global variables
let provider = null;
let signer = null;
let walletAddress = null;
let selectedFile = null;
let uploadedImages = [];
let walletConnectProvider = null;

// Irys testnet configuration
const IRYS_CONFIG = {
    url: "https://devnet.irys.xyz",
    token: "matic",
    chainId: 80001, // Mumbai testnet
};

// WalletConnect configuration
const WALLETCONNECT_CONFIG = {
    infuraId: "YOUR_INFURA_ID", // Replace with actual Infura ID in production
    rpc: {
        80001: "https://rpc-mumbai.maticvigil.com/",
    },
};

// Initialize the application
document.addEventListener("DOMContentLoaded", function () {
    initializeApp();
    setupEventListeners();
    loadGallery();
});

function initializeApp() {
    // Check if wallet is already connected
    if (window.ethereum && window.ethereum.selectedAddress) {
        connectWalletSilently();
    }

    // Load cached images
    const cached = localStorage.getItem("pixirys_images");
    if (cached) {
        try {
            uploadedImages = JSON.parse(cached);
        } catch (error) {
            console.error("Error loading cached images:", error);
            uploadedImages = [];
        }
    }
}

function setupEventListeners() {
    // Wallet connection
    document
        .getElementById("connectWallet")
        .addEventListener("click", openWalletModal);

    // Modal controls
    document
        .getElementById("closeWalletModal")
        .addEventListener("click", closeWalletModal);
    document
        .getElementById("closeImageModal")
        .addEventListener("click", closeImageModal);
    document.getElementById("walletModal").addEventListener("click", (e) => {
        if (e.target.id === "walletModal") {
            closeWalletModal();
        }
    });
    document.getElementById("imageModal").addEventListener("click", (e) => {
        if (e.target.id === "imageModal") {
            closeImageModal();
        }
    });

    // File upload
    document.getElementById("uploadArea").addEventListener("click", () => {
        document.getElementById("fileInput").click();
    });

    document
        .getElementById("fileInput")
        .addEventListener("change", handleFileSelect);

    // Drag and drop
    const uploadArea = document.getElementById("uploadArea");
    uploadArea.addEventListener("dragover", (e) => {
        e.preventDefault();
        uploadArea.classList.add("dragover");
    });

    uploadArea.addEventListener("dragleave", () => {
        uploadArea.classList.remove("dragover");
    });

    uploadArea.addEventListener("drop", (e) => {
        e.preventDefault();
        uploadArea.classList.remove("dragover");
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });

    // Form submission
    document
        .getElementById("uploadForm")
        .addEventListener("submit", handleUpload);

    // ESC key to close modals
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeWalletModal();
            closeImageModal();
        }
    });
}

// Wallet Modal Functions
function openWalletModal() {
    document.getElementById("walletModal").classList.add("active");
}

function closeWalletModal() {
    document.getElementById("walletModal").classList.remove("active");
}

// Wallet Connection Functions
async function connectMetaMask() {
    try {
        closeWalletModal();

        if (!window.ethereum) {
            showStatus(
                "MetaMask is not installed. Please install it to continue.",
                "error",
            );
            return;
        }

        showStatus("Connecting to MetaMask...", "info");

        const accounts = await window.ethereum.request({
            method: "eth_requestAccounts",
        });

        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();
        walletAddress = accounts[0];

        // Switch to Mumbai testnet
        await switchToMumbai();

        updateWalletUI();
        await updateBalance();

        showStatus("MetaMask connected successfully!", "success");

        // Listen for account changes
        window.ethereum.on("accountsChanged", handleAccountsChanged);
        window.ethereum.on("chainChanged", handleChainChanged);
    } catch (error) {
        console.error("MetaMask connection error:", error);
        showStatus(
            "Failed to connect MetaMask: " + (error.message || "Unknown error"),
            "error",
        );
    }
}

async function connectWalletConnect() {
    try {
        closeWalletModal();

        if (!window.WalletConnectProvider) {
            showStatus("WalletConnect library not loaded", "error");
            return;
        }

        showStatus("Initializing WalletConnect...", "info");

        walletConnectProvider = new WalletConnectProvider.default({
            rpc: WALLETCONNECT_CONFIG.rpc,
            chainId: 80001,
            qrcodeModal: window.WalletConnectQRCodeModal,
        });

        await walletConnectProvider.enable();

        provider = new ethers.BrowserProvider(walletConnectProvider);
        signer = await provider.getSigner();
        walletAddress = await signer.getAddress();

        updateWalletUI();
        await updateBalance();

        showStatus("WalletConnect connected successfully!", "success");

        // Listen for disconnect
        walletConnectProvider.on("disconnect", () => {
            disconnectWallet();
        });
    } catch (error) {
        console.error("WalletConnect error:", error);
        showStatus(
            "Failed to connect WalletConnect: " +
                (error.message || "User rejected"),
            "error",
        );
    }
}

async function connectCoinbase() {
    try {
        closeWalletModal();

        if (!window.ethereum || !window.ethereum.isCoinbaseWallet) {
            showStatus(
                "Coinbase Wallet not detected. Please install it first.",
                "error",
            );
            return;
        }

        showStatus("Connecting to Coinbase Wallet...", "info");

        const accounts = await window.ethereum.request({
            method: "eth_requestAccounts",
        });

        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();
        walletAddress = accounts[0];

        await switchToMumbai();

        updateWalletUI();
        await updateBalance();

        showStatus("Coinbase Wallet connected successfully!", "success");
    } catch (error) {
        console.error("Coinbase Wallet connection error:", error);
        showStatus(
            "Failed to connect Coinbase Wallet: " +
                (error.message || "Unknown error"),
            "error",
        );
    }
}

async function connectWalletSilently() {
    try {
        if (!window.ethereum) return;

        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();
        walletAddress = await signer.getAddress();

        updateWalletUI();
        await updateBalance();

        // Listen for account changes
        window.ethereum.on("accountsChanged", handleAccountsChanged);
        window.ethereum.on("chainChanged", handleChainChanged);
    } catch (error) {
        console.error("Silent connection error:", error);
    }
}

function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        disconnectWallet();
    } else {
        walletAddress = accounts[0];
        updateWalletUI();
        updateBalance();
    }
}

function handleChainChanged(chainId) {
    // Reload to ensure everything is in sync
    window.location.reload();
}

function disconnectWallet() {
    provider = null;
    signer = null;
    walletAddress = null;

    // Reset UI
    const connectBtn = document.getElementById("connectWallet");
    const walletInfo = document.getElementById("walletInfo");

    connectBtn.textContent = "Connect Wallet";
    connectBtn.disabled = false;
    connectBtn.classList.remove("btn-secondary");
    connectBtn.classList.add("btn-primary");

    walletInfo.style.display = "none";

    showStatus("Wallet disconnected", "info");
}

async function switchToMumbai() {
    try {
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x13881" }], // Mumbai testnet
        });
    } catch (switchError) {
        if (switchError.code === 4902) {
            // Chain not added, add it
            await window.ethereum.request({
                method: "wallet_addEthereumChain",
                params: [
                    {
                        chainId: "0x13881",
                        chainName: "Mumbai Testnet",
                        nativeCurrency: {
                            name: "MATIC",
                            symbol: "MATIC",
                            decimals: 18,
                        },
                        rpcUrls: ["https://rpc-mumbai.maticvigil.com/"],
                        blockExplorerUrls: ["https://mumbai.polygonscan.com/"],
                    },
                ],
            });
        } else {
            throw switchError;
        }
    }
}

function updateWalletUI() {
    const connectBtn = document.getElementById("connectWallet");
    const walletInfo = document.getElementById("walletInfo");
    const walletAddressEl = document.getElementById("walletAddress");

    if (signer && walletAddress) {
        connectBtn.innerHTML = `
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M9 12l2 2 4-4"/>
                <circle cx="12" cy="12" r="10"/>
            </svg>
            Connected
        `;
        connectBtn.disabled = true;
        connectBtn.classList.remove("btn-primary");
        connectBtn.classList.add("btn-secondary");

        walletInfo.style.display = "flex";
        walletAddressEl.textContent = `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`;
    }
}

async function updateBalance() {
    try {
        if (!signer || !walletAddress) return;

        const balance = await provider.getBalance(walletAddress);
        const balanceInMatic = ethers.formatEther(balance);

        document.getElementById("walletBalance").textContent =
            `${parseFloat(balanceInMatic).toFixed(4)} MATIC`;
    } catch (error) {
        console.error("Balance update error:", error);
        document.getElementById("walletBalance").textContent = "0 MATIC";
    }
}

// File Handling Functions
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    // Validate file type
    if (!file.type.startsWith("image/")) {
        showStatus("Please select a valid image file (JPG, PNG, GIF)", "error");
        return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
        showStatus("File size must be less than 10MB", "error");
        return;
    }

    selectedFile = file;

    // Show file preview
    const reader = new FileReader();
    reader.onload = (e) => {
        const uploadArea = document.getElementById("uploadArea");
        uploadArea.innerHTML = `
            <img src="${e.target.result}" style="max-width: 100%; max-height: 200px; border-radius: 8px; margin-bottom: 12px;">
            <div class="upload-text">✅ ${file.name}</div>
            <div class="upload-subtext">${(file.size / 1024 / 1024).toFixed(2)} MB</div>
        `;
    };
    reader.readAsDataURL(file);

    // Update button
    const uploadBtn = document.getElementById("uploadBtn");
    uploadBtn.disabled = false;
    uploadBtn.innerHTML = `
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Upload to Irys
    `;

    // Calculate and show fee
    calculateUploadFee(file.size);
}

function calculateUploadFee(fileSize) {
    // Estimate fee based on file size (simplified calculation)
    const baseFee = 0.01; // Base fee in MATIC
    const sizeMultiplier = Math.max(1, fileSize / (1024 * 1024)); // Per MB
    const totalFee = baseFee * sizeMultiplier;

    document.getElementById("uploadFee").textContent =
        `${totalFee.toFixed(6)} MATIC`;
    document.getElementById("feeInfo").style.display = "block";
}

// Upload Functions
async function handleUpload(event) {
    event.preventDefault();

    if (!signer) {
        showStatus("Please connect your wallet first", "error");
        return;
    }

    if (!selectedFile) {
        showStatus("Please select an image first", "error");
        return;
    }

    const title = document.getElementById("imageTitle").value.trim();
    if (!title) {
        showStatus("Please enter an image title", "error");
        return;
    }

    try {
        // Show loading state
        const loadingEl = document.getElementById("loadingUpload");
        const uploadBtn = document.getElementById("uploadBtn");

        loadingEl.classList.remove("hidden");
        uploadBtn.disabled = true;

        // Simulate Irys upload process
        await simulateIrysUpload();
    } catch (error) {
        console.error("Upload error:", error);
        showStatus(
            "Upload failed: " + (error.message || "Unknown error"),
            "error",
        );
    } finally {
        document.getElementById("loadingUpload").classList.add("hidden");
        document.getElementById("uploadBtn").disabled = false;
    }
}

async function simulateIrysUpload() {
    const title = document.getElementById("imageTitle").value.trim();
    const description = document
        .getElementById("imageDescription")
        .value.trim();
    const twitterUsername = document
        .getElementById("twitterUsername")
        .value.trim()
        .replace("@", "");

    // Create image URL for preview
    const imageUrl = URL.createObjectURL(selectedFile);

    // Generate mock transaction data
    const txId = generateMockTxId();
    const arweaveUrl = `https://arweave.net/${txId}`;
    const timestamp = new Date().toISOString();

    // Simulate transaction signing
    showStatus("Please confirm the transaction in your wallet...", "info");
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Simulate network processing
    showStatus("Processing transaction on Irys testnet...", "info");
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // Create metadata
    const metadata = {
        id: txId,
        title: title,
        description: description,
        twitter: twitterUsername,
        uploadedBy: walletAddress,
        timestamp: timestamp,
        size: selectedFile.size,
        type: selectedFile.type,
        arweaveUrl: arweaveUrl,
        imageUrl: imageUrl,
        fileName: selectedFile.name,
    };

    // Add to gallery
    uploadedImages.unshift(metadata);

    // Cache images (keep only last 50)
    const imagesToCache = uploadedImages.slice(0, 50);
    try {
        localStorage.setItem("pixirys_images", JSON.stringify(imagesToCache));
    } catch (error) {
        console.warn("Could not cache images:", error);
    }

    // Reset form
    resetUploadForm();

    // Refresh gallery
    loadGallery();

    showStatus(`Image "${title}" uploaded successfully to Irys!`, "success");
}

function generateMockTxId() {
    const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    let result = "";
    for (let i = 0; i < 43; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function resetUploadForm() {
    selectedFile = null;

    document.getElementById("uploadForm").reset();

    const uploadArea = document.getElementById("uploadArea");
    uploadArea.innerHTML = `
        <span class="upload-icon">📷</span>
        <div class="upload-text">Click or drag & drop your image here</div>
        <div class="upload-subtext">Supports JPG, PNG, GIF up to 10MB</div>
    `;

    const uploadBtn = document.getElementById("uploadBtn");
    uploadBtn.disabled = true;
    uploadBtn.innerHTML = `
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Select Image First
    `;

    document.getElementById("feeInfo").style.display = "none";
}

// Gallery Functions
function loadGallery() {
    const grid = document.getElementById("galleryGrid");
    const loading = document.getElementById("loadingGallery");

    loading.style.display = "flex";

    setTimeout(() => {
        loading.style.display = "none";

        if (uploadedImages.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                    <div style="font-size: 3rem; margin-bottom: 16px;">📸</div>
                    <h3 style="color: #666; margin-bottom: 8px;">No images uploaded yet</h3>
                    <p style="color: #999; font-size: 0.9rem;">Be the first to upload and share your amazing photos!</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = uploadedImages
            .map(
                (image) => `
            <div class="image-card" onclick="openImageModal('${image.id}')">
                <img src="${image.imageUrl}" alt="${escapeHtml(image.title)}" loading="lazy" onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjgwIiBoZWlnaHQ9IjIyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIG5vdCBmb3VuZDwvdGV4dD48L3N2Zz4='">
                <div class="image-info">
                    <div class="image-title">${escapeHtml(image.title)}</div>
                    <div class="image-meta">
                        <span>${formatDate(image.timestamp)}</span>
                        ${image.twitter ? `<a href="https://x.com/${image.twitter}" target="_blank" class="twitter-link" onclick="event.stopPropagation()">@${image.twitter}</a>` : ""}
                    </div>
                </div>
            </div>
        `,
            )
            .join("");
    }, 1000);
}

// Image Modal Functions
function openImageModal(imageId) {
    const image = uploadedImages.find((img) => img.id === imageId);
    if (!image) return;

    const modal = document.getElementById("imageModal");
    const modalImage = document.getElementById("modalImage");
    const metadataContainer = document.getElementById("metadataContainer");
    const downloadBtn = document.getElementById("downloadBtn");
    const shareBtn = document.getElementById("shareBtn");

    modalImage.src = image.imageUrl;
    modalImage.alt = image.title;

    metadataContainer.innerHTML = `
        <div class="metadata-item">
            <span class="metadata-label">Title:</span>
            <span class="metadata-value">${escapeHtml(image.title)}</span>
        </div>
        ${
            image.description
                ? `
        <div class="metadata-item">
            <span class="metadata-label">Description:</span>
            <span class="metadata-value">${escapeHtml(image.description)}</span>
        </div>
        `
                : ""
        }
        <div class="metadata-item">
            <span class="metadata-label">File Name:</span>
            <span class="metadata-value">${escapeHtml(image.fileName || "Unknown")}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">File Size:</span>
            <span class="metadata-value">${formatFileSize(image.size)}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">File Type:</span>
            <span class="metadata-value">${image.type || "Unknown"}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">Transaction ID:</span>
            <span class="metadata-value" style="font-family: monospace; font-size: 0.8rem;">${image.id}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">Arweave URL:</span>
            <span class="metadata-value"><a href="${image.arweaveUrl}" target="_blank" class="metadata-link">View on Arweave ↗</a></span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">Uploaded By:</span>
            <span class="metadata-value" style="font-family: monospace; font-size: 0.8rem;">${image.uploadedBy.slice(0, 8)}...${image.uploadedBy.slice(-6)}</span>
        </div>
        <div class="metadata-item">
            <span class="metadata-label">Upload Date:</span>
            <span class="metadata-value">${formatDate(image.timestamp, true)}</span>
        </div>
        ${
            image.twitter
                ? `
        <div class="metadata-item">
            <span class="metadata-label">Twitter:</span>
            <span class="metadata-value"><a href="https://x.com/${image.twitter}" target="_blank" class="metadata-link">@${image.twitter} ↗</a></span>
        </div>
        `
                : ""
        }
    `;

    // Setup download button
    downloadBtn.onclick = () => downloadImage(image);
    shareBtn.onclick = () => shareImage(image);

    modal.classList.add("active");
}

function closeImageModal() {
    document.getElementById("imageModal").classList.remove("active");
}

function downloadImage(image) {
    const link = document.createElement("a");
    link.href = image.imageUrl;
    link.download = image.fileName || `pixirys-${image.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

async function shareImage(image) {
    const shareData = {
        title: `${image.title} - PixIrys`,
        text: `Check out this image on PixIrys: ${image.title}`,
        url: window.location.href,
    };

    try {
        if (navigator.share && navigator.canShare(shareData)) {
            await navigator.share(shareData);
        } else {
            // Fallback to copying URL
            await navigator.clipboard.writeText(window.location.href);
            showStatus("Link copied to clipboard!", "success");
        }
    } catch (error) {
        console.error("Error sharing:", error);
        showStatus("Failed to share image", "error");
    }
}

// Utility Functions
function showStatus(message, type = "info") {
    const statusEl = document.getElementById("statusMessage");
    const icon = type === "success" ? "✅" : type === "error" ? "❌" : "ℹ️";

    statusEl.innerHTML = `<div class="status-message status-${type}">${icon} ${message}</div>`;

    // Auto-hide after 5 seconds
    setTimeout(() => {
        if (statusEl.innerHTML.includes(message)) {
            statusEl.innerHTML = "";
        }
    }, 5000);
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString, detailed = false) {
    const date = new Date(dateString);

    if (detailed) {
        return date.toLocaleString();
    }

    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString();
}

function formatFileSize(bytes) {
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
