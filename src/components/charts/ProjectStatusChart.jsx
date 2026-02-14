import { memo } from "react";

const COLORS = ["#10B981", "#3B82F6", "#6B7280"];

const ChartContent = memo(({ data }) => {
    // Calculate total for percentages
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    if (total === 0) return null;
    
    let cumulativePercentage = 0;
    
    return (
        <div className="relative w-64 h-64 mx-auto">
            <div className="relative w-full h-full rounded-full overflow-hidden">
                {data.map((item, index) => {
                    const percentage = (item.value / total) * 100;
                    const startAngle = (cumulativePercentage / 100) * 360;
                    const endAngle = ((cumulativePercentage + percentage) / 100) * 360;
                    const largeArcFlag = percentage > 50 ? 1 : 0;
                    
                    // Calculate the path for this segment
                    const x1 = 50 + 50 * Math.cos((startAngle - 90) * Math.PI / 180);
                    const y1 = 50 + 50 * Math.sin((startAngle - 90) * Math.PI / 180);
                    const x2 = 50 + 50 * Math.cos((endAngle - 90) * Math.PI / 180);
                    const y2 = 50 + 50 * Math.sin((endAngle - 90) * Math.PI / 180);
                    
                    const pathData = [
                        `M 50,50`,
                        `L ${x1},${y1}`,
                        `A 50,50 0 ${largeArcFlag} 1 ${x2},${y2}`,
                        `Z`
                    ].join(' ');
                    
                    cumulativePercentage += percentage;
                    
                    return (
                        <div key={index} className="absolute inset-0">
                            <svg className="w-full h-full" viewBox="0 0 100 100">
                                <path
                                    d={pathData}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            </svg>
                        </div>
                    );
                })}
            </div>
            
            {/* Center label */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-2xl font-bold text-gray-800">{total}</div>
                    <div className="text-sm text-gray-600">Total Projects</div>
                </div>
            </div>
        </div>
    );
});

export const ProjectStatusChart = ({ data }) => {
    // Filter out zero values to avoid empty segments
    const filteredData = data.filter(item => item.value > 0);
    
    if (filteredData.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-6 text-center">
                <p className="text-gray-500">No project data available</p>
            </div>
        );
    }
    
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Status Distribution</h3>
            <div className="h-80">
                <ChartContent data={filteredData} />
            </div>
        </div>
    );
};