# Next.js PDF Compressor

A full-stack web application that compresses PDF files to reduce their file size without significant loss of quality. Built with **Next.js (App Router)** and powered by **Ghostscript**.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14+-black)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8)

## 🚀 Features

- **Drag & Drop Interface:** Clean, responsive UI built with Tailwind CSS.
- **Batch Compression:** Upload and compress multiple PDF files at once. Results are downloaded as a ZIP file.
- **Server-Side Compression:** Offloads heavy processing from the browser to the server.
- **High Efficiency:** Uses Ghostscript to intelligently resample images and compress content while maintaining quality.
- **Automatic Cleanup:** Temporary files are deleted immediately after processing to save server space.
- **Size Reduction Display:** Shows original vs. compressed size and percentage reduction.

## 🛠 Tech Stack

- **Frontend:** Next.js 14+ (React), Tailwind CSS.
- **Backend:** Next.js API Routes (Node.js runtime).
- **Engine:** Ghostscript (via `child_process`).

---

## ⚙️ Prerequisites

Since this application relies on **Ghostscript** to process the PDFs, you must have it installed on the machine running the server.

### 1. Install Node.js

Ensure you have Node.js (v18+) installed.

### 2. Install Ghostscript

- **macOS:** `brew install ghostscript`
- **Windows:** `winget install Ghostscript.Ghostscript` (or download installer from official site).
- **Linux (Debian/Ubuntu):** `sudo apt-get install ghostscript`

### 3. Zip Utility (for batch downloads)

- **macOS/Linux:** Built-in (no additional installation needed).
- **Windows:** Built-in zip support via Node.js (no additional installation needed).

---

## 📦 Installation & Local Development

1.  **Clone the repository**

    ```bash
    git clone https://github.com/maroou/pdf-compressor.git
    cd pdf-compressor
    ```

2.  **Install dependencies**

    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Run the development server**

    ```bash
    npm run dev
    ```

4.  **Open the app**
    Visit `http://localhost:3000` in your browser.

---

## 🔧 How It Works

1.  **Upload:** The user uploads one or more PDF files via the drag-and-drop interface.
2.  **Queue:** Files are displayed in a list and can be removed before processing.
3.  **Processing:** The API Route (`/api/compress`) compresses each file individually using Ghostscript with optimized settings:
    ```bash
    gs -sDEVICE=pdfwrite -dPDFSETTINGS=/screen ...
    ```
    - `/screen` = 72 dpi (Low quality, smallest size)
    - `/ebook` = 150 dpi (Medium quality, best balance)
    - `/printer` = 300 dpi (High quality)
4.  **Packaging:** Multiple files are automatically zipped together for download.
5.  **Response:** The compressed files are sent back to the client as a ZIP archive, and temporary files are deleted from the server.

---

## ☁️ Deployment

**⚠️ Important:** You cannot deploy this easily to Vercel or Netlify.
Serverless functions (AWS Lambda/Vercel) do not have Ghostscript installed by default.

### Recommended: Docker (Fly.io, Railway, DigitalOcean, or AWS)

To deploy this, you should use Docker to create a container that includes both Node.js and Ghostscript.

**1. Create a `Dockerfile` in your root:**

```dockerfile
FROM node:18-slim

# 1. Install Ghostscript
RUN apt-get update && apt-get install -y ghostscript

# 2. Setup App
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# 3. Build Next.js
RUN npm run build

# 4. Start Server
EXPOSE 3000
CMD ["npm", "start"]
```
