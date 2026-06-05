import React, { useState, useEffect, useMemo } from "react";
import { Customer, SheetResponse, ActiveTab } from "./types";
import { OverviewTab } from "./components/OverviewTab";
import { DetailsTab } from "./components/DetailsTab";
import { 
  Zap, 
  RefreshCw, 
  ExternalLink, 
  Settings, 
  X, 
  Sheet, 
  HelpCircle,
  Clock,
  CheckCircle,
  FileSpreadsheet,
  Layers,
  Sparkles,
  SearchCheck,
  Cpu
} from "lucide-react";

// Robust Local Fallback Seed Data matching exactly the user's columns
const SEED_CUSTOMERS: Customer[] = [
  {
    id: 1,
    stt: "1",
    maKhachHang: "PE01000123456",
    tenKhachHang: "Nguyễn Văn Hùng",
    diaChi: "Số 12, Ngách 4/3 Hoàng Hoa Thám, Ba Đình, Hà Nội",
    soThietBi: "60234120",
    maChungLoai: "Hữu Hồng DDS26",
    dongDien: "5(50)A",
    dienAp: "220V",
    soPha: "1 Pha",
    maSo: "E01-01",
    maKhuVuc: "KV-01B",
    soThuTuTrongTram: "12",
    maTram: "TRAM_DOCK_B1",
    soDienThoai: "0912345678",
    ghiChu: "Mặt kính mờ, cần thay ngay"
  },
  {
    id: 2,
    stt: "2",
    maKhachHang: "PE01000123457",
    tenKhachHang: "Trần Thị Mai",
    diaChi: "Số 88, Phố Đội Cấn, Quận Ba Đình, Hà Nội",
    soThietBi: "60234145",
    maChungLoai: "Hữu Hồng DDS26",
    dongDien: "5(50)A",
    dienAp: "220V",
    soPha: "1 Pha",
    maSo: "E01-01",
    maKhuVuc: "KV-01B",
    soThuTuTrongTram: "25",
    maTram: "TRAM_DOCK_B1",
    soDienThoai: "0987654321",
    ghiChu: "Kèm theo hòm bảo vệ"
  },
  {
    id: 3,
    stt: "3",
    maKhachHang: "PE01000123458",
    tenKhachHang: "Công ty Cơ khí Thành Phát",
    diaChi: "Khu CN Thượng Đình, Thanh Xuân, Hà Nội",
    soThietBi: "90123412",
    maChungLoai: "Gelex Elster DT03",
    dongDien: "3x5(100)A",
    dienAp: "3x220/380V",
    soPha: "3 Pha",
    maSo: "E01-02",
    maKhuVuc: "KV-02C",
    soThuTuTrongTram: "3",
    maTram: "TRAM_TX_C2",
    soDienThoai: "0243555234",
    ghiChu: "Kiểm định định kỳ năm thứ 5"
  },
  {
    id: 4,
    stt: "4",
    maKhachHang: "PE01000123459",
    tenKhachHang: "Phạm Minh Đức",
    diaChi: "P502 Tập thể Kim Liên, Đống Đa, Hà Nội",
    soThietBi: "60124890",
    maChungLoai: "Hữu Hồng DDS26",
    dongDien: "10(40)A",
    dienAp: "220V",
    soPha: "1 Pha",
    maSo: "E01-01",
    maKhuVuc: "KV-01B",
    soThuTuTrongTram: "47",
    maTram: "TRAM_DOCK_B1",
    soDienThoai: "0904123789",
    ghiChu: "Chủ nhà hay vắng mặt buổi sáng"
  },
  {
    id: 5,
    stt: "5",
    maKhachHang: "PE01000123460",
    tenKhachHang: "Vũ Thị Hồng Vân",
    diaChi: "Số 15 Ngõ 191 Minh Khai, Hai Bà Trưng, Hà Nội",
    soThietBi: "60124905",
    maChungLoai: "Vinasino VSE11",
    dongDien: "5(50)A",
    dienAp: "220V",
    soPha: "1 Pha",
    maSo: "E02-01",
    maKhuVuc: "KV-03A",
    soThuTuTrongTram: "105",
    maTram: "TRAM_MK_A5",
    soDienThoai: "0944558899",
    ghiChu: "Hòm công tơ treo cao 3.5m"
  },
  {
    id: 6,
    stt: "6",
    maKhachHang: "PE01000123461",
    tenKhachHang: "Hợp tác xã May mặc Bình Minh",
    diaChi: "Ngõ 254 Minh Khai, Hai Bà Trưng, Hà Nội",
    soThietBi: "90123516",
    maChungLoai: "Gelex Elster DT03",
    dongDien: "3x10(100)A",
    dienAp: "3x220/380V",
    soPha: "3 Pha",
    maSo: "E02-02",
    maKhuVuc: "KV-03A",
    soThuTuTrongTram: "12",
    maTram: "TRAM_MK_A5",
    soDienThoai: "0243123466",
    ghiChu: "Đường vào trạm biến áp hẹp"
  },
  {
    id: 7,
    stt: "7",
    maKhachHang: "PE01000123462",
    tenKhachHang: "Lê Hoàng Long",
    diaChi: "Số 6 Ngách 12/4 Kim Giang, Thanh Xuân, Hà Nội",
    soThietBi: "60451290",
    maChungLoai: "Hữu Hồng DDS26",
    dongDien: "5(50)A",
    dienAp: "220V",
    soPha: "1 Pha",
    maSo: "E01-02",
    maKhuVuc: "KV-02C",
    soThuTuTrongTram: "56",
    maTram: "TRAM_TX_C2",
    soDienThoai: "0955123456",
    ghiChu: "Kiểm tra kỹ nắp bo chì hòm"
  }
];

const DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/1eAoUT8U-vRVU8RBF8TrdvFoZmRiEzRR1Tnq3oiwgia0/edit?pli=1&gid=0#gid=0";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [customers, setCustomers] = useState<Customer[]>(SEED_CUSTOMERS);
  const [sheetUrl, setSheetUrl] = useState<string>(DEFAULT_SHEET_URL);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string>("");
  const [selectedBookCode, setSelectedBookCode] = useState<string | null>(null);
  
  // Settings modal visibility
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [inputUrl, setInputUrl] = useState<string>(DEFAULT_SHEET_URL);

  // Load status overrides from Local Storage
  const loadLocalOverrides = (data: Customer[]): Customer[] => {
    try {
      const savedData = localStorage.getItem("meter_replacement_overrides");
      if (!savedData) return data;
      
      const overrides = JSON.parse(savedData) as { 
        [key: string]: { 
          status: "pending" | "completed" | "postponed"; 
          notes: string;
          date: string;
        } 
      };

      return data.map(c => {
        const key = c.maKhachHang || `${c.maSo}-${c.stt}`;
        if (overrides[key]) {
          return {
            ...c,
            replacementStatus: overrides[key].status,
            replacementNotes: overrides[key].notes,
            replacementDate: overrides[key].date
          };
        }
        // Initialize default pending state
        return {
          ...c,
          replacementStatus: c.replacementStatus || "pending"
        };
      });
    } catch (e) {
      console.error("Failed to load local storage overrides:", e);
      return data;
    }
  };

  // Fetch data from server API
  const fetchSheetData = async (targetUrl: string, ignoreCache = false) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sheet-data?url=${encodeURIComponent(targetUrl)}`);
      if (!response.ok) {
        throw new Error(`Server responded with code ${response.status}`);
      }
      const resData = await response.json() as SheetResponse;
      if (resData.success && resData.data) {
        // Enforce fallback mapping values if a field is null/undefined
        const sanitized = resData.data.map(item => ({
          id: item.id,
          stt: item.stt || "",
          maKhachHang: item.maKhachHang || "",
          tenKhachHang: item.tenKhachHang || "",
          diaChi: item.diaChi || "",
          soThietBi: item.soThietBi || "",
          maChungLoai: item.maChungLoai || "",
          dongDien: item.dongDien || "",
          dienAp: item.dienAp || "",
          soPha: item.soPha || "",
          maSo: item.maSo || "E01-01", // Safeguard Mã sổ
          maKhuVuc: item.maKhuVuc || "",
          soThuTuTrongTram: item.soThuTuTrongTram || "",
          maTram: item.maTram || "",
          soDienThoai: item.soDienThoai || "",
          ghiChu: item.ghiChu || ""
        }));

        const mergedWithLocal = loadLocalOverrides(sanitized);
        setCustomers(mergedWithLocal);
        setSheetUrl(targetUrl);
        setLastRefreshed(new Date().toLocaleTimeString("vi-VN", { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
        console.log("Loaded Google Sheets Data count:", mergedWithLocal.length);
      } else {
        throw new Error(resData.message || "Không thể phân tích tệp dữ liệu.");
      }
    } catch (err: any) {
      console.warn("Using high-fidelity fallback because of sheet fetch error:", err);
      // Fallback to beautiful default local entries so user has something instantly!
      const mergedLocal = loadLocalOverrides(SEED_CUSTOMERS);
      setCustomers(mergedLocal);
      
      setError(
        `Không thể truy xuất dữ liệu trực tiếp từ Google Sheet. Có thể liên kết không thể công khai công văn, hoặc thiết lập CORS. Đang hiển thị Dữ Liệu Demo có cấu trúc khớp chuẩn.`
      );
    } finally {
      setLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchSheetData(sheetUrl);
  }, []);

  // Update customer replacement status locally and save in Local Storage
  const handleUpdateCustomerStatus = (
    id: number, 
    status: "pending" | "completed" | "postponed", 
    notes = "",
    date = ""
  ) => {
    setCustomers(prev => {
      const updated = prev.map(c => {
        if (c.id === id) {
          return {
            ...c,
            replacementStatus: status,
            replacementNotes: notes,
            replacementDate: date
          };
        }
        return c;
      });

      // Persist in localStorage
      try {
        const overrides: { [key: string]: any } = {};
        updated.forEach(c => {
          if (c.replacementStatus && c.replacementStatus !== "pending" || c.replacementNotes || c.replacementDate) {
            const key = c.maKhachHang || `${c.maSo}-${c.stt}`;
            overrides[key] = {
              status: c.replacementStatus || "pending",
              notes: c.replacementNotes || "",
              date: c.replacementDate || ""
            };
          }
        });
        localStorage.setItem("meter_replacement_overrides", JSON.stringify(overrides));
      } catch (err) {
        console.error("Storage write failed", err);
      }

      return updated;
    });
  };

  // Save new sheet url and fetch
  const handleSaveSheetUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      fetchSheetData(inputUrl.trim());
      setShowSettings(false);
    }
  };

  // Quick navigation helpers from overview blocks
  const handleNavigateToBook = (bookCode: string) => {
    setSelectedBookCode(bookCode);
    setActiveTab("details");
  };

  // Summary counts
  const progressStats = useMemo(() => {
    const total = customers.length;
    let completed = 0;
    customers.forEach(c => {
      if (c.replacementStatus === "completed") completed++;
    });
    return {
      total,
      completed,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }, [customers]);

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col md:flex-row">
      
      {/* 1. Left Sidebar - EVN METERSYS */}
      <aside className="w-full md:w-64 bg-slate-100/100 md:bg-slate-900 md:text-slate-300 flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-slate-200 md:border-slate-800">
        <div className="p-5 border-b border-slate-200 md:border-slate-800 flex items-center justify-between md:block">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shrink-0">
              <Zap size={16} className="fill-current text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-800 md:text-white tracking-tight text-sm">EVN METERSYS v2.0</span>
              <span className="text-[10px] text-slate-500 font-medium">Hệ thống quản lý định kỳ</span>
            </div>
          </div>
        </div>

        {/* Navigation within Sidebar */}
        <nav className="p-4 space-y-1.5 flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible shrink-0 md:flex-1">
          <button
            onClick={() => setActiveTab("overview")}
            className={`text-left px-4 py-2.5 rounded-xl flex items-center gap-3 transition-colors cursor-pointer shrink-0 text-xs w-auto md:w-full font-semibold ${
              activeTab === "overview"
                ? "bg-indigo-50 text-indigo-700 md:bg-slate-800 md:text-white"
                : "text-slate-500 md:text-slate-400 hover:bg-slate-200 md:hover:bg-slate-800/50 md:hover:text-white"
            }`}
          >
            <Layers size={15} />
            <span>Tổng quan tiến độ</span>
          </button>

          <button
            onClick={() => setActiveTab("details")}
            className={`text-left px-4 py-2.5 rounded-xl flex items-center gap-3 transition-colors cursor-pointer shrink-0 text-xs w-auto md:w-full font-semibold ${
              activeTab === "details"
                ? "bg-indigo-50 text-indigo-700 md:bg-slate-800 md:text-white"
                : "text-slate-500 md:text-slate-400 hover:bg-slate-200 md:hover:bg-slate-800/50 md:hover:text-white"
            }`}
          >
            <FileSpreadsheet size={15} />
            <span>Quản lý thay định kỳ</span>
          </button>

          <button
            onClick={() => {
              setInputUrl(sheetUrl);
              setShowSettings(true);
            }}
            className="text-left px-4 py-2.5 rounded-xl flex items-center gap-3 text-slate-500 md:text-slate-400 hover:bg-slate-200 md:hover:bg-slate-800/50 md:hover:text-white transition-colors cursor-pointer shrink-0 text-xs w-auto md:w-full font-semibold"
          >
            <Settings size={15} />
            <span>Cài đặt nguồn Sheet</span>
          </button>
        </nav>

        {/* Sync Status Box at the bottom of the Sidebar (Hidden on mobile) */}
        <div className="hidden md:block p-4 border-t border-slate-850">
          <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-500 tracking-wider block uppercase">Đồng bộ Sheet</span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${loading ? "bg-amber-500 animate-pulse" : "bg-green-500"}`}></span>
              <span className="text-xs text-slate-300 font-medium">
                {loading ? "Đang đồng bộ..." : "Đã liên kết dữ liệu"}
              </span>
            </div>
            {lastRefreshed && (
              <span className="text-[10px] text-slate-500 block font-mono">
                Lúc: {lastRefreshed}
              </span>
            )}
          </div>
        </div>
      </aside>

      {/* 2. Main content area on the right */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50/50">
        
        {/* Header bar mirroring METERSYS theme */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left space-y-0.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">Danh Sách Thay Công Tơ Định Kỳ</h1>
            <p className="text-xs text-slate-500 font-medium">Quản lý và giám sát kế hoạch thay thế thiết bị định kỳ</p>
          </div>

          <div className="flex items-center gap-6">
            {/* Visual telemetry count */}
            <div className="text-right space-y-1">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Tiến độ kế hoạch</p>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-sm font-bold text-slate-800 font-mono">{progressStats.completed} / {progressStats.total} KH</span>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-mono">{progressStats.pct}%</span>
              </div>
            </div>

            {/* Quick Refresh action */}
            <button 
              onClick={() => fetchSheetData(sheetUrl)}
              disabled={loading}
              className="p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer border border-slate-200"
              title="Tải lại từ Google Sheet"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </header>

        {/* Show error explanation/actions inside right wrapper */}
        {error && !loading && (
          <div className="mx-6 mt-4 bg-amber-50/50 border border-amber-100 rounded-xl text-amber-800 text-xs p-4">
            <div className="flex items-start gap-2.5">
              <HelpCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold leading-relaxed">Thiết lập kết nối an toàn:</p>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Để đảm bảo ứng dụng có thể lấy đúng danh sách trực tuyến, bạn cần thiết lập Google Sheets nguồn ở chế độ chia sẻ: <strong>"Bất kỳ ai có liên kết đều có thể xem (Viewer)"</strong>.
                </p>
                <div id="cta-links" className="flex flex-wrap items-center gap-4 text-[11px] text-indigo-600 font-bold pt-1.5">
                  <a 
                    href={sheetUrl} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="underline inline-flex items-center gap-1 hover:text-indigo-800"
                  >
                    Bấm để mở tệp Google Sheets gốc của bạn <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Embedded page contents */}
        <main className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto">
          {loading ? (
            <div className="py-24 text-center space-y-4">
              <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin mx-auto"></div>
              <div className="text-xs font-semibold text-slate-400">Đang đồng bộ cơ sở dữ liệu hàng thực tế...</div>
            </div>
          ) : (
            <div>
              {activeTab === "overview" ? (
                <OverviewTab 
                  customers={customers} 
                  onSelectBook={handleNavigateToBook} 
                />
              ) : (
                <DetailsTab 
                  customers={customers}
                  selectedBookCode={selectedBookCode}
                  onSelectBookCode={setSelectedBookCode}
                  onUpdateCustomerStatus={handleUpdateCustomerStatus}
                />
              )}
            </div>
          )}
        </main>

        {/* Footer info strip */}
        <footer className="bg-slate-900 text-slate-500 text-center py-4 text-[10px] font-medium font-mono border-t border-slate-800">
          <p>© 2026 Tổng Công ty Điện lực Việt Nam EVN - METERSYS Vận hành hệ thống hòm & công tơ</p>
        </footer>

      </div>

      {/* 4. Sheet URL Settings Modal Modal */}
      {showSettings && (
        <div id="settings-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-100 w-full max-w-lg p-6 shadow-xl space-y-4 animate-in fade-in duration-200">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Settings size={16} className="text-slate-500" />
                Cài đặt Google Sheets Nguồn
              </span>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSheetUrl} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-500 block font-bold">Đường dẫn Google Sheet chia sẻ</label>
                <input
                  type="text"
                  placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 font-mono text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-hidden"
                  required
                />
                <p className="text-[10px] text-slate-400 leading-relaxed font-normal">
                  Chương trình sẽ tự động phân tích Mã bảng tính và tham khảo dữ liệu hàng từ ID này. Đảm bảo cấu trúc cột gồm đầy đủ: Mã sổ, Mã khách hàng, Tên khách hàng, Địa chỉ, Số thiết bị, v.v.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setInputUrl(DEFAULT_SHEET_URL);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-semibold cursor-pointer"
                >
                  Dùng Sheet mặc định
                </button>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl font-bold cursor-pointer"
                >
                  Lưu & Tải Dữ Liệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
