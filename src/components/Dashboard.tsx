import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { useAuth } from "./AuthContext";
import { MarketplaceItem } from "./MarketplacePost";
import { OrderDialog } from "./OrderDialog";
import { DealerNotifications } from "./DealerNotifications";
import { OfferDialog } from "./OfferDialog";
import { 
  Upload, 
  Package, 
  MapPin, 
  Clock, 
  DollarSign, 
  User,
  Store,
  ShoppingCart,
  Eye,
  Plus
} from "lucide-react";

interface DashboardProps {
  onShowUpload?: () => void;
  onShowMap?: () => void;
  onShowMarketplacePost?: () => void;
  marketplaceItems?: MarketplaceItem[];
}

export function Dashboard({ onShowUpload, onShowMap, onShowMarketplacePost, marketplaceItems = [] }: DashboardProps) {
  const { user, getUserScrapListings, getDealerScrapListings, getAllAvailableScrapListings } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [selectedScrapListing, setSelectedScrapListing] = useState<any>(null);

  // Get real scrap listings data
  const userListings = user ? getUserScrapListings(user.id).map(listing => ({
    id: listing.id,
    title: `${listing.category} Collection`,
    category: listing.category,
    weight: listing.weight,
    status: listing.status,
    offers: listing.offers,
    image: listing.images[0] || 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&h=300&fit=crop',
    condition: listing.condition,
    description: listing.description,
    createdAt: listing.createdAt
  })) : [];

  // Get all available scrap listings for dealers to browse
  const dealerListings = user && user.userType === 'dealer' 
    ? getAllAvailableScrapListings().map(listing => ({
        id: listing.id,
        title: `${listing.category} Collection`,
        category: listing.category,
        weight: listing.weight,
        status: listing.status,
        offers: listing.offers,
        image: listing.images[0] || 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=400&h=300&fit=crop',
        condition: listing.condition,
        description: listing.description,
        createdAt: listing.createdAt,
        user: listing.userId,
        location: listing.location || 'Location not specified',
        postedDate: new Date(listing.createdAt).toLocaleDateString()
      }))
    : [];

  // Mock marketplace data until real implementation
  const marketplace = [
    ...marketplaceItems.map(item => ({
      ...item,
      dealer: user?.name || "Akriwala Dealer",
      location: user?.address || "Mumbai, India"
    })),
    {
      id: 'sample-1',
      title: 'Premium Plastic Bottles (PET)',
      price: 45,
      images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=300&fit=crop'],
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=300&fit=crop',
      dealer: 'Green Recyclers',
      dealerId: 'dealer-1',
      location: 'Mumbai, India',
      category: 'Plastic',
      condition: 'Cleaned',
      description: 'High-quality PET bottles, cleaned and sorted. Perfect for recycling into new products.',
      tags: ['PET', 'Clean', 'Sorted'],
      createdAt: new Date().toISOString()
    },
    {
      id: 'sample-2',
      title: 'Sorted Cardboard Sheets',
      price: 12,
      images: ['https://images.unsplash.com/photo-1594736797933-d0a9ba28fcde?w=400&h=300&fit=crop'],
      image: 'https://images.unsplash.com/photo-1594736797933-d0a9ba28fcde?w=400&h=300&fit=crop',
      dealer: 'Paper Plus',
      dealerId: 'dealer-2',
      location: 'Delhi, India',
      category: 'Paper',
      condition: 'Good',
      description: 'Clean cardboard sheets from packaging materials. Ideal for paper mills.',
      tags: ['Cardboard', 'Packaging', 'Bulk'],
      createdAt: new Date().toISOString()
    }
  ];

  const handleOrderClick = (item: MarketplaceItem) => {
    setSelectedItem(item);
    setOrderDialogOpen(true);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-black mb-4">Please Log In</h1>
          <p className="text-gray-600">You need to be logged in to access the dashboard.</p>
        </div>
      </div>
    );
  }

  const isDealer = user.userType === 'dealer';

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-black">
            Welcome back, {user.name}!
          </h1>
          <p className="text-gray-600 mt-2">
            {isDealer ? 'Manage your scrap business' : 'Track your scrap collections'}
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value={isDealer ? "user-listings" : "my-listings"}>
              {isDealer ? "User Listings" : "My Listings"}
            </TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            {isDealer && <TabsTrigger value="orders">Orders</TabsTrigger>}
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {isDealer ? "Total Orders" : "Total Collections"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{isDealer ? '24' : '8'}</div>
                  <p className="text-xs text-gray-600">{isDealer ? '+12% this month' : '+3 this week'}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {isDealer ? "Active Listings" : "Pending Pickup"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{isDealer ? '12' : '3'}</div>
                  <p className="text-xs text-gray-600">{isDealer ? '4 new today' : '2 scheduled'}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {isDealer ? "Total Revenue" : "Total Earnings"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{isDealer ? '₹15,240' : '₹2,450'}</div>
                  <p className="text-xs text-gray-600">{isDealer ? '+₹2,100 this week' : '+₹340 this week'}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    {isDealer ? "Customer Rating" : "User Rating"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{isDealer ? '4.6' : '4.8'}</div>
                  <p className="text-xs text-gray-600">⭐⭐⭐⭐⭐</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {isDealer ? (
                    <>
                      <Button 
                        onClick={() => setActiveTab('user-listings')}
                        className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600"
                      >
                        <Eye className="w-4 h-4" />
                        View New Listings
                      </Button>
                      <Button 
                        onClick={onShowMarketplacePost}
                        variant="outline" 
                        className="flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Post New Item
                      </Button>
                      <Button 
                        onClick={onShowMap}
                        variant="outline" 
                        className="flex items-center gap-2"
                      >
                        <MapPin className="w-4 h-4" />
                        Update Location
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button 
                        onClick={onShowUpload}
                        className="flex items-center gap-2 bg-green-500 hover:bg-green-600"
                      >
                        <Upload className="w-4 h-4" />
                        Upload New Scrap
                      </Button>
                      <Button 
                        onClick={() => setActiveTab('marketplace')}
                        variant="outline" 
                        className="flex items-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Browse Marketplace
                      </Button>
                      <Button 
                        onClick={onShowMap}
                        variant="outline" 
                        className="flex items-center gap-2"
                      >
                        <MapPin className="w-4 h-4" />
                        Find Nearby Dealers
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value={isDealer ? "user-listings" : "my-listings"}>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                  {isDealer ? "Available User Listings" : "My Scrap Listings"}
                </h2>
                {!isDealer && (
                  <Button 
                    onClick={onShowUpload}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload New Scrap
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(isDealer ? dealerListings : userListings).map((listing) => (
                  <Card key={listing.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <img 
                        src={listing.image} 
                        alt={listing.title}
                        className="w-full h-40 object-cover rounded-lg mb-3"
                      />
                      <CardTitle className="text-lg">{listing.title}</CardTitle>
                      <div className="flex gap-2">
                        <Badge variant="outline">{listing.category}</Badge>
                        <Badge variant="outline">{listing.weight}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isDealer ? (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Status:</span>
                            <Badge className={
                              (listing as any).status === 'accepted' 
                                ? "bg-green-100 text-green-700" 
                                : "bg-yellow-100 text-yellow-700"
                            }>
                              {(listing as any).status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">Posted by: {(listing as any).user}</p>
                          <p className="text-sm text-gray-600">📍 {(listing as any).location}</p>
                          <p className="text-sm text-gray-600">🕒 {(listing as any).postedDate}</p>
                          {(listing as any).description && (
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {(listing as any).description}
                            </p>
                          )}
                          <Button 
                            className="w-full mt-3 bg-blue-500 hover:bg-blue-600"
                            onClick={() => {
                              if ((listing as any).status === 'pending') {
                                setSelectedScrapListing(listing);
                                setOfferDialogOpen(true);
                              }
                            }}
                          >
                            {(listing as any).status === 'pending' ? 'Make Offer' : 'View Details'}
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Status:</span>
                            <Badge className={
                              (listing as any).status === 'accepted' 
                                ? "bg-green-100 text-green-700" 
                                : "bg-yellow-100 text-yellow-700"
                            }>
                              {(listing as any).status}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Offers:</span>
                            <span className="font-semibold">{(listing as any).offers}</span>
                          </div>
                          <Button variant="outline" className="w-full mt-3">
                            View Details
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="marketplace">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Marketplace</h2>
                {isDealer && (
                  <Button 
                    onClick={onShowMarketplacePost}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    List New Product
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {marketplace.map((item) => (
                  <Card key={item.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="w-full h-40 object-cover rounded-lg mb-3"
                      />
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-2xl font-bold text-green-600">{item.price}</span>
                        <Badge variant="outline">Cash on Delivery</Badge>
                      </div>
                      {(item as any).category && (
                        <div className="flex gap-2 mb-2">
                          <Badge variant="secondary">{(item as any).category}</Badge>
                          {(item as any).condition && (
                            <Badge variant="outline">{(item as any).condition}</Badge>
                          )}
                        </div>
                      )}
                      {(item as any).tags && (item as any).tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {(item as any).tags.slice(0, 3).map((tag: string, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {(item as any).tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{(item as any).tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {(item as any).description && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {(item as any).description}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">Sold by: {item.dealer}</p>
                        <p className="text-sm text-gray-600">📍 {item.location}</p>
                        {(item as any).createdAt && (
                          <p className="text-xs text-gray-500">
                            Posted: {new Date((item as any).createdAt).toLocaleDateString()}
                          </p>
                        )}
                        <Button 
                          className="w-full mt-3 bg-green-500 hover:bg-green-600"
                          onClick={() => handleOrderClick(item)}
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Order Now
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {isDealer && (
            <TabsContent value="orders">
              <Card>
                <CardHeader>
                  <CardTitle>Order Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <DealerNotifications />
                </CardContent>
              </Card>
            </TabsContent>
          )}

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name
                    </label>
                    <div className="p-2 bg-gray-50 rounded border">{user.name}</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <div className="p-2 bg-gray-50 rounded border">{user.email}</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <div className="p-2 bg-gray-50 rounded border">{user.phone}</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      User Type
                    </label>
                    <div className="p-2 bg-gray-50 rounded border capitalize">{user.userType}</div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <div className="p-2 bg-gray-50 rounded border">{user.address || 'Not provided'}</div>
                  </div>
                </div>
                <div className="pt-4">
                  <Button variant="outline">Edit Profile</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Order Dialog */}
      <OrderDialog 
        isOpen={orderDialogOpen}
        onClose={() => setOrderDialogOpen(false)}
        item={selectedItem}
      />

      {/* Offer Dialog */}
      <OfferDialog 
        isOpen={offerDialogOpen}
        onClose={() => setOfferDialogOpen(false)}
        scrapListing={selectedScrapListing}
      />
    </div>
  );
}