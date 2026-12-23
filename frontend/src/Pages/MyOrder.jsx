
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserOrders } from "../redux/slices/orderSlice";

const MyOrder = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        orders = [],
        loading,
        error,
    } = useSelector((state) => state.orders || {});

    useEffect(() => {
        dispatch(fetchUserOrders());
    }, [dispatch]);

    const handleRowClick = (id) => {
        navigate(`/order/${id}`);
    };

    if (loading) {
        return (
            <div className="text-center py-10">
                <p>Loading orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-10 text-red-500">
                <p>Error: {error}</p>

                <button
                    onClick={() => dispatch(fetchUserOrders())}
                    className="mt-4 px-4 py-2 bg-black text-white rounded"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6">

            <h2 className="text-xl sm:text-2xl font-bold mb-6">
                My Orders
            </h2>

            <div className="relative shadow-md sm:rounded-lg overflow-x-auto">

                <table className="min-w-full text-left text-gray-500">

                    <thead className="bg-gray-100 text-xs uppercase text-gray-700">
                        <tr>
                            <th className="py-3 px-4">Image</th>
                            <th className="py-3 px-4">Order ID</th>
                            <th className="py-3 px-4">Created</th>
                            <th className="py-3 px-4">Shipping Address</th>
                            <th className="py-3 px-4">Items</th>
                            <th className="py-3 px-4">Price</th>
                            <th className="py-3 px-4">Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {orders.length > 0 ? (

                            orders.map((order) => {

                                const firstItem = order.orderItems?.[0];

                                return (
                                    <tr
                                        key={order._id}
                                        onClick={() =>
                                            handleRowClick(order._id)
                                        }
                                        className="border-b hover:bg-gray-50 cursor-pointer"
                                    >

                                        <td className="py-3 px-4">
                                            {firstItem?.image ? (
                                                <img
                                                    src={firstItem.image}
                                                    alt={firstItem.name || "Product"}
                                                    className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 bg-gray-200 rounded-lg" />
                                            )}
                                        </td>

                                        <td className="py-3 px-4 font-medium text-gray-900 whitespace-nowrap">
                                            #{order._id}
                                        </td>

                                        <td className="py-3 px-4 whitespace-nowrap">
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString()
                                                : "N/A"}
                                        </td>

                                        <td className="py-3 px-4">
                                            {order.shippingAddress
                                                ? `${order.shippingAddress.city}, ${order.shippingAddress.country}`
                                                : "N/A"}
                                        </td>

                                        <td className="py-3 px-4">
                                            {order.orderItems?.length || 0}
                                        </td>

                                        <td className="py-3 px-4 whitespace-nowrap">
                                            ₹{order.totalPrice}
                                        </td>

                                        <td className="py-3 px-4">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs sm:text-sm font-medium ${
                                                    order.isPaid
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {order.isPaid ? "Paid" : "Pending"}
                                            </span>
                                        </td>

                                    </tr>
                                );
                            })

                        ) : (

                            <tr>
                                <td
                                    colSpan={7}
                                    className="py-8 px-4 text-center text-gray-500"
                                >
                                    You have no orders.
                                </td>
                            </tr>

                        )}
                    </tbody>

                </table>
            </div>
        </div>
    );
};

export default MyOrder;
