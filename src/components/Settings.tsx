import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Save, RotateCcw, Settings as SettingsIcon } from 'lucide-react';
import { toast } from 'sonner';

export interface GameSettings {
  showTimer: boolean; // Whether to show and calculate game timer
  autoMoveToFoundation: boolean; // Auto-move cards to foundation when possible
}

interface SettingsProps {
  onSettingsChange: (settings: GameSettings) => void;
}

const defaultSettings: GameSettings = {
  showTimer: true,
  autoMoveToFoundation: true
};

export function Settings({ onSettingsChange }: SettingsProps) {
  const [settings, setSettings] = useState<GameSettings>(defaultSettings);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('solitaire-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
        setSettings(defaultSettings);
      }
    }
  }, []);

  const updateSetting = <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const saveSettings = () => {
    try {
      localStorage.setItem('solitaire-settings', JSON.stringify(settings));
      onSettingsChange(settings);
      setHasUnsavedChanges(false);
      
      toast.success('Settings saved successfully!', {
        description: 'Start a new game to apply the changes.',
        duration: 3000
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    }
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    setHasUnsavedChanges(true);
    toast.info('Settings reset to defaults');
  };

  return (
    <div className="pixel-page settings-page">
      <div className="page-heading"><span className="pixel-eyebrow">MAKE YOURSELF AT HOME</span><h1>Your table. Your rules.</h1><p>Fine-tune your next hand.</p></div>
      <div className="max-w-2xl mx-auto">


        <Card className="bg-black/20 backdrop-blur-sm border-white/10">
          
          
          <CardContent className="space-y-8">
            {/* Timer Settings */}
            <div className="space-y-4">
              <div className="space-y-1">
                <Label className="text-white text-base">Game Timer</Label>
                <p className="text-gray-300 text-sm">
                  Control whether the game tracks and displays elapsed time
                </p>
              </div>
              
              <div 
                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-white/5 ${
                  settings.showTimer 
                    ? 'border-white bg-white/5' 
                    : 'border-gray-400 bg-transparent'
                }`}
                onClick={() => updateSetting('showTimer', !settings.showTimer)}
              >
                <div className="space-y-1">
                  <Label htmlFor="timer-switch" className="text-white cursor-pointer text-sm">
                    Show game timer
                  </Label>
                  <p className="text-gray-300 text-sm">
                    Display elapsed time and include it in statistics
                  </p>
                </div>
                <Switch
                  id="timer-switch"
                  checked={settings.showTimer}
                  onCheckedChange={(checked) => updateSetting('showTimer', checked)}
                  onClick={(e) => e.stopPropagation()}
                  className={`scale-150 ${
                    settings.showTimer 
                      ? 'data-[state=checked]:bg-green-500' 
                      : 'data-[state=unchecked]:bg-gray-500'
                  }`}
                />
              </div>
            </div>

            <Separator className="bg-white/10" />

            {/* Auto-move Settings */}
            <div className="space-y-4">
              <div className="space-y-1">
                <Label className="text-white text-base">Auto-move to Foundation</Label>
                <p className="text-gray-400 text-sm">
                  Automatically move cards to foundation piles when clicking
                </p>
              </div>
              
              <div 
                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-white/5 ${
                  settings.autoMoveToFoundation 
                    ? 'border-white bg-white/5' 
                    : 'border-gray-400 bg-transparent'
                }`}
                onClick={() => updateSetting('autoMoveToFoundation', !settings.autoMoveToFoundation)}
              >
                <div className="space-y-1">
                  <Label htmlFor="auto-move-switch" className="text-white cursor-pointer text-sm">
                    Enable click-to-foundation
                  </Label>
                  <p className="text-gray-400 text-sm">
                    Click a card to automatically move it to the appropriate foundation pile
                  </p>
                </div>
                <Switch
                  id="auto-move-switch"
                  checked={settings.autoMoveToFoundation}
                  onCheckedChange={(checked) => updateSetting('autoMoveToFoundation', checked)}
                  onClick={(e) => e.stopPropagation()}
                  className={`scale-150 ${
                    settings.autoMoveToFoundation 
                      ? 'data-[state=checked]:bg-green-500' 
                      : 'data-[state=unchecked]:bg-gray-500'
                  }`}
                />
              </div>
            </div>

            <Separator className="bg-white/10" />

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                onClick={saveSettings}
                disabled={!hasUnsavedChanges}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white h-10 text-sm"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Settings
              </Button>
              
              <Button
                onClick={resetSettings}
                variant="outline"
                className="bg-white/10 border-white/30 text-white hover:bg-white/20 h-10 text-sm"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset to Defaults
              </Button>
            </div>

            {hasUnsavedChanges && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
                <p className="text-orange-200 text-sm">
                  <strong>Note:</strong> You have unsaved changes. Click "Save Settings" and start a new game to apply these changes.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Utility function to get current settings
export function getGameSettings(): GameSettings {
  const savedSettings = localStorage.getItem('solitaire-settings');
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings);
      return { ...defaultSettings, ...parsed };
    } catch (error) {
      console.error('Failed to parse saved settings:', error);
      return defaultSettings;
    }
  }
  return defaultSettings;
}