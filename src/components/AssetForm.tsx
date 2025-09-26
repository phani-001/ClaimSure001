import React, { useState } from 'react';
import { Asset } from '../App';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Upload, X } from 'lucide-react';

interface AssetFormProps {
  onSubmit: (asset: Omit<Asset, 'id' | 'ownerId' | 'sharedWith' | 'createdAt'>) => void;
  onCancel: () => void;
}

interface AssetTemplate {
  category: string;
  type: string;
  name: string;
  fields: Array<{
    key: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'textarea' | 'file';
    required: boolean;
    placeholder?: string;
  }>;
}

const assetTemplates: AssetTemplate[] = [
  // Financial Assets
  {
    category: 'financial',
    type: 'savings',
    name: 'Savings Account',
    fields: [
      { key: 'bankName', label: 'Bank Name', type: 'text', required: true, placeholder: 'e.g., State Bank of India' },
      { key: 'accountNo', label: 'Account Number', type: 'text', required: true, placeholder: 'e.g., 1234567890' },
      { key: 'balance', label: 'Balance (Optional)', type: 'number', required: false, placeholder: 'e.g., 50000' }
    ]
  },
  {
    category: 'financial',
    type: 'fd',
    name: 'Fixed Deposit',
    fields: [
      { key: 'fdNumber', label: 'FD Number', type: 'text', required: true, placeholder: 'e.g., FD123456789' },
      { key: 'bankName', label: 'Bank Name', type: 'text', required: true, placeholder: 'e.g., HDFC Bank' },
      { key: 'amount', label: 'Amount', type: 'number', required: true, placeholder: 'e.g., 100000' },
      { key: 'maturityDate', label: 'Maturity Date', type: 'date', required: true }
    ]
  },
  {
    category: 'financial',
    type: 'ppf',
    name: 'Public Provident Fund',
    fields: [
      { key: 'accountNo', label: 'PPF Account Number', type: 'text', required: true, placeholder: 'e.g., PPF123456789' },
      { key: 'bankName', label: 'Bank/Provider', type: 'text', required: true, placeholder: 'e.g., SBI' },
      { key: 'balance', label: 'Current Balance (Optional)', type: 'number', required: false, placeholder: 'e.g., 250000' }
    ]
  },
  {
    category: 'financial',
    type: 'stocks',
    name: 'Stocks/Demat Account',
    fields: [
      { key: 'broker', label: 'Broker Name', type: 'text', required: true, placeholder: 'e.g., Zerodha' },
      { key: 'dematId', label: 'Demat ID', type: 'text', required: true, placeholder: 'e.g., 1234567890123456' },
      { key: 'holdings', label: 'Holdings Value (Optional)', type: 'number', required: false, placeholder: 'e.g., 500000' }
    ]
  },
  {
    category: 'financial',
    type: 'mf',
    name: 'Mutual Funds',
    fields: [
      { key: 'amc', label: 'AMC Name', type: 'text', required: true, placeholder: 'e.g., SBI Mutual Fund' },
      { key: 'folioNo', label: 'Folio Number', type: 'text', required: true, placeholder: 'e.g., 12345678' },
      { key: 'value', label: 'Current Value (Optional)', type: 'number', required: false, placeholder: 'e.g., 150000' }
    ]
  },
  {
    category: 'financial',
    type: 'nps',
    name: 'National Pension System',
    fields: [
      { key: 'pranNo', label: 'PRAN Number', type: 'text', required: true, placeholder: 'e.g., 123456789012' },
      { key: 'value', label: 'Current Value (Optional)', type: 'number', required: false, placeholder: 'e.g., 300000' }
    ]
  },
  
  // Insurance & Policies
  {
    category: 'insurance',
    type: 'life',
    name: 'Life Insurance',
    fields: [
      { key: 'policyNo', label: 'Policy Number', type: 'text', required: true, placeholder: 'e.g., LIC123456789' },
      { key: 'provider', label: 'Insurance Provider', type: 'text', required: true, placeholder: 'e.g., LIC of India' },
      { key: 'sumAssured', label: 'Sum Assured', type: 'number', required: true, placeholder: 'e.g., 1000000' }
    ]
  },
  {
    category: 'insurance',
    type: 'health',
    name: 'Health Insurance',
    fields: [
      { key: 'policyNo', label: 'Policy Number', type: 'text', required: true, placeholder: 'e.g., HI123456789' },
      { key: 'provider', label: 'Insurance Provider', type: 'text', required: true, placeholder: 'e.g., Star Health' },
      { key: 'coverageAmount', label: 'Coverage Amount', type: 'number', required: true, placeholder: 'e.g., 500000' }
    ]
  },
  {
    category: 'insurance',
    type: 'vehicle',
    name: 'Vehicle Insurance',
    fields: [
      { key: 'policyNo', label: 'Policy Number', type: 'text', required: true, placeholder: 'e.g., VI123456789' },
      { key: 'vehicleRegNo', label: 'Vehicle Registration No.', type: 'text', required: true, placeholder: 'e.g., MH12AB1234' },
      { key: 'provider', label: 'Insurance Provider', type: 'text', required: true, placeholder: 'e.g., ICICI Lombard' },
      { key: 'coverage', label: 'Coverage Amount', type: 'number', required: true, placeholder: 'e.g., 1000000' }
    ]
  },
  
  // Physical Assets
  {
    category: 'physical',
    type: 'property',
    name: 'Real Estate/Property',
    fields: [
      { key: 'surveyNo', label: 'Survey/Deed Number', type: 'text', required: true, placeholder: 'e.g., S123/456' },
      { key: 'address', label: 'Property Address', type: 'textarea', required: true, placeholder: 'Full property address' },
      { key: 'notes', label: 'Additional Notes', type: 'textarea', required: false, placeholder: 'Any additional details' }
    ]
  },
  {
    category: 'physical',
    type: 'vehicle',
    name: 'Vehicle',
    fields: [
      { key: 'registrationNo', label: 'Registration Number', type: 'text', required: true, placeholder: 'e.g., MH12AB1234' },
      { key: 'model', label: 'Vehicle Model', type: 'text', required: true, placeholder: 'e.g., Honda City 2020' },
      { key: 'notes', label: 'Additional Notes', type: 'textarea', required: false, placeholder: 'Color, condition, etc.' }
    ]
  },
  {
    category: 'physical',
    type: 'locker',
    name: 'Bank Locker',
    fields: [
      { key: 'lockerNo', label: 'Locker Number', type: 'text', required: true, placeholder: 'e.g., L123' },
      { key: 'branch', label: 'Bank Branch', type: 'text', required: true, placeholder: 'e.g., SBI Main Branch' },
      { key: 'notes', label: 'Contents/Notes', type: 'textarea', required: false, placeholder: 'What\'s stored in the locker' }
    ]
  },
  {
    category: 'physical',
    type: 'gold',
    name: 'Physical Gold/Jewelry',
    fields: [
      { key: 'weight', label: 'Approximate Weight/Value', type: 'text', required: true, placeholder: 'e.g., 50 grams or ₹200000' },
      { key: 'notes', label: 'Description/Notes', type: 'textarea', required: false, placeholder: 'Description of items, storage location' }
    ]
  },
  
  // Personal Loans Given
  {
    category: 'loans',
    type: 'personal',
    name: 'Personal Loan Given',
    fields: [
      { key: 'borrowerName', label: 'Borrower\'s Name', type: 'text', required: true, placeholder: 'e.g., John Doe' },
      { key: 'amount', label: 'Amount Lent', type: 'number', required: true, placeholder: 'e.g., 50000' },
      { key: 'loanDate', label: 'Date of Loan', type: 'date', required: true },
      { key: 'notes', label: 'Additional Details', type: 'textarea', required: false, placeholder: 'Interest rate, repayment terms, etc.' }
    ]
  }
];

