import React, { useState } from 'react';
import { User, Asset } from '../App';
import { AssetForm } from './AssetForm';
import { AssetCard } from './AssetCard';
import { ShareAssetDialog } from './ShareAssetDialog';
import { BulkShareDialog } from './BulkShareDialog';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Plus, Wallet, Shield, Home, DollarSign, FileText, Car, Vault, Gem, Users, Share, Info } from 'lucide-react';

interface UserDashboardProps {
  user: User;
  assets: Asset[];
  onAddAsset: (asset: Omit<Asset, 'id' | 'ownerId' | 'sharedWith' | 'createdAt'>) => void;
  onUpdateAsset: (assetId: string, updates: Partial<Asset>) => void;
  onDeleteAsset: (assetId: string) => void;
  onShareAsset: (assetId: string, nomineeUniqueName: string) => void;
  onRevokeAccess: (assetId: string, nomineeId: string) => void;
}

export function UserDashboard({
  user,
  assets,
  onAddAsset,
  onUpdateAsset,
  onDeleteAsset,
  onShareAsset,
  onRevokeAccess
}: UserDashboardProps) {
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [shareAsset, setShareAsset] = useState<Asset | null>(null);
  const [showBulkShare, setShowBulkShare] = useState(false);

  const assetCategories = [
    { id: 'financial', name: 'Financial Assets', icon: Wallet, color: 'text-blue-500' },
    { id: 'insurance', name: 'Insurance & Policies', icon: Shield, color: 'text-green-500' },
    { id: 'physical', name: 'Physical Assets', icon: Home, color: 'text-orange-500' },
    { id: 'loans', name: 'Personal Loans Given', icon: DollarSign, color: 'text-purple-500' }
  ];

  const getAssetsByCategory = (category: string) => {
    return assets.filter(asset => asset.category === category);
  };

  const getAssetStats = () => {
    return assetCategories.map(category => ({
      ...category,
      count: getAssetsByCategory(category.id).length
    }));
  };

  const handleShareAsset = (assetId: string, nomineeUniqueName: string) => {
    onShareAsset(assetId, nomineeUniqueName);
    setShareAsset(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Asset Dashboard</h2>
          <p className="text-muted-foreground">Manage and secure your valuable assets</p>
        </div>
        <div className="flex space-x-2">
          {assets.length > 0 && (
            <Button 
              variant="outline" 
              onClick={() => setShowBulkShare(true)}
              className="flex items-center space-x-2"
            >
              <Share className="h-4 w-4" />
              <span>Share with Nominee</span>
            </Button>
          )}
          <Button onClick={() => setShowAddAsset(true)} className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Asset</span>
          </Button>
        </div>
      </div>

      {/* Demo Instructions */}
      {/* <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Demo tip:</strong> Try sharing your assets with demo nominees using these unique names: 
          <strong> john_demo</strong> or <strong> sarah_demo</strong>. Then switch to Nominee view to see shared assets!
        </AlertDescription>
      </Alert> */}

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

      {/* Assets by Category */}
      <Tabs defaultValue="financial" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          {assetCategories.map((category) => {
            const Icon = category.icon;
            return (
              <TabsTrigger key={category.id} value={category.id} className="flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{category.name}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {assetCategories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">{category.name}</h3>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowAddAsset(true)}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add {category.name.split(' ')[0]}</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getAssetsByCategory(category.id).map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onEdit={(asset) => {
                    // Handle edit - you could add an edit dialog here
                    console.log('Edit asset:', asset);
                  }}
                  onDelete={() => onDeleteAsset(asset.id)}
                  onShare={() => setShareAsset(asset)}
                />
              ))}
            </div>

            {getAssetsByCategory(category.id).length === 0 && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <category.icon className={`h-12 w-12 ${category.color} mb-4`} />
                  <h4 className="font-semibold mb-2">No {category.name} Yet</h4>
                  <p className="text-muted-foreground text-center mb-4">
                    Start by adding your first {category.name.toLowerCase()}
                  </p>
                  <Button onClick={() => setShowAddAsset(true)}>
                    Add {category.name.split(' ')[0]} Asset
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Add Asset Dialog */}
      {showAddAsset && (
        <AssetForm
          onSubmit={onAddAsset}
          onCancel={() => setShowAddAsset(false)}
        />
      )}

      {/* Share Asset Dialog */}
      {shareAsset && (
        <ShareAssetDialog
          asset={shareAsset}
          onShare={handleShareAsset}
          onCancel={() => setShareAsset(null)}
          onRevokeAccess={onRevokeAccess}
        />
      )}

      {/* Bulk Share Dialog */}
      {showBulkShare && (
        <BulkShareDialog
          assets={assets}
          onShare={onShareAsset}
          onCancel={() => setShowBulkShare(false)}
        />
      )}
    </div>
  );
}