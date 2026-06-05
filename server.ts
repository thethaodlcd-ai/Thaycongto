import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Helper function to clean quotes and whitespace from cells
function cleanCell(val: string): string {
  if (!val) return "";
  return val.replace(/^["']|["']$/g, "").trim();
}

// Robust CSV parser that handles quotes, escaped commas, and multiple lines correctly.
function parseCSV(text: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          cell += '"';
          i++; // skip next quote
        } else {
          inQuotes = false;
        }
      } else {
        cell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(cleanCell(cell));
        cell = "";
      } else if (char === "\n" || char === "\r") {
        row.push(cleanCell(cell));
        cell = "";
        if (row.length > 0 && (row.length > 1 || row[0] !== "")) {
          result.push(row);
        }
        row = [];
        if (char === "\r" && nextChar === "\n") {
          i++; // skip next char
        }
      } else {
        cell += char;
      }
    }
  }

  if (cell !== "" || row.length > 0) {
    row.push(cleanCell(cell));
    result.push(row);
  }

  return result;
}

// Fetch Google Sheet as CSV and parse to JSON objects
async function fetchAndParseGoogleSheet(sheetUrl: string) {
  // Extract sheet id and gid from URL if possible to make sure we're requesting key export
  let exportUrl = sheetUrl;
  
  // Handlers for sharing links: https://docs.google.com/spreadsheets/d/{ID}/edit#gid={GID}
  const sheetIdMatch = sheetUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (sheetIdMatch) {
    const sheetId = sheetIdMatch[1];
    let gid = "0";
    const gidMatch = sheetUrl.match(/gid=([0-9]+)/);
    if (gidMatch) {
      gid = gidMatch[1];
    }
    exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  }

  console.log(`Fetching from export URL: ${exportUrl}`);
  
  const response = await fetch(exportUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
  });

  if (!response.ok) {
    throw new Error(`Google Sheets responded with status ${response.status}: ${response.statusText}`);
  }

  const csvText = await response.text();
  if (!csvText || csvText.trim().length === 0) {
    throw new Error("Dữ liệu nhận được từ Google Sheets bị trống.");
  }

  const parsedRows = parseCSV(csvText);
  if (parsedRows.length < 2) {
    throw new Error("Spreadsheet must have at least a header row and one data row.");
  }

  // Identify headers
  const headers = parsedRows[0].map(h => h.trim());
  console.log("Detected sheet headers:", headers);

  // Map header indexes dynamically
  const headerMap: { [key: string]: number } = {};
  
  // Standard columns requested:
  // STT, Mã khách hàng, Tên khách hàng, Địa chỉ, Số thiết bị, Mã chủng loại, Dòng điện, Điện áp, Số pha, Mã sổ, Mã khu vực, Số thứ tự trong trạm, Mã trạm, Số điện thoại, Ghi chú
  const expectedKeys = {
    stt: ["stt", "số thứ tự"],
    maKhachHang: ["mã khách hàng", "ma khach hang", "mã kh", "ma kh"],
    tenKhachHang: ["tên khách hàng", "ten khach hang", "tên kh", "ten kh", "khách hàng", "khach hang"],
    diaChi: ["địa chỉ", "dia chi", "đại chỉ"],
    soThietBi: ["số thiết bị", "so thiet bi", "số hòm", "so hom", "số công tơ", "so cong to", "mã thiết bị", "ma thiet bi", "sct"],
    maChungLoai: ["mã chủng loại", "ma chung loai", "mã cl", "chủng loại", "chung loai", "loại công tơ", "loai cong to"],
    dongDien: ["dòng điện", "dong dien", "dòng", "dong"],
    dienAp: ["điện áp", "dien ap", "áp", "ap"],
    soPha: ["số pha", "so pha", "pha"],
    maSo: ["mã sổ", "ma so", "sổ gcs", "so gcs", "mã sổ gcs", "ma so gcs", "sổ", "so"],
    maKhuVuc: ["mã khu vực", "ma khu vuc", "mã kv", "ma kv", "khu vực", "khu vuc"],
    soThuTuTrongTram: ["số thứ tự trong trạm", "so thu tu trong tram", "stt trong trạm", "stt tram", "stt trạm"],
    maTram: ["mã trạm", "ma tram", "trạm", "tram"],
    soDienThoai: ["số điện thoại", "so dien thoai", "sđt", "sdt", "điện thoại", "dien thoai"],
    ghiChu: ["ghi chú", "ghi chu", "note"]
  };

  // Build the mapping
  Object.entries(expectedKeys).forEach(([key, synonyms]) => {
    const idx = headers.findIndex(h => {
      const lowerHeader = h.toLowerCase();
      return synonyms.some(syn => lowerHeader === syn || lowerHeader.includes(syn));
    });
    headerMap[key] = idx;
  });

  // If we couldn't find some keys, let's map by sequential index as a lazy fallback
  // specifically if we have 15 columns exactly
  const data = parsedRows.slice(1).map((row, rowIndex) => {
    const item: any = { id: rowIndex + 1 };
    
    Object.entries(headerMap).forEach(([key, colIdx]) => {
      if (colIdx >= 0 && colIdx < row.length) {
        item[key] = row[colIdx];
      } else {
        // Fallback mapping based on common 15-column default index if header title didn't match perfectly
        const fallbackMap: { [key: string]: number } = {
          stt: 0,
          maKhachHang: 1,
          tenKhachHang: 2,
          diaChi: 3,
          soThietBi: 4,
          maChungLoai: 5,
          dongDien: 6,
          dienAp: 7,
          soPha: 8,
          maSo: 9,
          maKhuVuc: 10,
          soThuTuTrongTram: 11,
          maTram: 12,
          soDienThoai: 13,
          ghiChu: 14
        };
        const fIdx = fallbackMap[key];
        item[key] = (fIdx !== undefined && fIdx < row.length) ? row[fIdx] : "";
      }
    });

    return item;
  });

  return {
    headers,
    data,
    totalRows: data.length
  };
}

// Default Sheet URL provided by the user
const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/1eAoUT8U-vRVU8RBF8TrdvFoZmRiEzRR1Tnq3oiwgia0/edit?pli=1&gid=0#gid=0";

// API Endpoint to fetch sheet data
app.get("/api/sheet-data", async (req, res) => {
  const urlParam = req.query.url as string;
  const sheetUrl = urlParam || DEFAULT_SHEET_URL;

  try {
    const result = await fetchAndParseGoogleSheet(sheetUrl);
    res.json({
      success: true,
      ...result,
      sourceUrl: sheetUrl
    });
  } catch (err: any) {
    console.error("Error fetching or parsing sheet:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to load sheets data. Make sure it is shareable with link access.",
      details: err.stack
    });
  }
});

// Setup Vite Dev Server / Static Asset delivery
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
