import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';

const GroceryItems = () => {
  // Empty grocery items array
  const groceryItems = [];

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Fresh Groceries</h2>
          <Link to="/products" className="text-orange-500 hover:text-orange-600 flex items-center">
            Show Less
          </Link>
        </div>
        <p className="text-gray-600 mb-6">Browse our selection of fresh fruits, vegetables and dairy products</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {groceryItems.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-48 object-cover"
                />
              </div>
              
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-medium">{item.name}</h3>
                  <div className="flex items-center bg-orange-50 px-2 py-1 rounded">
                    <span className="text-orange-500 font-medium mr-1">{item.rating}</span>
                    <Star className="h-3 w-3 fill-orange-500 text-orange-500" />
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 mb-2">{item.store}</p>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">{item.delivery}</span>
                  <span className="text-orange-500 font-bold">₹{item.price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GroceryItems;