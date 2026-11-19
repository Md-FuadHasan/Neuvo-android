
'use client'

import { SettingsForm } from './components/settings-form';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

export default function SettingsPage() {
  const { profile, loading } = useAuth();

  const getHeaderText = () => {
    if (loading) return "Loading your settings...";
    if (profile && !profile.profileSetupComplete) {
      return "Welcome! Please complete your profile setup.";
    }
    return "Manage your account settings and preferences.";
  }

  return (
    <div className="space-y-6 flex flex-col h-full">
      <SettingsForm
        header={
          <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">Settings</h1>
              <p className="text-muted-foreground">
                {getHeaderText()}
              </p>
            </div>
            <Button type="submit" form="settings-form" disabled={loading}>
              {loading ? 'Loading...' : 'Save Changes'}
            </Button>
          </header>
        }
      />
    </div>
  );
}
