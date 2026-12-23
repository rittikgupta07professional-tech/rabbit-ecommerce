import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";

import {
  fetchProductDetails,
  updateProduct,
} from "../../redux/slices/productSlice";

const getToken = () => {
  let token = localStorage.getItem("userToken");

  if (!token) return "";

  try {
    token = JSON.parse(token);
  } catch {
    // Token is already a string.
  }

  return String(token).replace(/^["']|["']$/g, "").trim();
};

const EditProductPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { selectedProduct, loading, updating, error } = useSelector(
    (state) => state.products
  );

  const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: 0,
    countInStock: 0,
    sku: "",
    category: "",
    brand: "",
    sizes: [],
    colors: [],
    collections: "",
    material: "",
    gender: "",
    images: [],
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchProductDetails(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (selectedProduct?._id === id) {
      setProductData({
        name: selectedProduct.name || "",
        description: selectedProduct.description || "",
        price: selectedProduct.price ?? 0,
        countInStock: selectedProduct.countInStock ?? 0,
        sku: selectedProduct.sku || "",
        category: selectedProduct.category || "",
        brand: selectedProduct.brand || "",
        sizes: selectedProduct.sizes || [],
        colors: selectedProduct.colors || [],
        collections: selectedProduct.collections || "",
        material: selectedProduct.material || "",
        gender: selectedProduct.gender || "",
        images: selectedProduct.images || [],
      });
    }
  }, [selectedProduct, id]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    setProductData((prev) => ({
      ...prev,
      [name]:
        type === "number"
          ? Number(value)
          : value,
    }));
  };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const token = getToken();

    if (!token) {
      toast.error("Please login again.");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);

      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const imageUrl = data.imageUrl || data.url;

      if (!imageUrl) {
        throw new Error("Image URL was not returned by the server.");
      }

      setProductData((prev) => ({
        ...prev,
        images: [
          ...prev.images,
          {
            url: imageUrl,
            altText: "",
          },
        ],
      }));

      toast.success("Image uploaded successfully");
    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Image upload failed"
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (index) => {
    setProductData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleImageAltText = (index, value) => {
    setProductData((prev) => ({
      ...prev,
      images: prev.images.map((image, i) =>
        i === index
          ? { ...image, altText: value }
          : image
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!id) {
      toast.error("Product ID is missing.");
      return;
    }

    try {
      setSaving(true);

      await dispatch(
        updateProduct({
          id,
          productData: {
            ...productData,
            price: Number(productData.price),
            countInStock: Number(productData.countInStock),
          },
        })
      ).unwrap();

      toast.success("Product updated successfully");
      navigate("/admin/products");
    } catch (error) {
      console.error(error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Failed to update product"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading && selectedProduct?._id !== id) {
    return <p className="text-center mt-10">Loading product...</p>;
  }

  if (error && selectedProduct?._id !== id) {
    return (
      <p className="text-center mt-10 text-red-500">
        Error: {error}
      </p>
    );
  }

  if (!selectedProduct || selectedProduct._id !== id) {
    return (
      <p className="text-center mt-10">
        Product not found.
      </p>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 shadow-md rounded-md">
      <h2 className="text-3xl font-bold mb-6">
        Edit Product
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Product Name
          </label>
          <input
            type="text"
            name="name"
            value={productData.name}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={productData.description}
            onChange={handleChange}
            rows={4}
            className="w-full border border-gray-300 rounded-md p-2"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Price
          </label>
          <input
            type="number"
            name="price"
            min="0"
            value={productData.price}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Count in Stock
          </label>
          <input
            type="number"
            name="countInStock"
            min="0"
            value={productData.countInStock}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            SKU
          </label>
          <input
            type="text"
            name="sku"
            value={productData.sku}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Category
          </label>
          <input
            type="text"
            name="category"
            value={productData.category}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Brand
          </label>
          <input
            type="text"
            name="brand"
            value={productData.brand}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Sizes (comma-separated)
          </label>
          <input
            type="text"
            value={productData.sizes.join(", ")}
            onChange={(e) =>
              setProductData((prev) => ({
                ...prev,
                sizes: e.target.value
                  .split(",")
                  .map((size) => size.trim())
                  .filter(Boolean),
              }))
            }
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Colors (comma-separated)
          </label>
          <input
            type="text"
            value={productData.colors.join(", ")}
            onChange={(e) =>
              setProductData((prev) => ({
                ...prev,
                colors: e.target.value
                  .split(",")
                  .map((color) => color.trim())
                  .filter(Boolean),
              }))
            }
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Collection
          </label>
          <input
            type="text"
            name="collections"
            value={productData.collections}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Material
          </label>
          <input
            type="text"
            name="material"
            value={productData.material}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
          />
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Gender
          </label>
          <select
            name="gender"
            value={productData.gender}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2"
          >
            <option value="">Select Gender</option>
            <option value="Men">Men</option>
            <option value="Women">Women</option>
            <option value="Unisex">Unisex</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block font-semibold mb-2">
            Upload Images
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImage}
            disabled={uploading}
          />

          {uploading && (
            <p className="text-blue-500 mt-2">
              Uploading image...
            </p>
          )}

          <div className="flex flex-wrap gap-4 mt-4">
            {productData.images.map((image, index) => (
              <div
                key={image._id || image.url || index}
                className="relative border rounded-md p-2"
              >
                {image.url && (
                  <img
                    src={image.url}
                    alt={image.altText || "Product Image"}
                    className="w-24 h-24 object-cover rounded-md shadow-md"
                  />
                )}

                <input
                  type="text"
                  placeholder="Image alt text"
                  value={image.altText || ""}
                  onChange={(e) =>
                    handleImageAltText(index, e.target.value)
                  }
                  className="w-24 mt-2 border rounded p-1 text-xs"
                />

                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || updating || uploading}
          className="w-full bg-green-500 text-white py-3 rounded-md hover:bg-green-600 disabled:bg-gray-400"
        >
          {saving || updating ? "Updating..." : "Update Product"}
        </button>
      </form>
    </div>
  );
};

export default EditProductPage;