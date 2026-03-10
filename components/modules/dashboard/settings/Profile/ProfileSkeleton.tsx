

export const ProfileSkeleton = () => {
  return (
    <div className="px-4 lg:px-6 pt-2 lg:pt-6 animate-pulse">
      {/* Header Skeleton */}
      <div className="hidden lg:block h-7 w-24 bg-gray-200 rounded mb-6" />

      <div className="flex flex-col gap-8">
        {/* Profile Image Skeleton */}
        <div className="flex md:flex-row flex-col gap-4">
          <div className="w-20 h-20 rounded-full bg-gray-200 shrink-0" />
          <div className="flex flex-col gap-2 pt-2 w-full max-w-[300px]">
            <div className="h-4 w-3/4 bg-gray-100 rounded" />
            <div className="h-4 w-1/2 bg-gray-100 rounded" />
          </div>
        </div>

        {/* Form Fields Skeleton */}
        <div className="flex flex-col gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-4 w-32 bg-gray-100 rounded" />
              <div className="h-10 w-full lg:w-[560px] xl:w-[600px] bg-gray-50 border border-gray-100 rounded-lg" />
            </div>
          ))}

          {/* Editor Skeleton */}
          <div className="flex flex-col gap-2">
            <div className="h-4 w-32 bg-gray-100 rounded" />
            <div className="w-full lg:w-[560px] xl:w-[600px] h-56 bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="h-12 border-b border-gray-200 bg-gray-50 flex items-center px-4 gap-4">
                    {[1,2,3,4,5].map(j => <div key={j} className="h-6 w-6 bg-gray-200 rounded" />)}
                </div>
                <div className="p-4 flex flex-col gap-3">
                    <div className="h-3 w-full bg-gray-100 rounded" />
                    <div className="h-3 w-5/6 bg-gray-100 rounded" />
                    <div className="h-3 w-4/6 bg-gray-100 rounded" />
                </div>
            </div>
          </div>
        </div>

        {/* Buttons Skeleton */}
        <div className="flex items-center justify-between w-full lg:max-w-[600px] h-10 mt-2">
          <div className="h-10 w-24 bg-gray-100 rounded-lg" />
          <div className="h-10 w-32 bg-blue-100 rounded-lg" />
        </div>
      </div>
    </div>
  );
};

export default ProfileSkeleton;
