const VideoCardSkeleton = () => {
    return (
        <div className="bg-surface rounded-xl overflow-hidden border border-white/5 shadow-sm animate-pulse">
            {/* Thumbnail Skeleton */}
            <div className="h-48 bg-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 translate-x-[-150%] animate-shimmer"></div>
            </div>

            <div className="p-5 space-y-4">
                {/* Title Skeleton */}
                <div className="h-5 bg-slate-800 rounded w-3/4"></div>

                {/* Status Badge Skeleton */}
                <div className="flex justify-between items-center">
                    <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                    <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                </div>

                {/* Button Skeleton */}
                <div className="h-10 bg-slate-800 rounded-lg w-full"></div>
            </div>
        </div>
    );
};

export default VideoCardSkeleton;
