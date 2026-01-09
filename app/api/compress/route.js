// app/api/compress/route.js
import { NextResponse } from "next/server";
import { writeFile, readFile, unlink, mkdir } from "fs/promises";
import { execFile } from "child_process";
import { join } from "path";
import { tmpdir } from "os";
import { promisify } from "util";
import { v4 as uuidv4 } from "uuid";
import archiver from "archiver";
import { createWriteStream } from "fs";

const execFileAsync = promisify(execFile);

// Helper function to compress a single PDF
async function compressPdf(inputPath, outputPath) {
  const gsPath = "C:/Program Files/gs/gs10.06.0/bin/gswin64c.exe";
  const normalizedInputPath = inputPath.replace(/\\/g, "/");
  const normalizedOutputPath = outputPath.replace(/\\/g, "/");

  const args = [
    "-sDEVICE=pdfwrite",
    "-dCompatibilityLevel=1.4",
    "-dPDFSETTINGS=/screen",
    "-dNOPAUSE",
    "-dQUIET",
    "-dBATCH",
    "-dDetectDuplicateImages",
    "-dCompressFonts=true",
    "-r150",
    "-dDownsampleColorImages=true",
    "-dDownsampleGrayImages=true",
    "-dDownsampleMonoImages=true",
    "-dColorImageResolution=150",
    "-dGrayImageResolution=150",
    "-dMonoImageResolution=150",
    `-sOutputFile=${normalizedOutputPath}`,
    normalizedInputPath,
  ];

  try {
    await execFileAsync(gsPath, args);
    console.log(`Compressed: ${inputPath}`);
  } catch (err) {
    console.error("Ghostscript error:", err.message);
    throw err;
  }
}

// Helper function to create a zip file
function createZip(sourceDir, outputPath) {
  return new Promise((resolve, reject) => {
    const output = createWriteStream(outputPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    output.on("close", () => resolve());
    archive.on("error", reject);
    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

export async function POST(req) {
  const tempDir = tmpdir();
  const sessionId = uuidv4();
  const sessionDir = join(tempDir, `pdf-compress-${sessionId}`);

  try {
    const formData = await req.formData();
    const files = formData.getAll("files");

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
    }

    // Create session directory
    await mkdir(sessionDir, { recursive: true });

    // Compress each file
    const compressedFiles = [];
    for (const file of files) {
      if (!file.name.toLowerCase().endsWith(".pdf")) continue;

      const buffer = Buffer.from(await file.arrayBuffer());
      const inputPath = join(sessionDir, `input-${file.name}`);
      const outputPath = join(sessionDir, `compressed-${file.name}`);

      await writeFile(inputPath, buffer);
      await compressPdf(inputPath, outputPath);

      compressedFiles.push({
        name: file.name,
        path: outputPath,
      });

      // Cleanup input file
      await unlink(inputPath).catch(console.error);
    }

    if (compressedFiles.length === 0) {
      return NextResponse.json(
        { error: "No PDF files found in upload" },
        { status: 400 }
      );
    }

    // If single file, return it directly
    if (compressedFiles.length === 1) {
      const compressedBuffer = await readFile(compressedFiles[0].path);
      const sanitizedFileName = String(compressedFiles[0].name)
        .replace(/[^\x20-\x7E]/g, "_")
        .replace(/\s+/g, "_");

      // Cleanup
      Promise.all(
        compressedFiles.map((f) => unlink(f.path).catch(console.error))
      ).finally(() => {
        unlink(sessionDir).catch(console.error);
      });

      return new NextResponse(compressedBuffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${sanitizedFileName}"`,
        },
      });
    }

    // If multiple files, create a zip
    const zipPath = join(tempDir, `compressed-${sessionId}.zip`);
    await createZip(sessionDir, zipPath);

    const zipBuffer = await readFile(zipPath);

    // Cleanup
    Promise.all(compressedFiles.map((f) => unlink(f.path).catch(console.error)))
      .then(() => unlink(sessionDir).catch(console.error))
      .then(() => unlink(zipPath).catch(console.error));

    return new NextResponse(zipBuffer, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="compressed-pdfs.zip"`,
      },
    });
  } catch (error) {
    console.error("Server error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);

    // Cleanup on error
    unlink(sessionDir).catch(console.error);

    return NextResponse.json(
      { error: `Internal Server Error: ${errorMessage}` },
      { status: 500 }
    );
  }
}
