export interface Customer {
  id: number;
  stt: string;
  maKhachHang: string;
  tenKhachHang: string;
  diaChi: string;
  soThietBi: string;
  maChungLoai: string;
  dongDien: string;
  dienAp: string;
  soPha: string;
  maSo: string;
  maKhuVuc: string;
  soThuTuTrongTram: string;
  maTram: string;
  soDienThoai: string;
  ghiChu: string;
  
  // Local state modifiers for management
  replacementStatus?: "pending" | "completed" | "postponed";
  replacementDate?: string;
  replacementNotes?: string;
}

export interface SheetResponse {
  success: boolean;
  headers: string[];
  data: Customer[];
  totalRows: number;
  sourceUrl: string;
  message?: string;
}

export type ActiveTab = "overview" | "details";
