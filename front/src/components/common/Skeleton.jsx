import './Skeleton.css';

const Skeleton = ({ variant = 'text', width, height, count = 1 }) => {
  const getClassName = () => {
    let className = 'skeleton';
    if (variant) className += ` skeleton-${variant}`;
    return className;
  };

  const style = {
    width: width || '100%',
    height: height,
  };

  if (count === 1) {
    return <div className={getClassName()} style={style} />;
  }

  return (
    <div className="skeleton-group">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={getClassName()} style={style} />
      ))}
    </div>
  );
};

export const PostCardSkeleton = () => (
  <div className="post-card-skeleton">
    <div className="skeleton-stats">
      <Skeleton variant="circle" width="60px" height="60px" />
      <Skeleton variant="circle" width="60px" height="60px" />
    </div>
    <div className="skeleton-content">
      <Skeleton variant="title" height="24px" width="70%" />
      <Skeleton variant="text" count={3} />
      <div className="skeleton-meta">
        <Skeleton variant="text" width="150px" />
        <Skeleton variant="text" width="100px" />
      </div>
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="profile-skeleton">
    <Skeleton variant="avatar" width="150px" height="150px" />
    <div className="profile-info-skeleton">
      <Skeleton variant="title" height="32px" width="200px" />
      <Skeleton variant="text" count={2} />
      <div className="skeleton-stats-row">
        <Skeleton variant="text" width="80px" />
        <Skeleton variant="text" width="80px" />
        <Skeleton variant="text" width="80px" />
      </div>
    </div>
  </div>
);

export default Skeleton;
