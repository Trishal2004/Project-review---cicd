import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Star, Plus, ShoppingCart } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { SiteHeader } from '../App';

// Backend API URL
const API_URL = 'http://localhost:8080/api';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  
  // Load cart from localStorage on component mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      setCartItems(parsedCart);

      // Calculate total
      const total = parsedCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      setCartTotal(total);
    }
  }, []);

  // Save cart to localStorage whenever it changes (keep storage in sync even when empty)
  useEffect(() => {
    if (cartItems.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('cart');
    }

    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCartTotal(total);
  }, [cartItems]);

  // Function to add item to cart
  const addToCart = (item) => {
    // Check if user is logged in
    const userName = localStorage.getItem('userName');
    if (!userName) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    // Determine the store information for the item being added (prefer item's own values)
    const itemStoreId = item.storeId ?? product?.storeId;
    const itemStoreName = item.storeName ?? product?.storeName;
    const itemStoreImage = item.storeImage ?? product?.storeImage;

    // If cart has items from a different store, confirm clearing the cart
    if (cartItems.length > 0 && cartItems[0].storeId !== itemStoreId) {
      const confirmed = window.confirm('Your cart contains items from a different store. Would you like to clear your cart and add this item?');
      if (!confirmed) return;
      setCartItems([]);
    }

    const existingItemIndex = cartItems.findIndex(cartItem => cartItem.id === item.id);

    if (existingItemIndex !== -1) {
      // Update quantity if item exists
      const updatedCartItems = cartItems.map((ci, idx) => idx === existingItemIndex ? {...ci, quantity: ci.quantity + 1} : ci);
      setCartItems(updatedCartItems);
    } else {
      // Add new item to cart
      setCartItems([...cartItems, {
        ...item,
        quantity: 1,
        // Attach the correct store-level attributes (prefer item's own values)
        storeId: itemStoreId,
        storeName: itemStoreName,
        storeImage: itemStoreImage,
        // Keep compatibility across components -- also set restaurant* fields
        restaurantId: item.restaurantId ?? itemStoreId,
        restaurantName: item.restaurantName ?? itemStoreName,
        restaurantImage: item.restaurantImage ?? itemStoreImage
      }]);
    }

    // Show notification (same both for new add & quantity update)
    toast.success(`${item.name} added to cart!`);
  };
  
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch product details
        const productResponse = await axios.get(`${API_URL}/products/${id}`);
        setProduct(productResponse.data);
        
        // Fetch related products
        const relatedResponse = await axios.get(`${API_URL}/products/related/${id}`);
        setRelatedProducts(relatedResponse.data);
      } catch (err) {
        console.error("Error fetching product details:", err);
        setError("Failed to load product details. Please try again later.");
        toast.error("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchProductDetails();
    }
  }, [id]);
  
  
  // Function to navigate to cart
  const goToCart = () => {
    if (cartItems.length === 0) {
      toast.info('Your cart is empty');
      return;
    }
    navigate('/cart');
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 pb-12">
        <SiteHeader />
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 pb-12">
        <SiteHeader />
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🍽️</span>
            </div>
            <h3 className="text-xl font-medium mb-2">Product not found</h3>
            <p className="text-gray-500 mb-4">{error || "The product you're looking for doesn't exist or has been removed."}</p>
            <button 
              onClick={() => navigate('/products')}
              className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
            >
              Go to Products
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-12">
      <SiteHeader />
      
      {/* Product Header */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4">
          <div className="py-4">
            <div className="flex justify-between items-center mb-4">
              <button 
                onClick={() => navigate(-1)}
                className="flex items-center text-gray-600 hover:text-orange-500"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back
              </button>
              
              <button 
                onClick={goToCart}
                className="relative flex items-center text-gray-600 hover:text-orange-500 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-full transition-colors"
              >
                <ShoppingCart className="h-5 w-5 mr-1" />
                <span>Cart</span>
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItems.reduce((total, item) => total + item.quantity, 0)}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Product Details */}
      <div className="container mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Image */}
            <div className="relative">
              <img 
                src={product.imageUrl || product.image || "/placeholder.svg"} 
                alt={product.name}
                className="w-full h-96 object-cover"
              />
              {product.isVeg && (
                <div className="absolute top-4 right-4 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  Vegetarian
                </div>
              )}
            </div>
            
            {/* Product Info */}
            <div className="p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              
              <div className="flex items-center mb-4">
                <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium mr-3">
                  {product.rating || 4.5} <Star className="inline h-4 w-4 fill-current" />
                </div>
                <span className="text-gray-500 text-sm">{product.reviewCount || 0} reviews</span>
              </div>
              
              <div className="text-3xl font-bold text-orange-600 mb-4">
                ₹{product.price?.toFixed(2) || '0.00'}
                {product.unit && <span className="text-lg text-gray-500 font-normal"> / {product.unit}</span>}
              </div>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                {product.description || 'Fresh, high-quality product delivered to your doorstep.'}
              </p>
              
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {product.tags.map((tag, index) => (
                    <span key={index} className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-600">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>Delivery: {product.deliveryTime || '30-45'} mins</span>
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>{product.storeName || 'Local Store'}</span>
                </div>
              </div>
              
              <button 
                onClick={() => addToCart(product)}
                className="w-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white py-3 px-6 rounded-lg font-medium text-lg transition-all duration-300 hover:shadow-lg flex items-center justify-center"
                disabled={!product.isAvailable}
              >
                <Plus className="h-5 w-5 mr-2" />
                Add to Cart
              </button>
              
              {!product.isAvailable && (
                <p className="text-red-500 text-sm mt-2 text-center">Currently out of stock</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold">{item.name}</h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                      </div>
                      {item.isVeg && (
                        <div className="h-5 w-5 border border-green-500 flex items-center justify-center rounded-sm">
                          <div className="h-3 w-3 rounded-full bg-green-500"></div>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-lg">₹{item.price?.toFixed(2) || '0.00'}</span>
                      <button 
                        className="bg-orange-500 text-white px-3 py-1 rounded-lg text-sm flex items-center hover:bg-orange-600"
                        onClick={() => addToCart(item)}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Floating Cart Button (Mobile) */}
      {cartItems.length > 0 && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center z-50 md:hidden">
          <button
            onClick={goToCart}
            className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-5 py-3 rounded-full shadow-lg flex items-center space-x-2"
          >
            <ShoppingCart className="h-5 w-5" />
            <span>View Cart</span>
            <span className="font-bold">({cartItems.reduce((total, item) => total + item.quantity, 0)} items)</span>
            <span>•</span>
            <span className="font-bold">₹{cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductDetails; 