import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/router';

export default function AvatarSettings() {
  const [avatarId, setAvatarId] = useState('');
  const [voiceId, setVoiceId] = useState('');
  const [jobPosition, setJobPosition] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const router = useRouter();

  // Load settings from localStorage on component mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setAvatarId(localStorage.getItem('avatarId') || 'Graham_ProfessionalLook2_public');
      setVoiceId(localStorage.getItem('voiceId') || 'b6b264e13f6942b6843bbdaf2cf423c4');
      setJobPosition(localStorage.getItem('jobPosition') || '');
      setCompanyName(localStorage.getItem('companyName') || '');
      setJobDescription(localStorage.getItem('jobDescription') || '');
    }
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      // Save to localStorage
      localStorage.setItem('avatarId', avatarId);
      localStorage.setItem('voiceId', voiceId);
      localStorage.setItem('jobPosition', jobPosition);
      localStorage.setItem('companyName', companyName);
      localStorage.setItem('jobDescription', jobDescription);
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const openAvatarGallery = () => {
    window.open('/avatar.html', '_blank');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Avatar Configuration</CardTitle>
          <CardDescription>
            Customize your AI interviewer avatar and voice settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="avatarId" className="text-sm font-medium">
                Avatar ID
              </label>
              <div className="flex gap-2">
                <Input
                  id="avatarId"
                  value={avatarId}
                  onChange={(e) => setAvatarId(e.target.value)}
                  placeholder="e.g., Graham_ProfessionalLook2_public"
                />
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={openAvatarGallery}
                  className="whitespace-nowrap"
                >
                  Browse
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Click Browse to see available avatars and copy their IDs
              </p>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="voiceId" className="text-sm font-medium">
                Voice ID
              </label>
              <Input
                id="voiceId"
                value={voiceId}
                onChange={(e) => setVoiceId(e.target.value)}
                placeholder="e.g., b6b264e13f6942b6843bbdaf2cf423c4"
              />
              <p className="text-xs text-muted-foreground">
                Voice ID from the avatar gallery or HeyGen dashboard
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Interview Configuration</CardTitle>
          <CardDescription>
            Set up job details for personalized interview questions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="jobPosition" className="text-sm font-medium">
                Job Position
              </label>
              <Input
                id="jobPosition"
                value={jobPosition}
                onChange={(e) => setJobPosition(e.target.value)}
                placeholder="e.g., Software Engineer"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="companyName" className="text-sm font-medium">
                Company Name
              </label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Tech Corp"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label htmlFor="jobDescription" className="text-sm font-medium">
              Job Description
            </label>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="Paste the complete job description here. This will help the AI ask relevant questions..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isSaving ? 'Saving...' : 'Save Settings'}
        </Button>
        
        {showSuccess && (
          <div className="text-green-600 text-sm font-medium">
            Settings saved successfully!
          </div>
        )}
      </div>
    </div>
  );
}