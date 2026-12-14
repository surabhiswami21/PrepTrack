import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from "chart.js";
import { Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
    ArcElement,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

export function PreparationReportChart({ trend = [] }) {
    const labels = trend.length > 0 ? trend.map((t) => t.label) : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const values = trend.length > 0 ? trend.map((t) => t.total) : [0, 0, 0, 0, 0, 0, 0];

    const data = {
        labels,
        datasets: [
            {
                label: "Daily Activity",
                data: values,
                fill: true,
                tension: 0.44,
                borderColor: "#725df7",
                borderWidth: 2.5,
                pointRadius: 3.5,
                pointHoverRadius: 6,
                pointBackgroundColor: "#ffffff",
                pointBorderColor: "#725df7",
                pointBorderWidth: 2.5,
                backgroundColor: (context) => {
                    const { ctx, chartArea } = context.chart;
                    if (!chartArea) return "rgba(114, 93, 247, 0.14)";
                    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                    gradient.addColorStop(0, "rgba(114, 93, 247, 0.24)");
                    gradient.addColorStop(1, "rgba(114, 93, 247, 0.01)");
                    return gradient;
                },
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "index",
            intersect: false,
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: "#181c32",
                titleColor: "#cbd5e1",
                bodyColor: "#ffffff",
                padding: 10,
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    label: (ctx) => `${ctx.parsed.y} items completed`,
                },
            },
        },
        scales: {
            x: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: "#8c93a8", font: { size: 11 } },
            },
            y: {
                beginAtZero: true,
                suggestedMax: Math.max(5, ...values) + 2,
                grid: { color: "rgba(148, 163, 184, 0.14)", drawTicks: false },
                border: { display: false },
                ticks: {
                    color: "#8c93a8",
                    font: { size: 11 },
                    precision: 0,
                },
            },
        },
    };

    return (
        <div className="report-chart-box">
            <Line data={data} options={options} />
        </div>
    );
}

function DsaChart({ easy = 0, medium = 0, hard = 0 }) {
    const total = easy + medium + hard;

    if (total === 0) {
        return (
            <div className="empty-state" style={{ padding: "28px 12px" }}>
                No DSA entries logged yet. Add your first DSA session to see the breakdown.
            </div>
        );
    }

    const data = {
        labels: ["Easy", "Medium", "Hard"],
        datasets: [
            {
                label: "DSA Questions",
                data: [easy, medium, hard],
                backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"],
                borderWidth: 0,
                hoverOffset: 6,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 16,
                    font: { size: 12, weight: "600" },
                },
            },
        },
    };

    return (
        <div style={{ width: "100%", maxWidth: "320px", height: "250px", margin: "0 auto" }}>
            <Doughnut data={data} options={options} />
        </div>
    );
}

export default DsaChart;
