# Web3 Drive — Decentralized File Storage

A decentralized file-storage application built with **React, Vite, Tailwind CSS, Node.js, Express, Solidity, Foundry, Ethers.js, MetaMask, IPFS, and Pinata**.

Users connect a MetaMask wallet, upload files through the backend to IPFS using Pinata, and store IPFS references on the Ethereum Hoodi testnet through the `Upload` smart contract.

## Project Preview

### Connect Page

![Connect Page](public/connect_page.PNG)

### Dashboard

![Web3 Drive dashboard](public/dashboard.PNG)
![Web3 Drive dashboard](public/dashboard_1.PNG)

### My Files

![My Files page](public/my_files.PNG)

### File Sharing

![File sharing page](public/shared_by_me.PNG)
![File sharing page](public/view_detail.PNG)

### File Sharing with Me

![File sharing page with me](public/shared_with_me.PNG)

### Demo Video

![Web3 Drive demo](public/video%20demo.mp4)

---

## Features

- MetaMask wallet connection.
- Hoodi testnet support (Chain ID: `560048`).
- File upload through a React frontend and Express backend.
- IPFS storage using Pinata.
- Store IPFS gateway URLs on the Hoodi blockchain using the `Upload` smart contract.
- Retrieve file URLs from the connected wallet's contract data.
- Fetch file metadata such as filename, CID, MIME type, and file size from the backend.
- File sharing and access management using the functions supported by the deployed contract.

---

## Architecture

```text
                         WEB3 DRIVE
                             |
              +--------------+--------------+
              |                             |
        React Frontend                 Express Backend
        Vite + Tailwind                Node.js + Multer
              |                             |
         Ethers.js v6                   Pinata SDK
              |                             |
         MetaMask Wallet                    |
              |                             |
         Hoodi Testnet                  Pinata / IPFS
         Upload Contract                    |
              |                             |
       Stores IPFS URL  <------------- Returns CID,
       and access data                 gateway URL and
                                       file metadata
```

### Upload workflow

1. The user selects one or more files in the React frontend.
2. The frontend sends the files to the Express backend as `multipart/form-data`.
3. Multer receives the uploaded files.
4. The backend uploads the files to Pinata.
5. Pinata returns an IPFS CID for each file.
6. The backend creates a gateway URL and returns file information.
7. The frontend calls `addImg()` through Ethers.js and MetaMask.
8. MetaMask asks the user to approve the transaction.
9. The transaction stores the IPFS URL on the Hoodi blockchain.
10. The frontend can retrieve the saved URLs and request metadata from the backend.

---

## Technology Stack

| Layer              | Technology        | Purpose                                    |
| ------------------ | ----------------- | ------------------------------------------ |
| Frontend           | React + Vite      | User interface                             |
| Styling            | Tailwind CSS      | Responsive UI styling                      |
| Routing            | React Router      | Page navigation                            |
| Wallet             | MetaMask          | Wallet connection and transaction approval |
| Blockchain library | Ethers.js v6      | Smart-contract interaction                 |
| Smart contract     | Solidity          | Store file references and manage access    |
| Contract framework | Foundry / Forge   | Build, test, deploy and verify contracts   |
| Network            | Ethereum Hoodi    | Smart-contract test network                |
| Storage            | IPFS              | Content-addressed decentralized storage    |
| Pinning            | Pinata            | Upload and pin files to IPFS               |
| Backend            | Node.js + Express | API and upload processing                  |
| File middleware    | Multer            | Handle multipart file uploads              |

---

## Repository Structure

The project is separated into frontend, backend, and blockchain folders.

```text
Web3-Drive/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── WelcomeBanner.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── FileCard.jsx
│   │   │   └── WalletStatus.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── MyFiles.jsx
│   │   │   ├── SharedWithMe.jsx
│   │   │   ├── SharedByMe.jsx
│   │   │   ├── Settings.jsx
│   │   │   └── ViewDetail.jsx
│   │   ├── context/
│   │   │   └── WalletContext.jsx
│   │   ├── contracts/
│   │   │   ├── UploadABI.json
│   │   │   └── contract.js
│   │   ├── services/
│   │   ├── hook/
│   │   ├── api/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
│
├── backend/
│   ├── config/
│   │   └── pinata.js
│   ├── middleware/
│   │   ├── pinataUploadFile.js
│   │   └── auth.js
│   ├── controller/
│   │   ├── uploadController.js
│   │   └── authController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── uploadRoutes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── server.js
│   └── package.json
│
├── blockchain/
│   ├── src/
│   │   └── Upload.sol
│   ├── script/
│   │   └── Deploy.s.sol
│   ├── test/
│   │   ├── Upload.t.sol
│   │   └── invariant/
│   │       ├── handler/
│   │       │   └── UploadHandler.sol
│   │       └── UploadInvariant.t.sol
│   ├── foundry.toml
│   ├── .env.example
│   ├── .gitignore
│   ├── DEPLOYMENT.md
│   └── README.md
│
├── .gitignore
├── LICENSE
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/ayeshasheikh25/Web3_Drive
cd  Web3_Drive
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a local `.env` file from the example:

**macOS / Linux**

```bash
cp .env.example .env
```

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

Add your own values to `backend/.env`:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
PINATA_JWT=your_pinata_jwt
GATEWAY_URL=your_pinata_gateway_domain
```

Start the backend using the script defined in `backend/package.json`. If a `dev` script exists:

```bash
npm run dev
```

Otherwise use the actual script configured in your package file, such as `npm start`.

