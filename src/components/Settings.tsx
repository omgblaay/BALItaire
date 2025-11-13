import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Separator } from './ui/separator';
import { Save, RotateCcw, Settings as SettingsIcon } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export interface GameSettings {
  wasteDisplayMode: '1' | '3'; // Show 1 or 3 cards in waste pile
  showTimer: boolean; // Whether to show and calculate game timer
  autoMoveToFoundation: boolean; // Auto-move cards to foundation when possible
}

interface SettingsProps {
  onSettingsChange: (settings: GameSettings) => void;
}

const defaultSettings: GameSettings = {
  wasteDisplayMode: '3',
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
    <div className="min-h-screen bg-[#232323] p-6">
      <div className="max-w-2xl mx-auto">


        <Card className="bg-black/20 backdrop-blur-sm border-white/10">
          
          
          <CardContent className="space-y-8">
            {/* Waste Display Mode */}
            <div className="space-y-4">
              <div className="space-y-1">
                <Label className="text-white text-base mt-6">Waste Pile Display</Label>
                <p className="text-gray-300 text-sm">
                  Choose how many cards are visible when you click the deck
                </p>
              </div>
              
              <RadioGroup
                value={settings.wasteDisplayMode}
                onValueChange={(value: '1' | '3') => updateSetting('wasteDisplayMode', value)}
                className="flex gap-4 mt-3 pt-3"
              >
                <div 
                  className={`flex-1 flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-white/5 ${
                    settings.wasteDisplayMode === '1' 
                      ? 'border-white bg-white/5' 
                      : 'border-gray-400 bg-transparent'
                  }`}
                  onClick={() => updateSetting('wasteDisplayMode', '1')}
                >
                  <RadioGroupItem 
                    value="1" 
                    id="waste-1" 
                    onClick={(e) => e.stopPropagation()} 
                    className={`w-5 h-5 [&>*]:!h-5 [&>*]:!w-5 [&>*>*]:!size-2 [&>*>*]:!top-1/2 [&>*>*]:!left-1/2 [&>*>*]:!-translate-x-1/2 [&>*>*]:!-translate-y-1/2 ${
                      settings.wasteDisplayMode === '1'
                        ? 'border-white text-white [&>*>*]:fill-white'
                        : 'border-gray-400 text-gray-400 [&>*>*]:fill-gray-400'
                    }`}
                  />
                  <Label htmlFor="waste-1" className="text-white cursor-pointer text-sm">
                    Show 1 card (Easy mode)
                  </Label>
                </div>
                <div 
                  className={`flex-1 flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-white/5 ${
                    settings.wasteDisplayMode === '3' 
                      ? 'border-white bg-white/5' 
                      : 'border-gray-400 bg-transparent'
                  }`}
                  onClick={() => updateSetting('wasteDisplayMode', '3')}
                >
                  <RadioGroupItem 
                    value="3" 
                    id="waste-3" 
                    onClick={(e) => e.stopPropagation()} 
                    className={`w-5 h-5 [&>*]:!h-5 [&>*]:!w-5 [&>*>*]:!size-2 [&>*>*]:!top-1/2 [&>*>*]:!left-1/2 [&>*>*]:!-translate-x-1/2 [&>*>*]:!-translate-y-1/2 ${
                      settings.wasteDisplayMode === '3'
                        ? 'border-white text-white [&>*>*]:fill-white'
                        : 'border-gray-400 text-gray-400 [&>*>*]:fill-gray-400'
                    }`}
                  />
                  <Label htmlFor="waste-3" className="text-white cursor-pointer text-sm">
                    Show 3 cards (Standard mode)
                  </Label>
                </div>
              </RadioGroup>
              
              <div className="bg-gray-500/10 rounded-lg p-4">
                <p className="text-gray-300 text-sm">
                  <strong>1 card:</strong> Only the top card is visible and playable (easier gameplay)
                  <br />
                  <strong>3 cards:</strong> Up to 3 cards are visible but only the top card is playable (traditional solitaire)
                </p>
              </div>
            </div>

            <Separator className="bg-white/10" />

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