import React, { useState, useEffect } from 'react';
import { User, Asset } from '../App';
import { AssetCard } from './AssetCard';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Users, 
  Wallet, 
  Shield, 
  Home, 
  DollarSign, 
  Eye, 
  Clock,
  UserCheck,
  AlertCircle
} from 'lucide-react';

interface NomineeDashboardProps {
  user: User;
  sharedAssets: Asset[];
}

export function NomineeDashboard({ user, sharedAssets }: NomineeDashboardProps) {
  const [accessLog, setAccessLog] = useState<Array<{id: string, assetName: string, accessedAt: string}>>([]);

  useEffect(() => {
    // Load access log from localStorage
    const savedLog = JSON.parse(localStorage.getItem('claimsure_access_log') || '[]');
    const userLog = savedLog.filter((entry: any) => entry.nomineeId === user.id);
    setAccessLog(userLog);
  }, [user]);

  const logAssetAccess = (asset: Asset) => {
    const logEntry = {
      id: Date.now().toString(),
      nomineeId: user.id,
      assetId: asset.id,
      assetName: asset.name,
      ownerId: asset.ownerId,
      accessedAt: new Date().toISOString()
    };

    const savedLog = JSON.parse(localStorage.getItem('claimsure_access_log') || '[]');
    savedLog.push(logEntry);
    localStorage.setItem('claimsure_access_log', JSON.stringify(savedLog));
    
    setAccessLog(prev => [...prev, {
      id: logEntry.id,
      assetName: logEntry.assetName,
      accessedAt: logEntry.accessedAt
    }]);
  };

  const getAssetsByCategory = (category: string) => {
    return sharedAssets.filter(asset => asset.category === category);
  };

  const getAssetOwner = (ownerId: string) => {
    const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
    const owner = savedUsers.find((u: User) => u.id === ownerId);
    return owner?.uniqueName || 'Unknown';
  };

  const assetCategories = [
    { id: 'financial', name: 'Financial Assets', icon: Wallet, color: 'text-blue-500' },
    { id: 'insurance', name: 'Insurance & Policies', icon: Shield, color: 'text-green-500' },
    { id: 'physical', name: 'Physical Assets', icon: Home, color: 'text-orange-500' },
    { id: 'loans', name: 'Personal Loans Given', icon: DollarSign, color: 'text-purple-500' }
  ];

  const getAssetStats = () => {
    return assetCategories.map(category => ({
      ...category,
      count: getAssetsByCategory(category.id).length
    }));
  };

  // Group assets by owner
  const assetsByOwner = sharedAssets.reduce((acc, asset) => {
    const ownerName = getAssetOwner(asset.ownerId);
    if (!acc[ownerName]) acc[ownerName] = [];
    acc[ownerName].push(asset);
    return acc;
  }, {} as Record<string, Asset[]>);

  if (sharedAssets.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Nominee Dashboard</h2>
          <p className="text-muted-foreground">Assets shared with you by others</p>
        </div>

        {/* Demo Instructions */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Demo tip:</strong> Switch back to Owner view, add some assets, then share them with demo nominees 
            (<strong>john_demo</strong> or <strong>sarah_demo</strong>). Then switch back to see shared assets here!
          </AlertDescription>
        </Alert>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No Assets Shared</h3>
            <p className="text-muted-foreground text-center mb-4">
              You don't have access to any shared assets yet.
            </p>
            <div className="bg-muted p-4 rounded-lg text-center">
              <p className="text-sm font-medium mb-2">Your Unique Name for Sharing:</p>
              <Badge variant="secondary" className="text-base px-3 py-1">{user.uniqueName}</Badge>
              <p className="text-xs text-muted-foreground mt-2">
                Share this with asset owners so they can grant you access
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Nominee Dashboard</h2>
          <p className="text-muted-foreground">Assets shared with you by trusted contacts</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Your nominee ID:</p>
          <Badge variant="secondary">{user.uniqueName}</Badge>
        </div>
      </div>

      {/* Security Notice */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          You are viewing assets shared with you. All access is logged for security purposes.
        </AlertDescription>
      </Alert>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {getAssetStats().map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.id}>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg bg-muted ${stat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.count}</p>
                    <p className="text-sm text-muted-foreground">{stat.name}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Assets by Owner */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold">Shared Assets by Owner</h3>
        
        {Object.entries(assetsByOwner).map(([ownerName, assets]) => (
          <Card key={ownerName}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UserCheck className="h-5 w-5" />
                <span>Shared by {ownerName}</span>
                <Badge variant="outline">{assets.length} assets</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assets.map((asset) => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    onEdit={() => {}}
                    onDelete={() => {}}
                    onShare={() => {}}
                    isNomineeView={true}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Assets by Category */}
      <Tabs defaultValue="financial" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          {assetCategories.map((category) => {
            const Icon = category.icon;
            const count = getAssetsByCategory(category.id).length;
            return (
              <TabsTrigger key={category.id} value={category.id} className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{category.name}</span>
                {count > 0 && <Badge variant="secondary" className="ml-1">{count}</Badge>}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {assetCategories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getAssetsByCategory(category.id).map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onShare={() => {}}
                  isNomineeView={true}
                />
              ))}
            </div>

            {getAssetsByCategory(category.id).length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <category.icon className={`h-8 w-8 ${category.color} mb-2`} />
                  <p className="text-muted-foreground text-center">
                    No {category.name.toLowerCase()} shared with you
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Recent Access Log */}
      {accessLog.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Recent Access History</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {accessLog.slice(-5).reverse().map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-2 bg-muted rounded">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Viewed {entry.assetName}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(entry.accessedAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}