The backend is expected to run at `http://localhost:5000` when configured with port `5000`.

### 3. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173`.

Check your frontend API client configuration (for example, `src/api/api.js`) and ensure that it points to the backend URL. If the API client uses a Vite environment variable, create the frontend's local environment file using the exact variable name expected by your code.

**Do not put `PINATA_JWT`, private keys, or other backend secrets in frontend environment variables.** Vite variables prefixed with `VITE_` are exposed to browser code.

### 4. Configure MetaMask

1. Install and unlock MetaMask.
2. Add or select the Ethereum Hoodi test network.
3. Confirm the Chain ID is `560048`.
4. Make sure your wallet has Hoodi test ETH.
5. Open the frontend and connect your wallet.

### 5. Check the contract configuration

The frontend must use the deployed contract address and the ABI for that exact contract version.

- Contract: `Upload`
- Network: Ethereum Hoodi
- Chain ID: `560048`
- Address: `0x7ab9face948ee5de97b33785bc69a24fad6df14c`
- Explorer: [View Upload on Hoodi Etherscan](https://hoodi.etherscan.io/address/0x7ab9face948ee5de97b33785bc69a24fad6df14c)

If you deploy a new contract, update both the frontend contract address and ABI.

---

### Build and test

From the `/` directory:

```bash
forge --version
forge install
forge build
forge test
```

If the project has no external Foundry dependencies, `forge install` can be skipped.

### Blockchain environment variables

Create `.env` from `.env.example`.

Example:

```env
HOODI_RPC_URL=your_hoodi_rpc_url
MAINNET_RPC_URL=your_mainnet_rpc_url
ETHERSCAN_API_KEY=your_etherscan_api_key
CONTRACT_ADDRESS=0x7ab9face948ee5de97b33785bc69a24fad6df14c
```

Load variables in a macOS/Linux shell:

```bash
source .env
```

Do not commit `.env`.

### Existing deployment

The `Upload` contract is already deployed at:

`0x7ab9face948ee5de97b33785bc69a24fad6df14c`

You do not need to deploy it again just to run the frontend.

For a new deployment, use the actual script in your Foundry project. A typical command is:

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url "$HOODI_RPC_URL" \
  --broadcast
```

The script name and options must match your project. Use a secure local signing method. Never commit private keys or place them in public command examples.

### Etherscan source-code verification

Check the **Contract → Code** tab on Hoodi Etherscan:

[View Upload contract source code on Hoodi Etherscan](https://hoodi.etherscan.io/address/0x7ab9face948ee5de97b33785bc69a24fad6df14c#code)

A deployed address does not automatically mean its source code is verified. Confirm verification on the explorer. Verification requires the exact source code, compiler version, optimizer settings, constructor arguments, and library addresses (if applicable) used for deployment.

See [`blockchain/DEPLOYMENT.md`](blockchain/DEPLOYMENT.md) for the deployment record.

---

## Backend API

The backend exposes routes used by the frontend.

| Method | Endpoint      | Purpose                                                    |
| ------ | ------------- | ---------------------------------------------------------- |
| `POST` | `/api/upload` | Upload one or more files using the multipart field `files` |
| `POST` | `/api/data`   | Request metadata for an array of IPFS URLs                 |

### Upload endpoint

The upload route accepts `multipart/form-data` with the field name `files`. Multer handles the incoming files and the backend sends them to Pinata.

### Metadata endpoint

The metadata route receives an array of IPFS URLs and attempts to retrieve matching file metadata from Pinata. The exact response structure depends on the Pinata SDK version and the backend controller implementation.

## Security and Storage Notes

- Keep the Pinata JWT on the backend only.
- Never ask users for their MetaMask seed phrase.
- Validate uploaded files and enforce appropriate file-size limits.
- Protect endpoints that delete or unpin files. Do not allow arbitrary users to delete files from your Pinata account.
- Removing an IPFS URL from the smart contract and unpinning a file from Pinata are separate operations.
- Unpinning from one Pinata account does not guarantee that all copies disappear from IPFS. Other nodes or gateways may still have copies.
- Do not publish `.env` files, private credentials, or wallet secrets in Git history.

---

## Troubleshooting

### MetaMask is on the wrong network

Switch MetaMask to Hoodi and confirm Chain ID `560048`.

### Smart-contract calls fail

- Check the contract address in the frontend configuration.
- Confirm the ABI matches the deployed contract.
- Ensure MetaMask is connected to Hoodi.
- Make sure the wallet has enough Hoodi test ETH for transactions.

### File upload fails

- Confirm the backend server is running.
- Check `backend/.env`.
- Verify your Pinata JWT and gateway settings.
- Review the backend terminal for Multer or Pinata errors.

### Frontend cannot reach the backend

- Confirm the backend is running on port `5000`.
- Check the frontend API base URL.
- Ensure the backend CORS origin matches the frontend URL.

### Foundry build or verification fails

- Check the Solidity compiler version.
- Confirm dependencies and remappings.
- Match optimizer settings and constructor arguments to the original deployment.
- Check your Hoodi RPC endpoint and Etherscan API key.
- Review the Forge output for the exact error.

---

## Contributing

Contributions, bug reports, and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Commit and push your branch.
5. Open a pull request describing your changes.

---

## License

- SPDX-License-Identifier: MIT

---

## Author

**Project:** Web3 Drive — Decentralized File Storage  
**GitHub Repository:** `https://github.com/ayeshasheikh25/Web3_Drive`
