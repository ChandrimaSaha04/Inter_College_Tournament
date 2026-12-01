export default function SearchInput({ placeholder, value, onChange }) {
  return (
    <div className="search-input-wrapper">
      <i className="fa-solid fa-magnifying-glass" />
      <input
        className="form-control"
        type="text"
        placeholder={placeholder}
        value={value || ''}
        onChange={onChange}
      />
    </div>
  );
}
