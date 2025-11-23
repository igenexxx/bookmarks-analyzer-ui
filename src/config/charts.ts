import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

export const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#1e293b', padding: 12, cornerRadius: 8, displayColors: false }
  },
  scales: {
    y: { grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
    x: { grid: { display: false }, border: { display: false } }
  }
};

export const horizontalOptions = {
  indexAxis: 'y' as const,
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#1e293b' }
  },
  scales: {
    x: { grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
    y: { grid: { display: false }, border: { display: false } }
  }
};

export const foldersChartOptions = {
  indexAxis: 'y' as const,
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#1e293b' }
  },
  scales: {
    x: { grid: { display: true, color: '#f1f5f9' }, border: { display: false } },
    y: { grid: { display: false }, border: { display: false } }
  }
};

export const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'right' as const, labels: { boxWidth: 12, usePointStyle: true } }
  },
  cutout: '60%'
};
