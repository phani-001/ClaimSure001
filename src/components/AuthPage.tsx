import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { InputOTP, InputOTPGroup, InputOTPSlot } from './ui/input-otp';
import { User } from '../App';
import { toast } from 'sonner@2.0.3';
import { Shield, Smartphone, Mail, User as UserIcon, Lock } from 'lucide-react';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

export function AuthPage({ onLogin }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [formData, setFormData] = useState({
    uniqueName: '',
    mobile: '',
    email: '',
    password: '',
    otp: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (step === 'form') {
      // Simulate sending OTP
      toast.success('OTP sent to your mobile number!');
      setStep('otp');
    } else {
      // Simulate OTP verification
      if (formData.otp === '123456') {
        let user: User;
        
        if (isLogin) {
          // Simulate login - get user from localStorage
          const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
          const existingUser = savedUsers.find((u: User) => u.mobile === formData.mobile);
          
          if (existingUser) {
            user = existingUser;
            toast.success('Login successful!');
          } else {
            toast.error('User not found. Please register first.');
            return;
          }
        } else {
          // Simulate registration
          const savedUsers = JSON.parse(localStorage.getItem('claimsure_users') || '[]');
          const existingUser = savedUsers.find((u: User) => 
            u.mobile === formData.mobile || u.uniqueName === formData.uniqueName
          );
          
          if (existingUser) {
            toast.error('User with this mobile number or unique name already exists.');
            return;
          }
          
          user = {
            id: Date.now().toString(),
            uniqueName: formData.uniqueName,
            mobile: formData.mobile,
            email: formData.email,
            isNominee: false
          };
          
          savedUsers.push(user);
          localStorage.setItem('claimsure_users', JSON.stringify(savedUsers));
          
          // Create demo users if this is the first user
          if (savedUsers.length === 1) {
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
            
            savedUsers.push(...demoUsers);
            localStorage.setItem('claimsure_users', JSON.stringify(savedUsers));
          }
          
          toast.success('Registration successful!');
        }
        
        onLogin(user);
      } else {
        toast.error('Invalid OTP. Use 123456 for demo.');
      }
    }
  };

  const resetForm = () => {
    setStep('form');
    setFormData({ uniqueName: '', mobile: '', email: '', password: '', otp: '' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-12 w-12 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">ClaimSure</h1>
          <p className="text-muted-foreground">Secure Asset Management & Legacy Planning</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 'otp' ? 'Verify OTP' : (isLogin ? 'Welcome Back' : 'Create Account')}
            </CardTitle>
            <CardDescription>
              {step === 'otp' 
                ? `Enter the OTP sent to ${formData.mobile}` 
                : (isLogin ? 'Sign in to your account' : 'Register with your mobile number')
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 'otp' ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">Enter OTP</Label>
                  <InputOTP
                    maxLength={6}
                    value={formData.otp}
                    onChange={(value) => setFormData({ ...formData, otp: value })}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                  <p className="text-sm text-muted-foreground">
                    Demo OTP: 123456
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                    Back
                  </Button>
                  <Button type="submit" className="flex-1">
                    Verify & Continue
                  </Button>
                </div>
              </form>
            ) : (
              <Tabs value={isLogin ? 'login' : 'register'} onValueChange={(value) => setIsLogin(value === 'login')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="mobile">Mobile Number</Label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="mobile"
                          type="tel"
                          placeholder="+91 9876543210"
                          value={formData.mobile}
                          onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <Button type="submit" className="w-full">
                      Send OTP & Login
                    </Button>
                  </form>
                </TabsContent>
                
                <TabsContent value="register">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="uniqueName">Unique Name</Label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="uniqueName"
                          type="text"
                          placeholder="john_doe_2024"
                          value={formData.uniqueName}
                          onChange={(e) => setFormData({ ...formData, uniqueName: e.target.value })}
                          className="pl-10"
                          required
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Used for nominee sharing identification
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mobile">Mobile Number</Label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="mobile"
                          type="tel"
                          placeholder="+91 9876543210"
                          value={formData.mobile}
                          onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="john@example.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          placeholder="Create a strong password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className="pl-10"
                          required
                        />
                      </div>
                    </div>
                    <Button type="submit" className="w-full">
                      Send OTP & Register
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}