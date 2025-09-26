import React, { useState } from 'react';
import { Asset } from '../App';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Share, 
  Eye, 
  EyeOff,
  Wallet,
  Shield,
  Home,
  DollarSign,
  Banknote,
  Building,
  PiggyBank,
  TrendingUp,
  Coins,
  CreditCard,
  Heart,
  Car,
  MapPin,
  Vault,
  Gem
} from 'lucide-react';

interface AssetCardProps {
  asset: Asset;
  onEdit: (asset: Asset) => void;
  onDelete: () => void;
  onShare: () => void;
  isShared?: boolean;
  isNomineeView?: boolean;
}

export function AssetCard({ asset, onEdit, onDelete, onShare, isShared = false, isNomineeView = false }: AssetCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  const getAssetIcon = (category: string, type: string) => {
    if (category === 'financial') {
      switch (type) {
        case 'savings': return Banknote;
        case 'fd': return Building;
        case 'ppf': return PiggyBank;
        case 'stocks': return TrendingUp;
        case 'mf': return Coins;
        case 'nps': return CreditCard;
        default: return Wallet;
      }
    } else if (category === 'insurance') {
      switch (type) {
        case 'life': return Heart;
        case 'health': return Shield;
        case 'vehicle': return Car;
        default: return Shield;
      }
    } else if (category === 'physical') {
      switch (type) {
        case 'property': return MapPin;
        case 'vehicle': return Car;
        case 'locker': return Vault;
        case 'gold': return Gem;
        default: return Home;
      }
    } else if (category === 'loans') {
      return DollarSign;
    }
    return Wallet;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'financial': return 'bg-blue-500';
      case 'insurance': return 'bg-green-500';
      case 'physical': return 'bg-orange-500';
      case 'loans': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const maskIdentifier = (identifier: string) => {
    if (identifier.length <= 4) return identifier;
    return identifier.slice(0, 2) + '*'.repeat(identifier.length - 4) + identifier.slice(-2);
  };

  const formatValue = (key: string, value: any) => {
    if (typeof value === 'number' && (key.includes('amount') || key.includes('balance') || key.includes('value') || key.includes('coverage'))) {
      return `₹${value.toLocaleString()}`;
    }
    return value;
  };

  const Icon = getAssetIcon(asset.category, asset.type);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${getCategoryColor(asset.category)} text-white`}>
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base">{asset.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {isNomineeView && !showDetails 
                  ? maskIdentifier(asset.primaryIdentifier)
                  : asset.primaryIdentifier
                }
              </p>
            </div>
          </div>
          
          {!isNomineeView && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(asset)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onShare}>
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onDelete} className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {/* Key Details */}
        <div className="space-y-2">
          {Object.entries(asset.data).slice(0, showDetails ? undefined : 2).map(([key, value]) => {
            if (!value) return null;
            
            return (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-muted-foreground capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}:
                </span>
                <span className="font-medium">
                  {isNomineeView && !showDetails && key.includes('No') 
                    ? maskIdentifier(value.toString())
                    : formatValue(key, value)
                  }
                </span>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex space-x-2">
            <Badge variant="secondary" className="text-xs">
              {asset.category}
            </Badge>
            {isShared && (
              <Badge variant="outline" className="text-xs">
                Shared
              </Badge>
            )}
          </div>
          
          {isNomineeView && Object.keys(asset.data).length > 2 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="text-xs"
            >
              {showDetails ? (
                <>
                  <EyeOff className="h-3 w-3 mr-1" />
                  Hide Details
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3 mr-1" />
                  View Full Details
                </>
              )}
            </Button>
          )}
        </div>

        {/* Shared With Info (for asset owner) */}
        {!isNomineeView && asset.sharedWith.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs text-muted-foreground">
              Shared with {asset.sharedWith.length} nominee(s)
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}