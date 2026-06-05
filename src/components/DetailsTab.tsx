import React, { useState, useMemo, useEffect } from "react";
import { Customer } from "../types";
import { 
  BookOpen, 
  Search, 
  User, 
  Home, 
  Zap, 
  Activity, 
  Phone, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Hash, 
  Cpu, 
  MapPin, 
  Check, 
  Copy, 
  Calendar,
  X,
  FileSpreadsheet,
  Building2
} from "lucide-react";

interface DetailsTabProps {
  customers: Customer[];
  selectedBookCode: string | null;
  onSelectBookCode: (bookCode: string | null) => void;
  onUpdateCustomerStatus: (
    id: number, 
    status: "pending" | "completed" | "postponed", 
    notes?: string,
    date?: string
  ) => void;
}

export function DetailsTab({ 
  customers, 
  selectedBookCode, 
  onSelectBookCode, 
  onUpdateCustomerStatus 
}: DetailsTabProps) {
  
  // Extract all unique book codes
  const uniqueBooks = useMemo(() => {
    const list = Array.from(new Set(customers.map(c => c.maSo || "CHƯA XÁC ĐỊNH")));
    return list.sort((a, b) => a.localeCompare(b));
  }, [customers]);

  // Set initial selected book if none is selected
  useEffect(() => {
    if (!selectedBookCode && uniqueBooks.length > 0) {
      onSelectBookCode(uniqueBooks[0]);
    }
  }, [uniqueBooks, selectedBookCode, onSelectBookCode]);

  // Handle book counts
  const bookCounts = useMemo(() => {
    const counts: { [key: string]: { total: number; completed: number } } = {};
    customers.forEach(c => {
      const b = c.maSo || "CHƯA XÁC ĐỊNH";
      if (!counts[b]) counts[b] = { total: 0, completed: 0 };
      counts[b].total++;
      if (c.replacementStatus === "completed") counts[b].completed++;
    });
    return counts;
  }, [customers]);

  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed" | "postponed">("all");
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Edit notes state for active technical details
  const [techNotes, setTechNotes] = useState("");
  const [techDate, setTechDate] = useState("");

  // Get active customers under the selected book
  const activeBookCustomers = useMemo(() => {
    if (!selectedBookCode) return [];
    return customers.filter(c => (c.maSo || "CHƯA XÁC ĐỊNH") === selectedBookCode);
  }, [customers, selectedBookCode]);

  // Filter dynamic list based on term & status
  const filteredCustomers = useMemo(() => {
    return activeBookCustomers.filter(c => {
      const matchSearch = 
        (c.tenKhachHang || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.maKhachHang || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.soThietBi || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.diaChi || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.soDienThoai || "").includes(searchTerm);
      
      const status = c.replacementStatus || "pending";
      const matchStatus = statusFilter === "all" || status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [activeBookCustomers, searchTerm, statusFilter]);

  // Active Customer Object
  const selectedCustomer = useMemo(() => {
    return customers.find(c => c.id === selectedCustomerId) || null;
  }, [customers, selectedCustomerId]);

  // Initialize status inputs whenever customer selection changes
  useEffect(() => {
    if (selectedCustomer) {
      setTechNotes(selectedCustomer.replacementNotes || "");
      
      // Default to current date if completed and no date listed
      const todayString = new Date().toISOString().split("T")[0];
      setTechDate(selectedCustomer.replacementDate || todayString);
    }
  }, [selectedCustomer]);

  // Auto-select first customer in the filtered list if none is selected
  useEffect(() => {
    if (filteredCustomers.length > 0 && !selectedCustomerId) {
      setSelectedCustomerId(filteredCustomers[0].id);
    } else if (filteredCustomers.length === 0) {
      setSelectedCustomerId(null);
    }
  }, [filteredCustomers, selectedCustomerId]);

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(label);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div id="details-tab-layout" className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px] items-stretch">
      
      {/* 1. Left Pane: Books (Mã Sổ) Directory Sidebar */}
      <div id="books-sidebar" className="lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col space-y-4">
        <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2 px-1 border-b border-slate-200 pb-2.5">
          <BookOpen size={16} className="text-indigo-600" />
          Sổ Ghi Chỉ Số ({uniqueBooks.length})
        </h4>
        <div className="flex-1 overflow-y-auto space-y-1.5 max-h-[500px] lg:max-h-[650px] pr-1">
          {uniqueBooks.map(book => {
            const isSelected = selectedBookCode === book;
            const cnt = bookCounts[book] || { total: 0, completed: 0 };
            const rate = cnt.total > 0 ? Math.round((cnt.completed / cnt.total) * 100) : 0;

            return (
              <button
                key={book}
                id={`sidebar-book-${book}`}
                className={`w-full text-left p-3 rounded-xl transition-all duration-200 border flex flex-col space-y-1.5 cursor-pointer ${
                  isSelected 
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-md font-semibold" 
                    : "bg-white hover:bg-slate-50 border-slate-200 hover:border-indigo-300 text-slate-700"
                }`}
                onClick={() => {
                  onSelectBookCode(book);
                  setSelectedCustomerId(null); // Reset selection to trigger auto-first selector
                }}
              >
                <div className="flex justify-between items-center w-full">
                  <span className="font-bold font-mono text-xs tracking-wide">
                    Sổ: {book}
                  </span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-semibold border ${
                    isSelected ? "bg-white/20 text-white border-white/20" : "bg-slate-50 text-indigo-600 border-slate-200"
                  }`}>
                    {cnt.completed}/{cnt.total} KH
                  </span>
                </div>
                
                {/* Micro progress line */}
                <div className={`w-full h-1 rounded-full ${isSelected ? "bg-white/20" : "bg-slate-100"}`}>
                  <div 
                    className={`h-1 rounded-full transition-all duration-300 ${isSelected ? "bg-white" : "bg-indigo-600"}`}
                    style={{ width: `${rate}%` }}
                  ></div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Middle Pane: Customers Table & Filters in selected Book */}
      <div id="customers-list-pane" className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col space-y-4">
        
        {/* Header containing search & status filter */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
              <FileSpreadsheet size={16} className="text-emerald-600" />
              Sổ <span className="font-mono text-indigo-600 font-bold">{selectedBookCode}</span> ({filteredCustomers.length} KH)
            </h4>
            <div className="flex gap-1">
              {(["all", "pending", "completed", "postponed"] as const).map(f => {
                const colors = {
                  all: "hover:bg-slate-105 text-slate-600 border-slate-200 bg-white",
                  pending: "hover:bg-amber-50 text-amber-600 border-slate-200 bg-white",
                  completed: "hover:bg-emerald-50 text-emerald-600 border-slate-200 bg-white",
                  postponed: "hover:bg-rose-50 text-rose-600 border-slate-200 bg-white"
                };
                const activeColors = {
                  all: "bg-slate-100 border-slate-400 text-slate-800",
                  pending: "bg-amber-50 border-amber-400 text-amber-700",
                  completed: "bg-emerald-50 border-emerald-400 text-emerald-700",
                  postponed: "bg-rose-50 border-rose-400 text-rose-700"
                };
                const labels = { all: "Tất cả", pending: "Chờ", completed: "Đã", postponed: "Hoãn" };
                const isSelected = statusFilter === f;

                return (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`text-[10px] px-2 py-1 rounded-md border font-medium transition-all cursor-pointer ${
                      isSelected ? activeColors[f] : colors[f]
                    }`}
                  >
                    {labels[f]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Tìm tên, mã KH, hòm, số điện thoại..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3 py-2 text-xs w-full rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        {/* Dynamic customer selection tree / list */}
        <div className="flex-1 overflow-y-auto space-y-2 max-h-[420px] lg:max-h-[580px] pr-1">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12 text-slate-400 flex flex-col items-center justify-center space-y-2">
              <Zap size={24} className="text-slate-300" />
              <p className="text-xs font-medium">Không tìm thấy khách hàng phù hợp</p>
            </div>
          ) : (
            filteredCustomers.map(cust => {
              const isActive = cust.id === selectedCustomerId;
              const status = cust.replacementStatus || "pending";
              
              const statusBadges = {
                pending: { bg: "bg-amber-50 text-amber-700 border-amber-100", label: "Chờ thay", dot: "bg-amber-400" },
                completed: { bg: "bg-emerald-50 text-emerald-700 border-emerald-100", label: "Đã thay", dot: "bg-emerald-500" },
                postponed: { bg: "bg-rose-50 text-rose-700 border-rose-100", label: "Tạm hoãn", dot: "bg-rose-500" }
              };

              return (
                <button
                  key={cust.id}
                  id={`cust-card-${cust.id}`}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex justify-between items-start cursor-pointer ${
                    isActive 
                      ? "bg-slate-900 text-white border-slate-950 shadow-md scale-[1.01]" 
                      : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                  }`}
                  onClick={() => setSelectedCustomerId(cust.id)}
                >
                  <div className="space-y-1 flex-1 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-mono font-semibold ${isActive ? "text-slate-400" : "text-slate-400"}`}>STT: {cust.stt}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono font-medium ${
                        isActive ? "bg-white/10 text-slate-200" : "bg-slate-100 text-slate-600"
                      }`}>
                        {cust.maKhachHang}
                      </span>
                    </div>
                    <div className="font-semibold text-xs truncate max-w-[200px]">
                      {cust.tenKhachHang}
                    </div>
                    <div className={`text-[10px] line-clamp-1 ${isActive ? "text-slate-300" : "text-slate-500"}`}>
                      {cust.diaChi}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end space-y-1">
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-1 border ${
                      isActive ? "bg-white/20 text-white border-white/10" : `${statusBadges[status].bg}`
                    }`}>
                      <span className={`w-1 h-1 rounded-full ${statusBadges[status].dot}`}></span>
                      {statusBadges[status].label}
                    </span>
                    <span className={`text-[9px] font-mono opacity-65 block ${isActive ? "text-slate-400" : "text-slate-500"}`}>Hòm: {cust.soThietBi}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Right Pane: Detailed presentation of ALL attributes of the selected customer */}
      <div id="customer-details-pane" className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
        {selectedCustomer ? (
          <div className="space-y-5 h-full flex flex-col justify-between">
            
            {/* Header Electric badge style */}
            <div className="space-y-3">
              <div className="flex justify-between items-start border-b border-light-200 pb-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-indigo-600 font-mono tracking-wider uppercase">Thẻ kỹ thuật công tơ</span>
                  <h3 className="font-bold text-slate-900 text-sm">{selectedCustomer.tenKhachHang}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-semibold flex items-center gap-1">
                      <Hash size={10} />
                      Mã: {selectedCustomer.maKhachHang}
                    </span>
                    <button 
                      onClick={() => handleCopy(selectedCustomer.maKhachHang, "makh")} 
                      className="text-slate-400 hover:text-slate-600"
                      title="Sao chép mã khách hàng"
                    >
                      {copiedId === "makh" ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                    </button>
                  </div>
                </div>
                
                <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider font-mono ${
                  selectedCustomer.soPha?.includes("3") 
                    ? "bg-red-50 text-red-700 border border-red-100" 
                    : "bg-blue-50 text-blue-700 border border-blue-100"
                }`}>
                  {selectedCustomer.soPha || "1 Pha"}
                </span>
              </div>

              {/* Grid representation of technical attributes */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                
                {/* Địa chỉ */}
                <div className="col-span-2 flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <Home size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block font-medium">Địa chỉ khách hàng</span>
                    <span className="font-medium text-slate-800 leading-tight">{selectedCustomer.diaChi || "(Không trống)"}</span>
                  </div>
                </div>

                {/* Số Thiết bị */}
                <div className="flex items-start gap-1.5">
                  <Cpu size={14} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Số thiết bị (Mã hòm)</span>
                    <span className="font-semibold text-slate-800 font-mono flex items-center gap-1">
                      {selectedCustomer.soThietBi || "-"}
                      <button 
                        onClick={() => handleCopy(selectedCustomer.soThietBi, "stb")} 
                        className="text-slate-400 hover:text-slate-600 p-0.5"
                      >
                        {copiedId === "stb" ? <Check size={8} className="text-emerald-500" /> : <Copy size={8} />}
                      </button>
                    </span>
                  </div>
                </div>

                {/* Mã chủng loại */}
                <div className="flex items-start gap-1.5">
                  <Activity size={14} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Mã chủng loại CL</span>
                    <span className="font-semibold text-slate-800 font-mono">{selectedCustomer.maChungLoai || "-"}</span>
                  </div>
                </div>

                {/* Dòng điện */}
                <div className="flex items-start gap-1.5">
                  <Zap size={14} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Dòng điện (A)</span>
                    <span className="font-semibold text-slate-800 font-mono">{selectedCustomer.dongDien || "-"}</span>
                  </div>
                </div>

                {/* Điện áp */}
                <div className="flex items-start gap-1.5">
                  <Zap size={14} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Điện áp (V)</span>
                    <span className="font-semibold text-slate-800 font-mono">{selectedCustomer.dienAp || "-"}</span>
                  </div>
                </div>

                {/* Mã Trạm */}
                <div className="flex items-start gap-1.5">
                  <Building2 size={13} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Mã Trạm Biến Áp</span>
                    <span className="font-semibold text-slate-800 font-mono">{selectedCustomer.maTram || "-"}</span>
                  </div>
                </div>

                {/* Mã Khu Vực */}
                <div className="flex items-start gap-1.5">
                  <MapPin size={13} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Mã khu vực KV</span>
                    <span className="font-semibold text-slate-800 font-mono">{selectedCustomer.maKhuVuc || "-"}</span>
                  </div>
                </div>

                {/* Số Thứ Tự trong Trạm */}
                <div className="flex items-start gap-1.5">
                  <Hash size={13} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">STT Trong trạm</span>
                    <span className="font-semibold text-slate-800 font-mono">{selectedCustomer.soThuTuTrongTram || "-"}</span>
                  </div>
                </div>

                {/* Số Điện Thoại */}
                <div className="flex items-start gap-1.5">
                  <Phone size={13} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 block">Số điện thoại</span>
                    {selectedCustomer.soDienThoai ? (
                      <span className="font-semibold text-slate-800 font-mono flex items-center gap-1.5">
                        {selectedCustomer.soDienThoai}
                        <button 
                          onClick={() => handleCopy(selectedCustomer.soDienThoai, "phone")} 
                          className="text-slate-400 hover:text-slate-600"
                        >
                          {copiedId === "phone" ? <Check size={10} className="text-emerald-500" /> : <Copy size={10} />}
                        </button>
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">Trống</span>
                    )}
                  </div>
                </div>

                {/* Ghi chú trong sheet */}
                <div className="col-span-2 flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <FileText size={14} className="text-slate-400 mt-0.5" />
                  <div className="space-y-0.5 flex-1">
                    <span className="text-[9px] text-slate-400 block">Ghi chú từ File Sheet</span>
                    <span className="text-slate-600 font-medium">{selectedCustomer.ghiChu || "(Không trống)"}</span>
                  </div>
                </div>

              </div>
            </div>

            {/* 4. Local replacement statuses / Ghi chú quản lý thay thế */}
            <div className="border-t border-slate-100 pt-4 space-y-4">
              <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">Cập nhật Trạng thái thi công</h5>
              
              {/* Quick Click Status Buttons */}
              <div className="grid grid-cols-3 gap-2">
                {(["pending", "completed", "postponed"] as const).map(st => {
                  const active = (selectedCustomer.replacementStatus || "pending") === st;
                  const colors = {
                    pending: active ? "bg-amber-100 border-amber-400 text-amber-800" : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600",
                    completed: active ? "bg-emerald-100 border-emerald-400 text-emerald-800" : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600",
                    postponed: active ? "bg-rose-100 border-rose-400 text-rose-800" : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  };
                  const labels = { pending: "Chờ thay", completed: "Đã thay", postponed: "Tạm hoãn" };

                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateCustomerStatus(selectedCustomer.id, st, techNotes, techDate)}
                      className={`text-xs py-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${colors[st]}`}
                    >
                      {st === "completed" && <CheckCircle size={12} />}
                      {st === "pending" && <Clock size={12} />}
                      {st === "postponed" && <AlertCircle size={12} />}
                      {labels[st]}
                    </button>
                  );
                })}
              </div>

              {/* Date Input & Note inputs which save on modification */}
              <div className="space-y-2.5">
                {/* Date Input */}
                <div className="flex items-center justify-between text-xs gap-3">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Calendar size={13} />
                    Ngày thi công:
                  </span>
                  <input
                    type="date"
                    value={techDate}
                    onChange={(e) => {
                      setTechDate(e.target.value);
                      onUpdateCustomerStatus(
                        selectedCustomer.id,
                        selectedCustomer.replacementStatus || "pending",
                        techNotes,
                        e.target.value
                      );
                    }}
                    className="border border-slate-200 rounded-lg p-1 px-2 font-mono text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>

                {/* Freeform Technical notes */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <FileText size={11} />
                    Ghi chú thi công (lưu trữ cục bộ):
                  </span>
                  <textarea
                    rows={2}
                    value={techNotes}
                    placeholder="Nhập ghi chú hiện trường (ví dụ: hòm hỏng, vắng chủ nhà, cột rỉ sét, đã thay trưa nay...)"
                    onChange={(e) => {
                      setTechNotes(e.target.value);
                      onUpdateCustomerStatus(
                        selectedCustomer.id,
                        selectedCustomer.replacementStatus || "pending",
                        e.target.value,
                        techDate
                      );
                    }}
                    className="w-full text-xs border border-slate-200 rounded-xl p-2.5 text-slate-700 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-hidden placeholder:italic placeholder:text-slate-300"
                  />
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-8 space-y-2">
            <User size={36} className="text-slate-200 animate-pulse" />
            <p className="text-xs font-semibold">Vui lòng chọn một khách hàng để xem chi tiết</p>
          </div>
        )}
      </div>

    </div>
  );
}
