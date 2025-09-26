import React, { useState } from 'react';
import { Asset } from '../App';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Search, Share, Shield, AlertTriangle, Users, CheckCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface BulkShareDialogProps {
  assets: Asset[];
  onShare: (assetId: string, nomineeUniqueName: string) => void;
  onCancel: () => void;
}

export function BulkShareDialog({ assets, onShare, onCancel }: BulkShareDialogProps) {
  const [nomineeUniqueName, setNomineeUniqueName] = useState('');
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [shareAll, setShareAll] = useState(false);

  const handleAssetSelection = (assetId: string, checked: boolean) => {
    if (checked) {
      setSelectedAssets(prev => [...prev, assetId]);
    } else {
      setSelectedAssets(prev => prev.filter(id => id !== assetId));
      setShareAll(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    setShareAll(checked);
    if (checked) {
      setSelectedAssets(assets.map(asset => asset.id));
    } else {
      setSelectedAssets([]);
    }
  };

  const handleShare = () => {
    if (!nomineeUniqueName.trim()) {
      toast.error('Please enter a nominee\'s unique name.');
      return;
    }

    const assetsToShare = shareAll ? assets : assets.filter(asset => selectedAssets.includes(asset.id));
    
    if (assetsToShare.length === 0) {
      toast.error('Please select at least one asset to share.');
      return;
    }

    // Share each selected asset
    let successCount = 0;
    assetsToShare.forEach(asset => {
      try {
        onShare(asset.id, nomineeUniqueName.trim());
        successCount++;
      } catch (error) {
        console.error('Error sharing asset:', asset.name, error);
      }
    });

    if (successCount > 0) {
      toast.success(`Successfully shared ${successCount} asset(s) with ${nomineeUniqueName.trim()}!`);
      onCancel();
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'financial': return '💰';
      case 'insurance': return '🛡️';
      case 'physical': return '🏠';
      case 'loans': return '💸';
      default: return '📄';
    }
  };

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Share className="h-5 w-5" />
            <span>Share Assets with Nominee</span>
          </DialogTitle>
          <DialogDescription>
            Select assets to share and enter the nominee's unique name
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Nominee Input */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="nominee-name">Nominee's Unique Name</Label>
              <div className="flex space-x-2 mt-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="nominee-name"
                    placeholder="Enter nominee's unique name (e.g., john_demo)"
                    value={nomineeUniqueName}
                    onChange={(e) => setNomineeUniqueName(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Try demo nominees: <strong>john_demo</strong> or <strong>sarah_demo</strong>
              </p>
            </div>

            {/* Security Notice */}
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                <div className="text-xs">
                  <p className="font-medium">Security Notice</p>
                  <p className="text-muted-foreground">
                    Shared assets will be visible to the nominee. You can revoke access anytime from individual asset cards.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Asset Selection */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Select Assets to Share</h4>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="select-all"
                  checked={shareAll}
                  onCheckedChange={handleSelectAll}
                />
                <Label htmlFor="select-all" className="text-sm">
                  Select All ({assets.length})
                </Label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 max-h-80 overflow-y-auto">
              {assets.map((asset) => (
                <Card key={asset.id} className="hover:bg-muted/50 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        id={`asset-${asset.id}`}
                        checked={selectedAssets.includes(asset.id) || shareAll}
                        onCheckedChange={(checked) => handleAssetSelection(asset.id, checked as boolean)}
                      />
                      <div className="flex items-center space-x-3 flex-1">
                        <span className="text-lg">{getCategoryIcon(asset.category)}</span>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-sm">{asset.name}</p>
                            <Badge variant="outline" className="text-xs">
                              {asset.category}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {asset.primaryIdentifier}
                          </p>
                        </div>
                        {asset.sharedWith.length > 0 && (
                          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                            <Users className="h-3 w-3" />
                            <span>{asset.sharedWith.length}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2 pt-4">
            <Button variant="outline" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleShare} 
              className="flex-1"
              disabled={!nomineeUniqueName.trim() || (selectedAssets.length === 0 && !shareAll)}
            >
              <Share className="h-4 w-4 mr-2" />
              Share {shareAll ? 'All' : selectedAssets.length} Asset{shareAll || selectedAssets.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}