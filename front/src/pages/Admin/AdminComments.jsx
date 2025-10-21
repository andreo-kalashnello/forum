import { CommentsIcon } from '../../components/common/Icons';

const AdminComments = () => {
  return (
    <div className="admin-comments">
      <h1 className='admin-header-info'>
        <CommentsIcon size={28} />
        <span>Manage Comments</span>
      </h1>
      <p>Comment management - View comments on individual posts</p>
      <a href="/" className="btn btn-primary">Go to Posts</a>
    </div>
  );
};

export default AdminComments;
