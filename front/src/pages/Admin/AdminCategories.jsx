import { CategoriesIcon } from '../../components/common/Icons';

const AdminCategories = () => {
  return (
    <div className="admin-categories">
      <h1 className='admin-header-info'>
        <CategoriesIcon size={28} />
        <span>Manage Categories</span>
      </h1>
      <p>Category management - use the Categories page to create/edit/delete categories</p>
      <a href="/categories" className="btn btn-primary">Go to Categories Page</a>
    </div>
  );
};

export default AdminCategories;
