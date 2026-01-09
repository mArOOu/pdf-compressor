# Next.js PDF Compressor

A full-stack web application that compresses PDF files to reduce their file size without significant loss of quality. Built with **Next.js (App Router)** and powered by **Ghostscript**.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14+-black)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8)

## 🚀 Features

- **Drag & Drop Interface:** Clean, responsive UI built with Tailwind CSS.
- **Server-Side Compression:** Offloads heavy processing from the browser to the server.
- **High Efficiency:** Uses Ghostscript (`/ebook` preset) to resample images and restructure binary streams.
- **Automatic Cleanup:** Temporary files are deleted immediately after processing to save server space.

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

1.  **Upload:** The user uploads a file via the frontend.
2.  **Storage:** The API Route (`/api/compress`) saves the file temporarily to the system's `tmp` directory.
3.  **Processing:** Node.js spawns a child process to run a Ghostscript command:
    ```bash
    gs -sDEVICE=pdfwrite -dPDFSETTINGS=/ebook ...
    ```
    - `/screen` = 72 dpi (Low quality, smallest size)
    - `/ebook` = 150 dpi (Medium quality, best balance)
    - `/printer` = 300 dpi (High quality)
4.  **Response:** The compressed file is read into a buffer, sent back to the client, and the temporary files are deleted.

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