export function AssetForm({ onSubmit, onCancel }: AssetFormProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<AssetTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});

  const handleTemplateSelect = (category: string, type: string) => {
    const template = assetTemplates.find(t => t.category === category && t.type === type);
    setSelectedTemplate(template || null);
    setFormData({});
  };

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTemplate) return;

    // Validate required fields
    const missingFields = selectedTemplate.fields
      .filter(field => field.required && !formData[field.key])
      .map(field => field.label);

    if (missingFields.length > 0) {
      alert(`Please fill in required fields: ${missingFields.join(', ')}`);
      return;
    }

    // Find primary identifier
    const primaryField = selectedTemplate.fields.find(f => 
      f.key.includes('No') || f.key.includes('Number') || f.key.includes('Id') || 
      f.key === 'registrationNo' || f.key === 'surveyNo'
    );
    
    const primaryIdentifier = primaryField ? formData[primaryField.key] : formData[selectedTemplate.fields[0].key];

    const asset = {
      category: selectedTemplate.category,
      type: selectedTemplate.type,
      name: selectedTemplate.name,
      primaryIdentifier: primaryIdentifier || 'N/A',
      data: formData
    };

    onSubmit(asset);
  };

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Asset</DialogTitle>
          <DialogDescription>
            Choose an asset type and fill in the details
          </DialogDescription>
        </DialogHeader>

        {!selectedTemplate ? (
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3">Financial Assets</h3>
              <div className="grid grid-cols-2 gap-2">
                {assetTemplates.filter(t => t.category === 'financial').map(template => (
                  <Button
                    key={`${template.category}-${template.type}`}
                    variant="outline"
                    className="justify-start h-auto p-3"
                    onClick={() => handleTemplateSelect(template.category, template.type)}
                  >
                    {template.name}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Insurance & Policies</h3>
              <div className="grid grid-cols-2 gap-2">
                {assetTemplates.filter(t => t.category === 'insurance').map(template => (
                  <Button
                    key={`${template.category}-${template.type}`}
                    variant="outline"
                    className="justify-start h-auto p-3"
                    onClick={() => handleTemplateSelect(template.category, template.type)}
                  >
                    {template.name}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Physical Assets</h3>
              <div className="grid grid-cols-2 gap-2">
                {assetTemplates.filter(t => t.category === 'physical').map(template => (
                  <Button
                    key={`${template.category}-${template.type}`}
                    variant="outline"
                    className="justify-start h-auto p-3"
                    onClick={() => handleTemplateSelect(template.category, template.type)}
                  >
                    {template.name}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3">Personal Loans Given</h3>
              <div className="grid grid-cols-2 gap-2">
                {assetTemplates.filter(t => t.category === 'loans').map(template => (
                  <Button
                    key={`${template.category}-${template.type}`}
                    variant="outline"
                    className="justify-start h-auto p-3"
                    onClick={() => handleTemplateSelect(template.category, template.type)}
                  >
                    {template.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{selectedTemplate.name}</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedTemplate(null)}
              >
                <X className="h-4 w-4 mr-2" />
                Change Type
              </Button>
            </div>

            {selectedTemplate.fields.map(field => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>
                  {field.label} {field.required && <span className="text-destructive">*</span>}
                </Label>
                
                {field.type === 'textarea' ? (
                  <Textarea
                    id={field.key}
                    placeholder={field.placeholder}
                    value={formData[field.key] || ''}
                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                    required={field.required}
                  />
                ) : (
                  <Input
                    id={field.key}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={formData[field.key] || ''}
                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                    required={field.required}
                  />
                )}
              </div>
            ))}

            {selectedTemplate.category === 'loans' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Proof Upload (Optional)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-dashed border-muted-foreground rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Upload bond photo, agreement, cheque copy, etc.
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      (File upload is simulated in this demo)
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Add Asset
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}