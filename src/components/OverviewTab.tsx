import React, { useMemo } from "react";
import { Customer } from "../types";
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Zap, 
  Building2, 
  MapPin, 
  Phone,
  ArrowRight
} from "lucide-react";

interface OverviewTabProps {
  customers: Customer[];
  onSelectBook: (bookCode: string) => void;
}

export function OverviewTab({ customers, onSelectBook }: OverviewTabProps) {
  // Compute analytics
  const stats = useMemo(() => {
    const total = customers.length;
    let completed = 0;
    let pending = 0;
    let postponed = 0;
    
    const books = new Set<string>();
    const stations = new Set<string>();
    const phases: { [key: string]: number } = {};
    const tructures: { [key: string]: number } = {}; // Area distribution

    customers.forEach(c => {
      // Status counts
      if (c.replacementStatus === "completed") completed++;
      else if (c.replacementStatus === "postponed") postponed++;
      else pending++;

      // Set entries
      if (c.maSo) books.add(c.maSo);
      if (c.maTram) stations.add(c.maTram);

      // Phase counts
      const phase = c.soPha ? c.soPha.trim() : "Chưa rõ";
      phases[phase] = (phases[phase] || 0) + 1;

      // Area counts
      const area = c.maKhuVuc ? c.maKhuVuc.trim() : "Chưa rõ";
      tructures[area] = (tructures[area] || 0) + 1;
    });

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      completed,
      pending,
      postponed,
      booksCount: books.size,
      stationsCount: stations.size,
      phases,
      areas: tructures,
      completionRate
    };
  }, [customers]);

  // Group by Books (Mã Sổ) for table/card overview with stats
  const bookList = useMemo(() => {
    const map: { [key: string]: { code: string; total: number; completed: number; pending: number } } = {};
    
    customers.forEach(c => {
      const bCode = c.maSo || "CHƯA XÁC ĐỊNH";
      if (!map[bCode]) {
        map[bCode] = { code: bCode, total: 0, completed: 0, pending: 0 };
      }
      map[bCode].total++;
      if (c.replacementStatus === "completed") {
        map[bCode].completed++;
      } else {
        map[bCode].pending++;
      }
    });

    return Object.values(map).sort((a, b) => a.code.localeCompare(b.code));
  }, [customers]);

  return (
    <div id="overview-tab-container" className="space-y-6">
      {/* KPI Cards Grid */}
      <div id="kpi-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total */}
        <div id="kpi-total-card" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng khách hàng</p>
              <h3 className="text-2xl font-bold font-mono text-slate-800 mt-1">{stats.total}</h3>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Users size={22} />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
            <span>Sổ GCS (Mã sổ): <strong className="font-semibold text-slate-700">{stats.booksCount}</strong></span>
            <span>Mã trạm: <strong className="font-semibold text-slate-700">{stats.stationsCount}</strong></span>
          </div>
        </div>

        {/* Card 2: Completed */}
        <div id="kpi-completed-card" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Đã thay công tơ</p>
              <h3 className="text-2xl font-bold font-mono text-emerald-600 mt-1">{stats.completed}</h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <CheckCircle2 size={22} />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${stats.completionRate}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-500 mt-1.5">
              <span>Đạt tiến độ: <strong className="text-emerald-700 font-semibold">{stats.completionRate}%</strong></span>
              <span>Cần thay: <strong className="text-slate-700">{stats.total - stats.completed}</strong></span>
            </div>
          </div>
        </div>

        {/* Card 3: Pending */}
        <div id="kpi-pending-card" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chưa thay (Đang chờ)</p>
              <h3 className="text-2xl font-bold font-mono text-amber-600 mt-1">{stats.pending}</h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <Clock size={22} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span>Đang triển khai thay thế định kỳ</span>
          </div>
        </div>

        {/* Card 4: Postponed */}
        <div id="kpi-postponed-card" className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tạm hoãn / Khác</p>
              <h3 className="text-2xl font-bold font-mono text-rose-600 mt-1">{stats.postponed}</h3>
            </div>
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
              <AlertTriangle size={22} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 font-mono">
            <span>Sự cố hòm / Vắng nhà / Không tiếp cận</span>
          </div>
        </div>
      </div>

      {/* Detail Analytics row */}
      <div id="analytics-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Dynamic Visual Charts for distributions */}
        <div id="distribution-charts" className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-200 pb-3">
            <Zap size={16} className="text-amber-500" />
            Phân bố Số Pha & Mã Khu Vực
          </h4>

          {/* Phase distribution */}
          <div className="space-y-3">
            <h5 className="text-xs font-medium text-slate-500 uppercase tracking-wider">Phân loại theo Số pha</h5>
            <div className="space-y-2">
              {Object.entries(stats.phases).map(([phase, count]) => {
                const pct = stats.total > 0 ? Math.round((Number(count) / stats.total) * 100) : 0;
                const isThreePhase = phase.toLowerCase().includes("3") || phase.toLowerCase().includes("ba");
                return (
                  <div key={phase} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-slate-700 flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${isThreePhase ? "bg-red-500" : "bg-blue-500"}`}></span>
                        Số pha: {phase}
                      </span>
                      <span className="font-semibold text-slate-900 font-mono">{count} KH ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-2 rounded-full ${isThreePhase ? "bg-red-500" : "bg-blue-500"}`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Area distribution top list */}
          <div className="space-y-3 pt-2">
            <h5 className="text-xs font-medium text-slate-500 uppercase tracking-wider">Top Mã Khu Vực nhiều công tơ nhất</h5>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {Object.entries(stats.areas)
                .sort((a, b) => Number(b[1]) - Number(a[1]))
                .slice(0, 5)
                .map(([area, count]) => {
                  const pct = stats.total > 0 ? Math.round((Number(count) / stats.total) * 100) : 0;
                  return (
                    <div key={area} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600 flex items-center gap-1.5 font-mono">
                          <MapPin size={12} className="text-slate-400" />
                          {area}
                        </span>
                        <span className="font-semibold text-slate-800 font-mono">{count} KH ({pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-1.5 rounded-full bg-slate-400"
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right Side: Books (Mã sổ) Distribution Table with Action to Details */}
        <div id="books-distribution" className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 pb-3 gap-2">
            <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
              <Building2 size={16} className="text-indigo-500" />
              Danh sách Sổ GCS (Mã Sổ) ({bookList.length} sổ)
            </h4>
            <span className="text-xs bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full font-medium">
              Bấm vào hàng để xem khách hàng chi tiết
            </span>
          </div>

          <div className="overflow-x-auto mt-4 max-h-[360px] overflow-y-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Mã Sổ</th>
                  <th className="py-2.5 px-3 text-right">Tổng KH</th>
                  <th className="py-2.5 px-3 text-right">Đã thay</th>
                  <th className="py-2.5 px-3 text-right">Tỷ lệ hoàn thành</th>
                  <th className="py-2.5 px-3 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-medium">
                {bookList.map((book) => {
                  const rate = book.total > 0 ? Math.round((book.completed / book.total) * 100) : 0;
                  return (
                    <tr 
                      key={book.code} 
                      id={`book-row-${book.code}`}
                      className="hover:bg-slate-50/70 transition-colors duration-150 cursor-pointer group"
                      onClick={() => onSelectBook(book.code)}
                    >
                      <td className="py-3 px-3 font-semibold font-mono text-indigo-600 text-sm">
                        {book.code}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">
                        {book.total}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-600">
                        {book.completed}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <span className="font-mono text-slate-500 w-10 text-right">{rate}%</span>
                          <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div 
                              className={`h-2 rounded-full ${rate === 100 ? "bg-emerald-500" : rate > 50 ? "bg-indigo-500" : "bg-amber-400"}`}
                              style={{ width: `${rate}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button 
                          className="inline-flex items-center gap-1 bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 px-2.5 py-1 rounded-md transition-colors font-medium border border-slate-100"
                        >
                          Chi tiết
                          <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
