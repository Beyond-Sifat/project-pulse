import { memo } from "react";

const COLORS = {
    high: "#EF4444",
    medium: "#F59E0B",
    low: "#10B981"
};

const ChartContent = memo(({ data }) => {
    // Find maximum value for scaling
    const maxValue = Math.max(...data.map(item => item.value), 1);
    
    return (
        <div className="space-y-4">
            {data.map((item, index) => {
                const percentage = (item.value / maxValue) * 100;
                const color = COLORS[item.name.toLowerCase()] || "#6B7280";
                
                return (
                    <div key={index} className="flex items-center">
                        <div className="w-24 text-sm font-medium text-gray-700">
                            {item.name}
                        </div>
                        <div className="flex-1 ml-4">
                            <div className="flex items-center">
                                <div 
                                    className="h-6 rounded-md transition-all duration-300"
                                    style={{
                                        width: `${percentage}%`,
                                        backgroundColor: color,
                                        minWidth: '20px'
                                    }}
                                />
                                <span className="ml-2 text-sm text-gray-600 min-w-[20px]">
                                    {item.value}
                                </span>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
});

export const PriorityChart = ({ data }) => {
    // Filter out zero values
    const filteredData = data.filter(item => item.value > 0);
    
    if (filteredData.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-6 text-center">
                <p className="text-gray-500">No priority data available</p>
            </div>
        );
    }
    
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Projects by Priority</h3>
            <div className="h-80">
                <ChartContent data={filteredData} />
            </div>
        </div>
    );
};