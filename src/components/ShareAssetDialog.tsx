import React, { useState, useEffect } from 'react';
import { Asset, User } from '../App';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Search, Users, UserCheck, UserX, Shield, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ShareAssetDialogProps {
  asset: Asset;
  onShare: (assetId: string, nomineeUniqueName: string) => void;
  onCancel: () => void;
  onRevokeAccess: (assetId: string, nomineeId: string) => void;
}

export function ShareAssetDialog({ asset, onShare, onCancel, onRevokeAccess }: ShareAssetDialogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sharedNominees, setSharedNominees] = useState<User[]>([]);

  useEffect(() => {
    loadSharedNominees();
  }, [asset]);

  const loadSharedNominees = () => {
    const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
    const nominees = savedUsers.filter((user: User) => asset.sharedWith.includes(user.id));
    setSharedNominees(nominees);
  };

  const handleShare = () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a nominee\'s unique name.');
      return;
    }
    
    onShare(asset.id, searchQuery.trim());
    setSearchQuery('');
    setTimeout(loadSharedNominees, 100); // Reload shared nominees after sharing
  };

  const handleRevokeAccess = (nomineeId: string) => {
    onRevokeAccess(asset.id, nomineeId);
    setTimeout(loadSharedNominees, 100); // Reload shared nominees after revoking
  };

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Share Asset</span>
          </DialogTitle>
          <DialogDescription>
            Share "{asset.name}" with trusted nominees
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Asset Info */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium">{asset.name}</h4>
                  <p className="text-sm text-muted-foreground">{asset.primaryIdentifier}</p>
                </div>
                <Badge variant="outline">{asset.category}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Share with New Nominee */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="nominee-search">Add Nominee</Label>
              <div className="flex space-x-2 mt-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="nominee-search"
                    placeholder="Enter nominee's unique name"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    onKeyPress={(e) => e.key === 'Enter' && handleShare()}
                  />
                </div>
                <Button onClick={handleShare}>Share</Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                The nominee must be registered with ClaimSure
              </p>
            </div>

            {/* Security Notice */}
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                <div className="text-xs">
                  <p className="font-medium">Security Notice</p>
                  <p className="text-muted-foreground">
                    Shared assets will be visible to nominees. You can revoke access anytime.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Currently Shared With */}
          {sharedNominees.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4" />
                  <h4 className="font-medium">Shared With ({sharedNominees.length})</h4>
                </div>
                
                <div className="space-y-2">
                  {sharedNominees.map((nominee) => (
                    <Card key={nominee.id}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-1.5 rounded-full bg-green-100">
                              <UserCheck className="h-3 w-3 text-green-600" />
                            </div>
                            <div>
                              <p className="font-medium text-sm">{nominee.uniqueName}</p>
                              <p className="text-xs text-muted-foreground">{nominee.email}</p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRevokeAccess(nominee.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <UserX className="h-3 w-3 mr-1" />
                            Revoke
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Close Button */}
          <div className="flex justify-end">
            <Button variant="outline" onClick={onCancel}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}