export const LoadingSkeleton = ({ type = "card", count = 1 }) => {
    const skeletons = Array.from({ length: count }, (_, i) => i);
    
    if (type === "card") {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {skeletons.map((index) => (
                    <div key={index} className="bg-white rounded-lg shadow p-6 animate-pulse">
                        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
                        <div className="flex justify-between items-center">
                            <div className="h-6 bg-gray-200 rounded w-20"></div>
                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                        </div>
                    </div>
                ))}
            </div>
        );
    }
    
    if (type === "list") {
        return (
            <div className="space-y-4">
                {skeletons.map((index) => (
                    <div key={index} className="bg-white rounded-lg shadow p-4 animate-pulse">
                        <div className="flex items-center justify-between">
                            <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                            <div className="h-6 bg-gray-200 rounded w-20"></div>
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-full mt-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-4/5 mt-2"></div>
                    </div>
                ))}
            </div>
        );
    }
    
    if (type === "table") {
        return (
            <div className="bg-white rounded-lg shadow overflow-hidden animate-pulse">
                <div className="h-12 bg-gray-200"></div>
                {skeletons.map((index) => (
                    <div key={index} className="h-16 bg-gray-100 border-b border-gray-200"></div>
                ))}
            </div>
        );
    }
    
    return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
    );
};