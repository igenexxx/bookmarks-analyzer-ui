import { useState } from 'react';
import {
  Hash,
  Clock,
  Grid,
  Globe,
  Folder,
  BarChartHorizontal,
  List,
  Activity,
  Sun,
  Calendar
} from 'lucide-react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { StatCard } from '../components/StatCard.tsx';
import { HostsModal } from '../components/HostsModal.tsx';
import { useData } from '../context/DataContext.tsx';
import {
  foldersChartOptions,
  horizontalOptions,
  doughnutOptions,
  commonOptions
} from '../config/charts.ts';

export const InfographicsView = () => {
  const { analytics, totalCount, selectedHost, setSelectedHost, setSelectedTld, selectedTld } = useData();
  const [showHostsModal, setShowHostsModal] = useState(false);

  if (!analytics) return null;

  const handleTldClick = (_: any, elements: any[]) => {
    if (!elements.length) return;
    const index = elements[0].index;
    const tld = analytics.tlds.labels[index];
    setSelectedTld(tld === selectedTld ? null : tld);
  };

  const handleHostClick = (_: any, elements: any[]) => {
    if (!elements.length) return;
    const index = elements[0].index;
    const host = analytics.hosts.labels[index];
    setSelectedHost(host === selectedHost ? null : host);
  };

  // Need to clone options to attach handlers
  const currentDoughnutOptions = { ...doughnutOptions, onClick: handleTldClick };
  const currentHorizontalOptions = { ...horizontalOptions, onClick: handleHostClick };

  return (
    <div className="space-y-6 animate-fadeIn">

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Hash} label="Выбрано" value={analytics.total} subValue={`из ${totalCount}`} color="bg-blue-500" />
        <StatCard icon={Clock} label="Активный Период" value={analytics.years.labels.length ? analytics.years.labels.length + ' лет' : '-'} subValue={analytics.firstDate ? `${analytics.firstDate.getFullYear()} - ${analytics.lastDate?.getFullYear()}` : '-'} color="bg-emerald-500" />
        <StatCard icon={Grid} label="Доменов" value={analytics.allHosts.length} color="bg-indigo-500" />
        <StatCard icon={Globe} label="Топ Зона" value={analytics.tlds.labels[0] || '-'} color="bg-purple-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart: Top Folders */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Folder className="w-5 h-5 text-blue-500" /> Топ Папок
          </h3>
          <div className="h-[400px]">
            <Bar
              data={{
                labels: analytics.folders.labels,
                datasets: [{
                  label: 'Закладок',
                  data: analytics.folders.data,
                  backgroundColor: '#3b82f6',
                  borderRadius: 4,
                  barThickness: 16
                }]
              }}
              options={foldersChartOptions}
            />
          </div>
        </div>

        {/* Chart: Top Hosts (Horizontal Bar) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <BarChartHorizontal className="w-5 h-5 text-emerald-600" /> Топ Источников
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setShowHostsModal(true)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 transition-colors flex items-center gap-1 font-medium"
              >
                <List className="w-3 h-3" />
                Показать все ({analytics.allHosts.length})
              </button>
            </div>
          </div>
          <div className="h-[400px]">
            <Bar
              data={{
                labels: analytics.hosts.labels,
                datasets: [{
                  label: 'Закладок',
                  data: analytics.hosts.data,
                  backgroundColor: analytics.hosts.labels.map(h => h === selectedHost ? '#059669' : '#34d399'),
                  borderRadius: 4,
                  barThickness: 16
                }]
              }}
              options={currentHorizontalOptions}
            />
          </div>
        </div>

        {/* Chart: TLD Distribution (Doughnut) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1 flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Globe className="w-5 h-5 text-purple-500" /> Зоны Интернета
            </h3>
            <span className="text-[10px] bg-purple-50 text-purple-600 px-2 py-1 rounded-full border border-purple-100">
              Кликни для фильтра
            </span>
          </div>
          <div className="flex-grow flex items-center justify-center relative">
            <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
               <span className="text-3xl font-bold text-slate-700">{analytics.tlds.labels.length}</span>
               <span className="text-xs text-slate-400">Зон</span>
            </div>
            <Doughnut
              data={{
                labels: analytics.tlds.labels,
                datasets: [{
                  data: analytics.tlds.data,
                  backgroundColor: [
                    '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', // Purples
                    '#f472b6', '#fb7185', '#fda4af', // Pinks
                    '#94a3b8', '#cbd5e1' // Greys
                  ],
                  borderWidth: 2,
                  borderColor: '#ffffff',
                  hoverOffset: 4
                }]
              }}
              options={currentDoughnutOptions}
            />
          </div>
        </div>

        {/* Chart: Activity by Year */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-500" /> Динамика Сохранений
          </h3>
          <div className="h-64">
            <Line
              data={{
                labels: analytics.years.labels,
                datasets: [{
                  label: 'Закладок',
                  data: analytics.years.data,
                  borderColor: '#6366f1',
                  backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
                    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
                    return gradient;
                  },
                  fill: true,
                  tension: 0.4,
                  pointRadius: 4,
                  pointBackgroundColor: '#fff',
                  pointBorderColor: '#6366f1',
                  pointBorderWidth: 2
                }]
              }}
              options={commonOptions}
            />
          </div>
        </div>

        {/* Chart: Hourly Rhythm */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
           <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Sun className="w-5 h-5 text-orange-500" /> Ритм Суток
            </h3>
          <div className="h-48">
            <Bar
              data={{
                labels: analytics.hours.labels,
                datasets: [{
                  label: 'Активность',
                  data: analytics.hours.data,
                  backgroundColor: analytics.hours.labels.map((_, i) =>
                    (i >= 9 && i <= 18) ? '#fb923c' : '#818cf8'
                  ),
                  borderRadius: 3
                }]
              }}
              options={commonOptions}
            />
          </div>
        </div>

        {/* Chart: Days of Week */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-1">
           <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-500" /> Дни Недели
            </h3>
          <div className="h-48">
            <Bar
              data={{
                labels: analytics.weekDays.labels,
                datasets: [{
                  label: 'Активность',
                  data: analytics.weekDays.data,
                  backgroundColor: analytics.weekDays.labels.map((_, i) =>
                    (i >= 5) ? '#10b981' : '#94a3b8'
                  ),
                  borderRadius: 3
                }]
              }}
              options={commonOptions}
            />
          </div>
        </div>
      </div>

      <HostsModal
        isOpen={showHostsModal}
        onClose={() => setShowHostsModal(false)}
        hosts={analytics.allHosts}
        onSelectHost={setSelectedHost}
        selectedHost={selectedHost}
      />
    </div>
  );
};
