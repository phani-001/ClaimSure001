import React, { useState, useEffect } from 'react';
import { User, Asset } from '../App';
import { UserDashboard } from './UserDashboard';
import { NomineeDashboard } from './NomineeDashboard';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { LogOut, User as UserIcon, Users, Shield, Settings } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [currentView, setCurrentView] = useState<'user' | 'nominee'>('user');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [sharedAssets, setSharedAssets] = useState<Asset[]>([]);

  useEffect(() => {
    initializeDemoData();
    loadAssets();
    loadSharedAssets();
  }, [user]);

  const initializeDemoData = () => {
    // Create demo users and assets if they don't exist
    const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    
    // Create demo users if there are less than 3 users
    if (savedUsers.length < 3) {
      const demoUsers = [
        {
          id: 'demo_user_1',
          uniqueName: 'john_demo',
          mobile: '+91 9876543210',
          email: 'john@demo.com',
          isNominee: true
        },
        {
          id: 'demo_user_2', 
          uniqueName: 'sarah_demo',
          mobile: '+91 9876543211',
          email: 'sarah@demo.com',
          isNominee: true
        }
      ];
      
      // Add demo users that don't already exist
      demoUsers.forEach(demoUser => {
        if (!savedUsers.find((u: User) => u.uniqueName === demoUser.uniqueName)) {
          savedUsers.push(demoUser);
        }
      });
      
      localStorage.setItem('claimsure_users', JSON.stringify(savedUsers));
    }

    // Create demo assets if there are none
    if (savedAssets.length === 0 && savedUsers.length > 0) {
      const demoUser = savedUsers.find((u: User) => u.uniqueName === 'john_demo');
      if (demoUser) {
        const demoAssets = [
          {
            id: 'demo_asset_1',
            category: 'financial',
            type: 'savings',
            name: 'Savings Account',
            primaryIdentifier: 'SBI123456789',
            data: {
              bankName: 'State Bank of India',
              accountNo: 'SBI123456789',
              balance: 250000
            },
            ownerId: demoUser.id,
            sharedWith: [user.id], // Share with current user
            createdAt: new Date().toISOString()
          },
          {
            id: 'demo_asset_2',
            category: 'insurance',
            type: 'life',
            name: 'Life Insurance',
            primaryIdentifier: 'LIC987654321',
            data: {
              policyNo: 'LIC987654321',
              provider: 'LIC of India',
              sumAssured: 1000000
            },
            ownerId: demoUser.id,
            sharedWith: [user.id], // Share with current user
            createdAt: new Date().toISOString()
          }
        ];
        
        localStorage.setItem('claimsure_assets', JSON.stringify(demoAssets));
        
        // Mark current user as nominee
        const currentUserIndex = savedUsers.findIndex((u: User) => u.id === user.id);
        if (currentUserIndex !== -1) {
          savedUsers[currentUserIndex].isNominee = true;
          localStorage.setItem('claimsure_users', JSON.stringify(savedUsers));
        }
      }
    }
  };

  const loadAssets = () => {
    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    const userAssets = savedAssets.filter((asset: Asset) => asset.ownerId === user.id);
    setAssets(userAssets);
  };

  const loadSharedAssets = () => {
    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    const shared = savedAssets.filter((asset: Asset) => 
      asset.sharedWith.includes(user.id) && asset.ownerId !== user.id
    );
    setSharedAssets(shared);
  };

  const addAsset = (assetData: Omit<Asset, 'id' | 'ownerId' | 'sharedWith' | 'createdAt'>) => {
    const newAsset: Asset = {
      ...assetData,
      id: Date.now().toString(),
      ownerId: user.id,
      sharedWith: [],
      createdAt: new Date().toISOString()
    };

    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    savedAssets.push(newAsset);
    localStorage.setItem('claimsure_assets', JSON.stringify(savedAssets));
    
    loadAssets();
    toast.success('Asset added successfully!');
  };

  const updateAsset = (assetId: string, updates: Partial<Asset>) => {
    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    const assetIndex = savedAssets.findIndex((asset: Asset) => asset.id === assetId);
    
    if (assetIndex !== -1) {
      savedAssets[assetIndex] = { ...savedAssets[assetIndex], ...updates };
      localStorage.setItem('claimsure_assets', JSON.stringify(savedAssets));
      loadAssets();
      toast.success('Asset updated successfully!');
    }
  };

  const deleteAsset = (assetId: string) => {
    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    const filteredAssets = savedAssets.filter((asset: Asset) => asset.id !== assetId);
    localStorage.setItem('claimsure_assets', JSON.stringify(filteredAssets));
    loadAssets();
    toast.success('Asset deleted successfully!');
  };

  const shareAsset = (assetId: string, nomineeUniqueName: string) => {
    const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
    const nominee = savedUsers.find((u: User) => u.uniqueName === nomineeUniqueName);
    
    if (!nominee) {
      toast.error('Nominee not found with this unique name.');
      return;
    }

    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    const assetIndex = savedAssets.findIndex((asset: Asset) => asset.id === assetId);
    
    if (assetIndex !== -1) {
      if (!savedAssets[assetIndex].sharedWith.includes(nominee.id)) {
        savedAssets[assetIndex].sharedWith.push(nominee.id);
        localStorage.setItem('claimsure_assets', JSON.stringify(savedAssets));
        loadAssets();
        toast.success(`Asset shared with ${nominee.uniqueName}!`);
        
        // Mark nominee as having access
        nominee.isNominee = true;
        const userIndex = savedUsers.findIndex((u: User) => u.id === nominee.id);
        savedUsers[userIndex] = nominee;
        localStorage.setItem('claimsure_users', JSON.stringify(savedUsers));
        
        // Reload shared assets for the current user if they are the nominee
        loadSharedAssets();
      } else {
        toast.error('Asset already shared with this nominee.');
      }
    }
  };

  const revokeAccess = (assetId: string, nomineeId: string) => {
    const savedAssets = JSON.parse(localStorage.getItem('claimsure_assets') || '[]');
    const assetIndex = savedAssets.findIndex((asset: Asset) => asset.id === assetId);
    
    if (assetIndex !== -1) {
      savedAssets[assetIndex].sharedWith = savedAssets[assetIndex].sharedWith.filter(
        (id: string) => id !== nomineeId
      );
      localStorage.setItem('claimsure_assets', JSON.stringify(savedAssets));
      loadAssets();
      loadSharedAssets(); // Also reload shared assets
      toast.success('Access revoked successfully!');
    }
  };

  // Show role switcher if user has nominee access OR if they might become a nominee
  const hasNomineeAccess = sharedAssets.length > 0 || user.isNominee;
  
  // Also check if there are multiple users registered (for demo purposes)
  const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
  const showRoleSwitcher = hasNomineeAccess || savedUsers.length > 1;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Shield className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold">ClaimSure</h1>
              </div>
              
              {/* Role Switcher */}
              {showRoleSwitcher && (
                <>
                  <Separator orientation="vertical" className="h-8" />
                  <div className="flex items-center space-x-3">
                    <Label htmlFor="role-switch" className="flex items-center space-x-2">
                      <UserIcon className="h-4 w-4" />
                      <span>Owner</span>
                    </Label>
                    <Switch
                      id="role-switch"
                      checked={currentView === 'nominee'}
                      onCheckedChange={(checked) => setCurrentView(checked ? 'nominee' : 'user')}
                    />
                    <Label htmlFor="role-switch" className="flex items-center space-x-2">
                      <Users className="h-4 w-4" />
                      <span>Nominee</span>
                    </Label>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="font-medium">{user.uniqueName}</p>
                <p className="text-sm text-muted-foreground">{user.mobile}</p>
              </div>
              <Button variant="outline" size="icon" onClick={onLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {currentView === 'user' ? (
          <UserDashboard
            user={user}
            assets={assets}
            onAddAsset={addAsset}
            onUpdateAsset={updateAsset}
            onDeleteAsset={deleteAsset}
            onShareAsset={shareAsset}
            onRevokeAccess={revokeAccess}
          />
        ) : (
          <NomineeDashboard
            user={user}
            sharedAssets={sharedAssets}
          />
        )}
      </main>
    </div>
  );
}