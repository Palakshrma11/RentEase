import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api.js";

function ProductManagement() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editId, setEditId] = useState(null);

  const emptyForm = {
    name: "",
    category: "Furniture",
    price: "",
    deposit: "",
    image: "",
    description: "",
    available: true,
  };

  const [form, setForm] = useState(emptyForm);

  // AUTHENTICATION
  const getAuthConfig = () => {
    const token = localStorage.getItem("renteaseToken");

    if (!token) {
      alert("Your session has expired. Please login again.");
      navigate("/login");
      return null;
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // FETCH PRODUCTS
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      const response = await API.get("/products");

      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Fetch Products Error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // HANDLE FORM INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPLOAD IMAGE TO CLOUDINARY
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const authConfig = getAuthConfig();

    if (!authConfig) {
      e.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", file);

      const response = await API.post(
        "/upload/image",
        formData,
        authConfig
      );

      if (response.data.success) {
        setForm((prev) => ({
          ...prev,
          image: response.data.imageUrl,
        }));

        alert("Image uploaded to Cloudinary successfully!");
      }
    } catch (error) {
      console.error("Image Upload Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      if (error.response?.status === 403) {
        alert("Only admins can upload images.");
        return;
      }

      alert(
        error.response?.data?.message ||
          "Image upload failed. Please try again."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const authConfig = getAuthConfig();

    if (!authConfig) return;

    if (uploading) {
      alert("Please wait until the image upload finishes.");
      return;
    }

    const productData = {
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      monthlyRent: Number(form.price),
      securityDeposit: Number(form.deposit),
      image: form.image.trim(),
      isAvailable: form.available,
    };

    if (
      !productData.name ||
      !productData.description ||
      productData.monthlyRent <= 0 ||
      productData.securityDeposit < 0
    ) {
      alert("Please enter valid product details.");
      return;
    }

    try {
      setSaving(true);

      if (editId) {
        await API.put(
          `/products/${editId}`,
          productData,
          authConfig
        );

        alert("Product updated successfully!");
      } else {
        await API.post(
          "/products/add",
          productData,
          authConfig
        );

        alert("Product added successfully!");
      }

      setForm(emptyForm);
      setEditId(null);

      await fetchProducts();
    } catch (error) {
      console.error("Save Product Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("renteaseToken");
        localStorage.removeItem("renteaseCurrentUser");
        navigate("/login");
        return;
      }

      if (error.response?.status === 403) {
        alert("Access denied. Admin permission required.");
        return;
      }

      alert(
        error.response?.data?.message ||
          "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // EDIT PRODUCT
  const editProduct = (product) => {
    setForm({
      name: product.name || "",
      category: product.category || "Furniture",
      price: product.monthlyRent ?? "",
      deposit: product.securityDeposit ?? "",
      image: product.image || "",
      description: product.description || "",
      available: product.isAvailable ?? true,
    });

    setEditId(product._id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE PRODUCT
  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    const authConfig = getAuthConfig();

    if (!authConfig) return;

    try {
      await API.delete(`/products/${id}`, authConfig);

      alert("Product deleted successfully!");

      await fetchProducts();
    } catch (error) {
      console.error("Delete Product Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      if (error.response?.status === 403) {
        alert("Admin permission required.");
        return;
      }

      alert(
        error.response?.data?.message ||
          "Unable to delete product."
      );
    }
  };

  // CHANGE PRODUCT AVAILABILITY
  const toggleAvailability = async (id) => {
    const authConfig = getAuthConfig();

    if (!authConfig) return;

    try {
      await API.patch(
        `/products/${id}/availability`,
        {},
        authConfig
      );

      alert("Product availability updated!");

      await fetchProducts();
    } catch (error) {
      console.error("Availability Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      alert(
        error.response?.data?.message ||
          "Unable to update availability."
      );
    }
  };

  // CANCEL EDIT
  const cancelEdit = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  return (
    <div className="product-management">
      <h1>Product Management</h1>

      <p>
        Manage your furniture and appliances inventory.
      </p>

      {/* PRODUCT FORM */}

      <form
        className="product-form"
        onSubmit={handleSubmit}
      >
        <h2>
          {editId ? "Edit Product" : "Add New Product"}
        </h2>

        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option value="Furniture">Furniture</option>
          <option value="Appliances">Appliances</option>
        </select>

        <input
          type="number"
          name="price"
          placeholder="Monthly Rent"
          min="1"
          value={form.price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="deposit"
          placeholder="Security Deposit"
          min="0"
          value={form.deposit}
          onChange={handleChange}
          required
        />

        {/* CLOUDINARY IMAGE UPLOAD */}

        <label>
          Upload Product Image
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          disabled={uploading}
        />

        {uploading && (
          <p>Uploading image to Cloudinary...</p>
        )}

        {form.image && (
          <div className="image-preview">
            <p>Image Preview:</p>

            <img
              src={form.image}
              alt="Product Preview"
              style={{
                width: "180px",
                height: "130px",
                objectFit: "cover",
                borderRadius: "10px",
              }}
            />
          </div>
        )}

        <textarea
          name="description"
          placeholder="Product Description"
          value={form.description}
          onChange={handleChange}
          required
        />

        <label className="availability-checkbox">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                available: e.target.checked,
              }))
            }
          />

          Available for Rent
        </label>

        <button
          type="submit"
          disabled={saving || uploading}
        >
          {saving
            ? "Saving..."
            : editId
              ? "Update Product"
              : "Add Product"}
        </button>

        {editId && (
          <button
            type="button"
            onClick={cancelEdit}
          >
            Cancel
          </button>
        )}
      </form>

      {/* INVENTORY */}

      <h2 className="inventory-heading">
        Available Inventory
      </h2>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="inventory-grid">
          {products.map((product) => (
            <div
              className="inventory-card"
              key={product._id}
            >
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                />
              )}

              <div className="inventory-info">
                <h3>{product.name}</h3>

                <p>
                  Category: {product.category}
                </p>

                <p>
                  Monthly Rent: ₹{product.monthlyRent}
                </p>

                <p>
                  Deposit: ₹{product.securityDeposit}
                </p>

                <p
                  className={
                    product.isAvailable
                      ? "available"
                      : "unavailable"
                  }
                >
                  {product.isAvailable
                    ? "Available"
                    : "Not Available"}
                </p>

                <button
                  type="button"
                  onClick={() => editProduct(product)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => deleteProduct(product._id)}
                >
                  Delete
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleAvailability(product._id)
                  }
                >
                  Change Availability
                </button>
              </div>
            </div>
          ))}

          {products.length === 0 && (
            <p>No products found.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ProductManagement;