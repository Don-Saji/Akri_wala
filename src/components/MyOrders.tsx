import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useAuth, Order } from "./AuthContext";
import { 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Truck,
  Star,
  Phone,
  MapPin
} from "lucide-react";

export function MyOrders() {
  const [activeTab, setActiveTab] = useState('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Safely destructure auth context with fallbacks
  const authContext = useAuth();
  const {
    user,
    getUserOrders,
    getDealerOrders,
    updateOrderStatus,
    contactCustomer,
    isLoading
  } = authContext || {};

  // Handle component error state
  useEffect(() => {
    if (error) {
      console.error('MyOrders component error:', error);
    }
  }, [error]);

  // Force refresh when lastUpdate changes
  useEffect(() => {
    // This will trigger a re-render and fresh data fetch
    console.log('Component refreshed at:', new Date(lastUpdate).toLocaleTimeString());
  }, [lastUpdate]);

  // Show loading state while AuthContext is still loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  // Check if user is logged in
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-8">
            <p className="text-gray-600">Please log in to view your orders.</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-8">
            <p className="text-red-600">Error: {error}</p>
            <Button 
              onClick={() => {
                setError(null);
                window.location.reload();
              }}
              className="mt-4"
            >
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Get orders with error handling
  let userOrders: Order[] = [];
  try {
    if (user.userType === 'dealer') {
      userOrders = getDealerOrders ? getDealerOrders(user.id) : [];
      console.log('Dealer orders loaded:', userOrders.length, 'for dealer:', user.id);
    } else {
      userOrders = getUserOrders ? getUserOrders(user.id) : [];
      console.log('User orders loaded:', userOrders.length, 'for user:', user.id);
    }
    
    // Validate that all orders have required properties
    userOrders = userOrders.filter(order => 
      order && 
      order.id && 
      order.productTitle && 
      order.status && 
      order.price !== undefined
    );
    
  } catch (error) {
    console.error('Error getting orders:', error);
    setError('Failed to load orders');
    return null;
  }

  // Safe button handlers with comprehensive error handling
  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    if (isProcessing) return;
    
    try {
      setIsProcessing(true);
      console.log('Updating order status:', orderId, 'to', status);
      
      if (!updateOrderStatus) {
        throw new Error('updateOrderStatus function not available');
      }
      
      updateOrderStatus(orderId, status);
      console.log('Order status updated successfully');
      
      // Force a re-render to pick up the updated orders
      setLastUpdate(Date.now());
      
      // Show success toast
      const statusMessages = {
        'confirmed': 'Order accepted successfully',
        'cancelled': 'Order rejected',
        'shipped': 'Order marked as shipped',
        'delivered': 'Order marked as delivered'
      };
      
      toast.success(statusMessages[status] || `Order status updated to ${status}`);
      
      // Small delay to prevent rapid clicks
      setTimeout(() => setIsProcessing(false), 500);
      
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error(`Failed to update order: ${error.message}`);
      setIsProcessing(false);
    }
  };

  const handleContactCustomer = async (orderId: string) => {
    try {
      console.log('Contacting customer for order:', orderId);
      
      if (!contactCustomer) {
        throw new Error('contactCustomer function not available');
      }
      
      contactCustomer(orderId);
      toast.info('Opening phone dialer...');
      console.log('Contact customer completed');
      
    } catch (error) {
      console.error('Error contacting customer:', error);
      toast.error(`Failed to contact customer: ${error.message}`);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'shipped':
        return <Truck className="w-4 h-4 text-purple-500" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'confirmed':
        return 'bg-blue-100 text-blue-700';
      case 'shipped':
        return 'bg-purple-100 text-purple-700';
      case 'delivered':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  let filteredOrders: Order[] = [];
  try {
    filteredOrders = activeTab === 'all' 
      ? userOrders 
      : userOrders.filter(order => order && order.status === activeTab);
  } catch (error) {
    console.error('Error filtering orders:', error);
    setError('Error displaying orders');
    return null;
  }

  // Wrap the entire render in a try-catch
  try {
    return (
    <div className="min-h-screen bg-[#FAF9F6] pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-black mb-2">
            {user.userType === 'dealer' ? 'Customer Orders' : 'My Orders'}
          </h1>
          <p className="text-gray-600">
            {user.userType === 'dealer' 
              ? 'Manage orders from your customers' 
              : 'Track your orders from the marketplace'
            }
          </p>
          
          {/* Debug info for dealers */}
          {user.userType === 'dealer' && (
            <div className="mt-2 text-sm text-gray-500">
              Found {userOrders.length} orders for dealer ID: {user.id}
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userOrders.length}</div>
              <p className="text-xs text-gray-600">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Delivered</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {userOrders.filter(o => o.status === 'delivered').length}
              </div>
              <p className="text-xs text-gray-600">Completed orders</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">In Transit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {userOrders.filter(o => o.status === 'shipped').length}
              </div>
              <p className="text-xs text-gray-600">On the way</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {user.userType === 'dealer' ? 'Total Revenue' : 'Total Spent'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{userOrders.filter(o => o.status === 'delivered').reduce((sum, order) => sum + order.price, 0)}
              </div>
              <p className="text-xs text-gray-600">
                {user.userType === 'dealer' ? 'Total revenue' : 'Total spent'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Orders List */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6 mb-8">
            <TabsTrigger value="all">All Orders</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            <TabsTrigger value="shipped">Shipped</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            <div className="space-y-6">
              {filteredOrders.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Package className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-600 mb-2">No orders found</h3>
                    <p className="text-gray-500">
                      {activeTab === 'all' 
                        ? `You ${user.userType === 'dealer' ? "haven't received any orders" : "haven't placed any orders"} yet.`
                        : `No ${activeTab} orders found.`
                      }
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <Card key={`${order.id}-${order.status}-${lastUpdate}`} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* Product Image */}
                          <div className="w-full lg:w-32 h-32 flex-shrink-0">
                            <img 
                              src={order.productImage} 
                              alt={order.productTitle}
                              className="w-full h-full object-cover rounded-lg"
                              onError={(e) => {
                                e.currentTarget.src = 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=200&h=150&fit=crop';
                              }}
                            />
                          </div>

                          {/* Order Details */}
                          <div className="flex-1 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                              <div>
                                <h3 className="text-lg font-semibold">{order.productTitle}</h3>
                                <p className="text-gray-600">Order #{order.id}</p>
                                <p className="text-sm text-gray-500">
                                  {user.userType === 'dealer' 
                                    ? `Customer: ${order.buyerName}` 
                                    : `Sold by: ${order.dealerName}`
                                  }
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-green-600">₹{order.price}</div>
                                <p className="text-sm text-gray-600">Qty: {order.quantity}</p>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(order.status)}
                                <Badge className={getStatusColor(order.status)}>
                                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                </Badge>
                              </div>
                              
                              <div className="text-sm text-gray-600">
                                <p>Ordered: {new Date(order.orderDate).toLocaleDateString()}</p>
                                <p>Expected: {new Date(order.expectedDelivery).toLocaleDateString()}</p>
                              </div>
                            </div>

                            {/* Contact Info */}
                            <div className="border-t pt-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                                {user.userType === 'dealer' ? (
                                  // Show customer info for dealers
                                  <>
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-4 h-4" />
                                      <span>{order.buyerPhone}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <MapPin className="w-4 h-4" />
                                      <span>{order.buyerAddress}</span>
                                    </div>
                                  </>
                                ) : (
                                  // Show dealer info for users
                                  <>
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-4 h-4" />
                                      <span>{order.dealerPhone}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <MapPin className="w-4 h-4" />
                                      <span>{order.dealerAddress}</span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2 pt-2">
                              {user.userType === 'dealer' ? (
                                // Dealer-specific buttons
                                <>
                                  {order.status === 'pending' && (
                                    <>
                                      <Button 
                                        size="sm" 
                                        className="bg-green-500 hover:bg-green-600 text-white"
                                        onClick={() => handleUpdateOrderStatus(order.id, 'confirmed')}
                                        disabled={isProcessing}
                                      >
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        {isProcessing ? 'Processing...' : 'Accept Order'}
                                      </Button>
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="text-red-600 hover:text-red-700"
                                        onClick={() => handleUpdateOrderStatus(order.id, 'cancelled')}
                                        disabled={isProcessing}
                                      >
                                        <XCircle className="w-4 h-4 mr-1" />
                                        Reject Order
                                      </Button>
                                    </>
                                  )}
                                  
                                  {order.status === 'confirmed' && (
                                    <Button 
                                      size="sm" 
                                      className="bg-purple-500 hover:bg-purple-600 text-white"
                                      onClick={() => handleUpdateOrderStatus(order.id, 'shipped')}
                                      disabled={isProcessing}
                                    >
                                      <Truck className="w-4 h-4 mr-1" />
                                      Mark as Shipped
                                    </Button>
                                  )}
                                  
                                  {order.status === 'shipped' && (
                                    <Button 
                                      size="sm" 
                                      className="bg-blue-500 hover:bg-blue-600 text-white"
                                      onClick={() => handleUpdateOrderStatus(order.id, 'delivered')}
                                      disabled={isProcessing}
                                    >
                                      <CheckCircle className="w-4 h-4 mr-1" />
                                      Mark as Delivered
                                    </Button>
                                  )}
                                  
                                  {(order.status !== 'cancelled' && order.status !== 'delivered') && (
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => handleContactCustomer(order.id)}
                                    >
                                      <Phone className="w-4 h-4 mr-1" />
                                      Contact Customer
                                    </Button>
                                  )}
                                </>
                              ) : (
                                // User-specific buttons
                                <>
                                  {order.status === 'delivered' && (
                                    <>
                                      {order.rating ? (
                                        <div className="flex items-center gap-1">
                                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                          <span className="text-sm">Rated {order.rating}/5</span>
                                        </div>
                                      ) : (
                                        <Button variant="outline" size="sm">
                                          <Star className="w-4 h-4 mr-1" />
                                          Rate Order
                                        </Button>
                                      )}
                                      <Button variant="outline" size="sm">
                                        Buy Again
                                      </Button>
                                    </>
                                  )}
                                  
                                  {order.status === 'pending' && (
                                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                      Cancel Order
                                    </Button>
                                  )}
                                  
                                  {(order.status === 'shipped' || order.status === 'confirmed') && (
                                    <Button variant="outline" size="sm">
                                      Track Order
                                    </Button>
                                  )}
                                  
                                  <Button variant="outline" size="sm">
                                    Contact Dealer
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
  } catch (renderError) {
    console.error('Error rendering MyOrders component:', renderError);
    return (
      <div className="min-h-screen bg-[#FAF9F6] pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center p-8">
            <p className="text-red-600">Component crashed. Please refresh the page.</p>
            <Button 
              onClick={() => window.location.reload()}
              className="mt-4"
            >
              Refresh Page
            </Button>
          </div>
        </div>
      </div>
    );
  }
}