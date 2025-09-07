import React from 'react';
import { useCart } from '../contexts/CartContext';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

export const Cart: React.FC = () => {
  const { items, removeFromCart, updateQuantity, getTotalPrice, getTotalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-300" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900">Your cart is empty</h2>
          <p className="mt-2 text-gray-500">Start shopping to add items to your cart.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>
            <p className="mt-1 text-sm text-gray-500">
              {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>

          <div className="px-6 py-4">
            <div className="space-y-6">
              {items.map(cartItem => (
                <div
                  key={cartItem.itemId}
                  className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
                >
                  <img
                    src={cartItem.item.image}
                    alt={cartItem.item.name}
                    className="h-20 w-20 object-cover rounded-lg"
                  />
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {cartItem.item.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {cartItem.item.description}
                    </p>
                    <span className="inline-block mt-2 px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full">
                      {cartItem.item.category}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => updateQuantity(cartItem.itemId, cartItem.quantity - 1)}
                      className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      <Minus className="h-4 w-4 text-gray-600" />
                    </button>
                    <span className="mx-3 text-lg font-medium w-8 text-center">
                      {cartItem.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(cartItem.itemId, cartItem.quantity + 1)}
                      className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      <Plus className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      ${(cartItem.item.price * cartItem.quantity).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500">
                      ${cartItem.item.price.toFixed(2)} each
                    </p>
                  </div>

                  <button
                    onClick={() => removeFromCart(cartItem.itemId)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="flex justify-between items-center text-lg">
                  <span className="font-medium text-gray-900">Total Items:</span>
                  <span className="font-semibold">{getTotalItems()}</span>
                </div>
                <div className="flex justify-between items-center text-xl mt-2">
                  <span className="font-bold text-gray-900">Total Price:</span>
                  <span className="font-bold text-blue-600">
                    ${getTotalPrice().toFixed(2)}
                  </span>
                </div>
                
                <button className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg text-lg font-medium hover:bg-blue-700 transition-colors">
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};